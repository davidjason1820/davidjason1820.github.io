const PUBLICATION_URL = "https://davidjason1820.substack.com";
const RSS_URL = `${PUBLICATION_URL}/feed`;
const ARCHIVE_URL = `${PUBLICATION_URL}/archive`;
const ARCHIVE_API_URL = `${PUBLICATION_URL}/api/v1/archive`;
const REQUEST_TIMEOUT_MS = 8000;

function decodeEntities(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(x[0-9a-f]+|[0-9]+);/gi, (_, code) =>
      String.fromCodePoint(
        code.toLowerCase().startsWith("x")
          ? parseInt(code.slice(1), 16)
          : parseInt(code, 10),
      ),
    );
}

function makePost(href, title, publishedAt = "", summary = "") {
  try {
    const url = new URL(decodeEntities(href), PUBLICATION_URL);
    const slug = url.pathname.match(/^\/p\/([^/]+)\/?$/)?.[1];
    const cleanTitle = decodeEntities(title.replace(/<[^>]*>/g, " "))
      .replace(/\s+/g, " ")
      .trim();

    if (
      url.protocol !== "https:" ||
      url.hostname !== new URL(PUBLICATION_URL).hostname ||
      !slug ||
      !cleanTitle
    ) {
      return null;
    }

    return {
      slug: `substack-${slug}`,
      title: cleanTitle,
      publishedAt: decodeEntities(publishedAt).trim(),
      summary: decodeEntities(summary.replace(/<[^>]*>/g, " "))
        .replace(/\s+/g, " ")
        .trim(),
      href: `${PUBLICATION_URL}/p/${slug}`,
    };
  } catch {
    return null;
  }
}

function addPost(posts, post) {
  if (!post) return;
  const existing = posts.get(post.href);
  posts.set(post.href, existing
    ? {
        ...existing,
        title: post.title || existing.title,
        publishedAt: post.publishedAt || existing.publishedAt,
        summary: post.summary || existing.summary,
      }
    : post);
}

function parseRss(xml) {
  const items = xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi) ?? [];
  return items.map((item) => {
    const read = (tag) => {
      const match = item.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i"));
      return match?.[1] ?? "";
    };
    const title = read("title");
    const href = read("link");
    const publishedAt = read("pubDate") || read("dc:date");
    const summary = read("description");
    return makePost(href, title, publishedAt, summary);
  });
}

function parseArchiveHtml(html) {
  const cards = html.match(
    /<div\b(?=[^>]*\brole=["']article["'])[^>]*>[\s\S]*?(?=<div\b(?=[^>]*\brole=["']article["'])|$)/gi,
  ) ?? [];

  return cards.map((card) => {
    const anchor = card.match(
      /<a\b(?=[^>]*\bdata-testid=["']post-preview-title["'])[^>]*>[\s\S]*?<\/a>/i,
    )?.[0];
    if (!anchor) return null;

    const href = anchor.match(/\bhref=["']([^"']+)["']/i)?.[1] ?? "";
    const title = anchor.replace(/^<a\b[^>]*>/i, "").replace(/<\/a>$/i, "");
    const publishedAt = card.match(/<time\b[^>]*\bdatetime=["']([^"']+)["']/i)?.[1] ?? "";
    return makePost(href, title, publishedAt);
  });
}

async function getArchiveApiPosts() {
  const posts = [];
  const seenCursors = new Set();
  let cursor = "";

  for (let page = 0; page < 10; page += 1) {
    const url = new URL(ARCHIVE_API_URL);
    url.searchParams.set("sort", "new");
    url.searchParams.set("search", "");
    url.searchParams.set("limit", "12");
    if (cursor) url.searchParams.set("cursor", cursor);

    const response = await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": "MinimalistPortfolioSubstackFeed/1.0" },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) throw new Error("Substack archive API request failed.");

    const data = await response.json();
    const pagePosts = Array.isArray(data.posts) ? data.posts : [];
    for (const post of pagePosts) {
      const item = makePost(
        post.canonical_url ?? post.url ?? "",
        post.title ?? "",
        post.post_date ?? post.postDate ?? "",
        post.search_engine_description ?? post.description ?? post.subtitle ?? "",
      );
      if (item) posts.push(item);
    }

    const nextCursor = typeof data.nextCursor === "string" ? data.nextCursor : "";
    if (!nextCursor || seenCursors.has(nextCursor)) break;
    seenCursors.add(nextCursor);
    cursor = nextCursor;
  }

  return posts;
}

export default async function substackFeed(request) {
  if (request.method !== "GET") {
    return new Response("Method not allowed", {
      status: 405,
      headers: { Allow: "GET", "Cache-Control": "no-store" },
    });
  }

  try {
    const posts = new Map();
    const requests = await Promise.all([
      fetch(RSS_URL, {
        headers: {
          Accept: "application/rss+xml, application/xml, text/xml",
          "User-Agent": "MinimalistPortfolioSubstackFeed/1.0",
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      }),
      fetch(ARCHIVE_URL, {
        headers: { Accept: "text/html", "User-Agent": "Mozilla/5.0 MinimalistPortfolioSubstackFeed/1.0" },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      }),
    ]);

    const [rssResponse, archiveResponse] = requests;
    if (rssResponse.ok) {
      for (const post of parseRss(await rssResponse.text())) addPost(posts, post);
    }
    if (archiveResponse.ok) {
      for (const post of parseArchiveHtml(await archiveResponse.text())) addPost(posts, post);
    }

    for (const post of await getArchiveApiPosts()) addPost(posts, post);

    const result = [...posts.values()].sort(
      (a, b) => (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0),
    );
    if (!result.length) throw new Error("No published posts were returned by Substack.");

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=60",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Substack archive temporarily unavailable", {
      status: 502,
      headers: { "Cache-Control": "no-store" },
    });
  }
}

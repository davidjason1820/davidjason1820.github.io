const SUBSTACK_FEED_URL = "https://davidjason1820.substack.com/feed?max=100";
const SUBSTACK_ARCHIVE_API_URL =
  "https://davidjason1820.substack.com/api/v1/archive";
const SUBSTACK_USER_AGENT = "Mozilla/5.0 MinimalistPortfolioSubstackFeed/1.0";

export type SubstackPost = {
  slug: string;
  title: string;
  publishedAt: string;
  summary?: string;
  href: string;
};

function decodeXml(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(x[0-9a-f]+|[0-9]+);/gi, (_, code: string) =>
      String.fromCodePoint(
        code.toLowerCase().startsWith("x")
          ? parseInt(code.slice(1), 16)
          : parseInt(code, 10),
      ),
    )
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .trim();
}

function readTag(item: string, tag: string) {
  const match = item.match(
    new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i"),
  );
  return match ? decodeXml(match[1]) : "";
}

function sortByPublishedDate(posts: SubstackPost[]) {
  return posts.sort((a, b) => {
    const dateA = Date.parse(a.publishedAt) || 0;
    const dateB = Date.parse(b.publishedAt) || 0;
    return dateB - dateA;
  });
}

function archivePostToSubstackPost(value: unknown): SubstackPost | null {
  if (!value || typeof value !== "object") return null;
  const post = value as Record<string, unknown>;
  const href =
    typeof post.canonical_url === "string"
      ? post.canonical_url
      : typeof post.url === "string"
        ? post.url
        : "";
  const title = typeof post.title === "string" ? post.title : "";
  const publishedAt =
    typeof post.post_date === "string"
      ? post.post_date
      : typeof post.postDate === "string"
        ? post.postDate
        : "";
  const summary =
    typeof post.search_engine_description === "string"
      ? post.search_engine_description
      : typeof post.description === "string"
        ? post.description
        : typeof post.subtitle === "string"
          ? post.subtitle
          : "";

  if (!title || !href) return null;
  const slug = href.match(/\/p\/([^/?#]+)/)?.[1];
  if (!slug) return null;
  const parsedHref = new URL(href);
  if (
    parsedHref.protocol !== "https:" ||
    parsedHref.hostname !== "davidjason1820.substack.com"
  ) {
    return null;
  }

  return {
    slug: `substack-${slug}`,
    title: decodeXml(title),
    publishedAt,
    summary: decodeXml(summary.replace(/<[^>]+>/g, "")),
    href,
  };
}

async function getSubstackArchivePosts(): Promise<SubstackPost[]> {
  const posts: SubstackPost[] = [];
  const seenCursors = new Set<string>();
  let cursor = "";

  for (let page = 0; page < 100; page += 1) {
    const url = new URL(SUBSTACK_ARCHIVE_API_URL);
    url.searchParams.set("sort", "new");
    url.searchParams.set("search", "");
    url.searchParams.set("limit", "12");
    if (cursor) url.searchParams.set("cursor", cursor);

    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": SUBSTACK_USER_AGENT,
      },
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 3600 },
    });
    if (!response.ok) {
      throw new Error(`Substack archive returned HTTP ${response.status}.`);
    }

    const data: unknown = await response.json();
    if (!data || typeof data !== "object") {
      throw new Error("Substack archive returned an invalid response.");
    }
    const payload = data as Record<string, unknown>;
    const pagePosts = Array.isArray(payload.posts) ? payload.posts : [];
    for (const post of pagePosts) {
      const parsed = archivePostToSubstackPost(post);
      if (parsed) posts.push(parsed);
    }

    const nextCursor =
      typeof payload.nextCursor === "string" ? payload.nextCursor : "";
    if (!nextCursor || seenCursors.has(nextCursor)) break;
    seenCursors.add(nextCursor);
    cursor = nextCursor;
  }

  return posts;
}

export async function getSubstackPosts(): Promise<SubstackPost[]> {
  const [rssResult, archiveResult] = await Promise.allSettled([
    fetch(SUBSTACK_FEED_URL, {
      next: { revalidate: 3600 },
      // Substack's public feed rejects some non-browser default user agents.
      signal: AbortSignal.timeout(8000),
      headers: {
        Accept: "application/rss+xml, application/xml, text/xml",
        "User-Agent": SUBSTACK_USER_AGENT,
      },
    }),
    getSubstackArchivePosts(),
  ]);
  const posts = new Map<string, SubstackPost>();

  if (rssResult.status === "fulfilled" && rssResult.value.ok) {
    const xml = await rssResult.value.text();
    const items = xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi) ?? [];
    console.info(`Loaded ${items.length} posts from the Substack RSS feed.`);
    for (const [index, item] of items.entries()) {
      const title = readTag(item, "title");
      const href = readTag(item, "link");
      const publishedAt = readTag(item, "pubDate") || readTag(item, "dc:date");
      const summary = readTag(item, "description").replace(/<[^>]+>/g, "");
      const slug = href.match(/\/p\/([^/?#]+)/)?.[1] ?? `substack-${index}`;
      if (title && href) {
        posts.set(href, {
          slug: `substack-${slug}`,
          title,
          publishedAt,
          summary,
          href,
        });
      }
    }
  } else if (rssResult.status === "fulfilled") {
    console.error(`Substack RSS feed returned HTTP ${rssResult.value.status}.`);
  } else {
    console.error("Could not load the Substack RSS feed.", rssResult.reason);
  }

  if (archiveResult.status === "fulfilled") {
    for (const post of archiveResult.value) posts.set(post.href, post);
  } else {
    console.error("Could not load the Substack archive.", archiveResult.reason);
  }

  return sortByPublishedDate([...posts.values()]);
}

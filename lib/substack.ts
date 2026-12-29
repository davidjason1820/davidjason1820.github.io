const SUBSTACK_FEED_URL = "https://davidjason1820.substack.com/feed?max=100";
const RSS_TO_JSON_URL = "https://api.rss2json.com/v1/api.json";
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

function toSubstackPost(
  href: unknown,
  title: unknown,
  publishedAt: unknown,
  summary: unknown,
): SubstackPost | null {
  if (typeof href !== "string" || typeof title !== "string" || !title.trim()) {
    return null;
  }

  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }

  if (
    url.protocol !== "https:" ||
    url.hostname !== "davidjason1820.substack.com"
  ) {
    return null;
  }

  const slug = url.pathname.match(/^\/p\/([^/]+)\/?$/)?.[1];
  if (!slug) return null;

  const summaryText = typeof summary === "string" ? summary : "";
  return {
    slug: `substack-${slug}`,
    title: decodeXml(title),
    publishedAt: typeof publishedAt === "string" ? publishedAt : "",
    summary: decodeXml(summaryText.replace(/<[^>]+>/g, "")),
    href: `${url.origin}/p/${slug}`,
  };
}

function rssItemToSubstackPost(value: unknown): SubstackPost | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  return toSubstackPost(item.link, item.title, item.pubDate, item.description);
}

export async function getSubstackPosts(): Promise<SubstackPost[]> {
  const converterUrl = new URL(RSS_TO_JSON_URL);
  converterUrl.searchParams.set("rss_url", SUBSTACK_FEED_URL);
  converterUrl.searchParams.set("count", "100");

  const [rssResult, convertedResult] = await Promise.allSettled([
    fetch(SUBSTACK_FEED_URL, {
      next: { revalidate: 3600 },
      // Substack's public feed rejects some non-browser default user agents.
      signal: AbortSignal.timeout(8000),
      headers: {
        Accept: "application/rss+xml, application/xml, text/xml",
        "User-Agent": SUBSTACK_USER_AGENT,
      },
    }),
    fetch(converterUrl, {
      headers: {
        Accept: "application/json",
        "User-Agent": SUBSTACK_USER_AGENT,
      },
      signal: AbortSignal.timeout(15000),
      next: { revalidate: 3600 },
    }),
  ]);
  const posts = new Map<string, SubstackPost>();

  if (rssResult.status === "fulfilled" && rssResult.value.ok) {
    const xml = await rssResult.value.text();
    const items = xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi) ?? [];
    console.info(`Loaded ${items.length} posts from the Substack RSS feed.`);
    for (const [index, item] of items.entries()) {
      const post = toSubstackPost(
        readTag(item, "link"),
        readTag(item, "title"),
        readTag(item, "pubDate") || readTag(item, "dc:date"),
        readTag(item, "description"),
      );
      if (post) posts.set(post.href, post);
    }
  } else if (rssResult.status === "fulfilled") {
    console.error(`Substack RSS feed returned HTTP ${rssResult.value.status}.`);
  } else {
    console.error("Could not load the Substack RSS feed.", rssResult.reason);
  }

  if (convertedResult.status === "fulfilled" && convertedResult.value.ok) {
    try {
      const data: unknown = await convertedResult.value.json();
      if (!data || typeof data !== "object") {
        throw new Error("RSS conversion fallback returned invalid JSON.");
      }

      const payload = data as Record<string, unknown>;
      if (payload.status !== "ok") {
        throw new Error(
          typeof payload.message === "string"
            ? payload.message
            : "RSS conversion fallback reported an error.",
        );
      }

      const items = Array.isArray(payload.items) ? payload.items : [];
      for (const item of items) {
        const post = rssItemToSubstackPost(item);
        if (post) posts.set(post.href, post);
      }
      console.info(
        `Loaded ${items.length} items from the RSS conversion fallback.`,
      );
    } catch (error) {
      console.error("Could not parse the RSS conversion fallback.", error);
    }
  } else if (convertedResult.status === "fulfilled") {
    console.error(
      `RSS conversion fallback returned HTTP ${convertedResult.value.status}.`,
    );
  } else {
    console.error(
      "Could not load the RSS conversion fallback.",
      convertedResult.reason,
    );
  }

  return sortByPublishedDate([...posts.values()]);
}

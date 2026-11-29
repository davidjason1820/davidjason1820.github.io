const SUBSTACK_FEED_URL = "https://davidjason1820.substack.com/feed";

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

export async function getSubstackPosts(): Promise<SubstackPost[]> {
  try {
    const response = await fetch(SUBSTACK_FEED_URL, {
      next: { revalidate: 3600 },
      headers: { Accept: "application/rss+xml, application/xml, text/xml" },
    });

    if (!response.ok) return [];
    const xml = await response.text();
    const items = xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi) ?? [];

    const posts: SubstackPost[] = items
      .map((item, index) => {
        const title = readTag(item, "title");
        const href = readTag(item, "link");
        const publishedAt = readTag(item, "pubDate") || readTag(item, "dc:date");
        const summary = readTag(item, "description").replace(/<[^>]+>/g, "");
        const slug = href.match(/\/p\/([^/?#]+)/)?.[1] ?? `substack-${index}`;

        return { slug: `substack-${slug}`, title, publishedAt, summary, href };
      })
      .filter((post) => post.title && post.href);

    return sortByPublishedDate(posts);
  } catch {
    return [];
  }
}

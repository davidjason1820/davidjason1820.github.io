const SUBSTACK_FEED_URL = "https://davidjason1820.substack.com/feed";

export default async function substackFeed(request) {
  if (request.method !== "GET") {
    return new Response("Method not allowed", {
      status: 405,
      headers: { Allow: "GET", "Cache-Control": "no-store" },
    });
  }

  try {
    const response = await fetch(SUBSTACK_FEED_URL, {
      headers: {
        Accept: "application/rss+xml, application/xml, text/xml",
        "User-Agent": "MinimalistPortfolioSubstackFeed/1.0",
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      return new Response("Substack feed temporarily unavailable", {
        status: 502,
        headers: { "Cache-Control": "no-store" },
      });
    }

    return new Response(await response.text(), {
      status: 200,
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=60",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Substack feed temporarily unavailable", {
      status: 502,
      headers: { "Cache-Control": "no-store" },
    });
  }
}

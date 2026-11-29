"use client";

import { useEffect, useState } from "react";
import type { SubstackPost } from "@/lib/substack";

function tagText(item: Element, tag: string) {
  return item.getElementsByTagName(tag)[0]?.textContent?.trim() ?? "";
}

function parseFeed(xml: string): SubstackPost[] {
  const document = new DOMParser().parseFromString(xml, "application/xml");
  if (document.querySelector("parsererror")) {
    throw new Error("The Substack feed response was not valid XML.");
  }

  const posts = Array.from(document.getElementsByTagName("item")).flatMap(
    (item): SubstackPost[] => {
      const href = tagText(item, "link");
      const title = tagText(item, "title");
      const publishedAt = tagText(item, "pubDate") || tagText(item, "dc:date");
      const summary = tagText(item, "description").replace(/<[^>]*>/g, "").trim();

      try {
        const url = new URL(href);
        if (url.protocol !== "https:" || url.hostname !== "davidjason1820.substack.com") {
          return [];
        }
        const slug = url.pathname.match(/^\/p\/([^/]+)/)?.[1];
        if (!slug || !title) return [];

        return [{ slug: `substack-${slug}`, title, publishedAt, summary, href }];
      } catch {
        return [];
      }
    },
  );

  return posts.sort(
    (a, b) => (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0),
  );
}

export function useLiveSubstackPosts(initialPosts: SubstackPost[]) {
  const [posts, setPosts] = useState(initialPosts);

  useEffect(() => {
    let active = true;
    let firstRefresh = true;

    const refresh = async () => {
      try {
        const response = await fetch("/.netlify/functions/substack-feed", {
          headers: { Accept: "application/rss+xml, application/xml, text/xml" },
          cache: "no-store",
        });
        if (!response.ok) throw new Error("The live Substack feed is unavailable.");
        const xml = await response.text();
        const freshPosts = parseFeed(xml);
        if (active) setPosts(freshPosts);
      } catch {
        if (active && firstRefresh) setPosts([]);
      } finally {
        firstRefresh = false;
      }
    };

    void refresh();
    const interval = window.setInterval(() => void refresh(), 5 * 60 * 1000);
    window.addEventListener("focus", refresh);

    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  return posts;
}

"use client";

import { useEffect, useState } from "react";
import type { SubstackPost } from "@/lib/substack";

function parsePosts(payload: unknown): SubstackPost[] {
  if (!Array.isArray(payload)) {
    throw new Error("The live Substack archive response was invalid.");
  }

  return payload.flatMap((candidate): SubstackPost[] => {
    if (!candidate || typeof candidate !== "object") return [];
    const item = candidate as Record<string, unknown>;
    if (typeof item.href !== "string" || typeof item.title !== "string") return [];

    try {
      const url = new URL(item.href);
      if (url.protocol !== "https:" || url.hostname !== "davidjason1820.substack.com") {
        return [];
      }
      const slug = url.pathname.match(/^\/p\/([^/]+)\/?$/)?.[1];
      if (!slug) return [];

      return [{
        slug: typeof item.slug === "string" ? item.slug : `substack-${slug}`,
        title: item.title,
        publishedAt: typeof item.publishedAt === "string" ? item.publishedAt : "",
        summary: typeof item.summary === "string" ? item.summary : "",
        href: `${url.origin}${url.pathname}`,
      }];
    } catch {
      return [];
    }
  }).sort(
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
          headers: { Accept: "application/json" },
          cache: "no-store",
        });
        if (!response.ok) throw new Error("The live Substack archive is unavailable.");
        const freshPosts = parsePosts(await response.json());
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

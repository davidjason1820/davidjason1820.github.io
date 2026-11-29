"use client";

import { useMemo, useState } from "react";
import { IconSearch } from "@tabler/icons-react";
import { BlogPostLink } from "./blog-post-link";
import { cn } from "@/lib/utils";
import { useLiveSubstackPosts } from "@/lib/substack-client";
import type { SubstackPost } from "@/lib/substack";

export type BlogIndexPost = SubstackPost;

type BlogIndexProps = {
  posts: BlogIndexPost[];
};

export function BlogIndex({ posts }: BlogIndexProps) {
  const [query, setQuery] = useState("");
  const livePosts = useLiveSubstackPosts(posts);

  const sorted = useMemo(
    () =>
      [...livePosts].sort(
        (a, b) =>
          (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0),
      ),
    [livePosts],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter((p) => p.title.toLowerCase().includes(q));
  }, [sorted, query]);

  return (
    <section className="mt-6 flex flex-col gap-6">
      <div className="relative">
        <label htmlFor="blog-search" className="sr-only">
          Search posts by title
        </label>
        <IconSearch
          className="text-foreground/40 pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
          aria-hidden
        />
        <input
          id="blog-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by title…"
          className={cn(
            "w-full rounded-md border border-neutral-200 bg-white py-2.5 pr-3 pl-10 text-sm text-neutral-800",
            "placeholder:text-foreground/40",
            "focus:border-primary focus:ring-primary focus:ring-1 focus:outline-none",
          )}
          autoComplete="off"
        />
      </div>

      <div>
        {!filtered.length ? (
          <p className="text-foreground/70 text-sm">
            No posts match that filter. Visit my{" "}
            <a
              href="https://davidjason1820.substack.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4"
            >
              Substack
            </a>
            {" "}to browse the publication.
          </p>
        ) : (
          <ul className="flex flex-col gap-4">
            {filtered.map((post) => (
              <li key={post.slug}>
                <BlogPostLink
                  title={post.title}
                  slug={post.slug}
                  publishedAt={post.publishedAt}
                  href={post.href}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

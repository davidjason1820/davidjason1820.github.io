import type { MetadataRoute } from "next";

export const dynamic = "force-static";
import { getAllFilesFrontMatter } from "@/lib/mdx";

const SITE_URL = "https://davidjason1820.github.io";

type BlogFrontMatter = {
  slug: string;
  publishedAt?: string;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const blogPosts = (await getAllFilesFrontMatter("blog")) as BlogFrontMatter[];

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
    },
    {
      url: `${SITE_URL}/blog`,
    },
    {
      url: `${SITE_URL}/tweets`,
    },
    {
      url: `${SITE_URL}/inspiration`,
    },
    {
      url: `${SITE_URL}/free-audit`,
    },
    {
      url: `${SITE_URL}/resources`,
    },
  ];

  const blogRoutes: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    ...(post.publishedAt ? { lastModified: post.publishedAt } : {}),
  }));

  return [...staticRoutes, ...blogRoutes];
}

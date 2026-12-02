import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      // Crawlers must be able to fetch the CV to see its noindex header.
      allow: ["/", "/api/resume$"],
      disallow: "/api/",
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}

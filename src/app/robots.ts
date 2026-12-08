import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();
  const disallowPrivate = [
    "/admin",
    "/api/",
    "/account",
    "/login",
    "/signup",
    "/verify-email",
    "/forgot-password",
    "/reset-password",
  ];
  const allowPublic = ["/", "/api/uploads/", "/llms.txt", "/llms-full.txt"];

  return {
    rules: [
      {
        userAgent: "*",
        allow: allowPublic,
        disallow: disallowPrivate,
      },
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "PerplexityBot",
          "ClaudeBot",
          "anthropic-ai",
          "Google-Extended",
          "Applebot-Extended",
        ],
        allow: allowPublic,
        disallow: disallowPrivate,
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}

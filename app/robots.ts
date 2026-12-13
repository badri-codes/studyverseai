import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/dashboard",
          "/tutor",
          "/planner",
          "/focus",
          "/games",
          "/formulas",
          "/notes",
          "/exams",
          "/upgrade",
          "/analytics",
          "/music",
          "/video-notes",
          "/settings",
          "/onboarding",
        ],
      },
    ],
  };
}

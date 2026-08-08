import { siteConfig } from "~/config/site-config";

// Route definition type
interface RouteDefinition {
  changefreq?:
    | "always"
    | "hourly"
    | "daily"
    | "weekly"
    | "monthly"
    | "yearly"
    | "never";
  isPublic: boolean;
  path: string;
  priority?: number;
}

// Public routes definition (requires manual management)
export const publicRoutes: RouteDefinition[] = [
  {
    changefreq: "daily",
    isPublic: true,
    path: "/",
    priority: 1.0,
  },
  // Add future public pages here
  // {
  //   path: '/about',
  //   isPublic: true,
  //   priority: 0.8,
  //   changefreq: 'monthly',
  // },
];

// Dynamic route generator function type
export type DynamicRouteGenerator = () => Promise<RouteDefinition[]>;

// Sitemap URL generation
export interface SitemapUrl {
  changefreq?:
    | "always"
    | "hourly"
    | "daily"
    | "weekly"
    | "monthly"
    | "yearly"
    | "never";
  lastmod?: string;
  loc: string;
  priority?: number;
}

export const generateSitemapUrls = async (
  dynamicGenerators: DynamicRouteGenerator[] = []
): Promise<SitemapUrl[]> => {
  // Process static routes
  const staticUrls: SitemapUrl[] = publicRoutes
    .filter((route) => route.isPublic)
    .map((route) => ({
      changefreq: route.changefreq,
      lastmod: new Date().toISOString(),
      loc: route.path,
      priority: route.priority,
    }));

  // Process dynamic routes. Generators run concurrently and one failing
  // generator must not drop the URLs produced by the others.
  const results = await Promise.allSettled(
    dynamicGenerators.map((generator) => generator())
  );

  const dynamicUrls: SitemapUrl[] = [];
  for (const result of results) {
    if (result.status === "rejected") {
      console.error("Error generating dynamic routes:", result.reason);
      continue;
    }

    const urls = result.value
      .filter((route) => route.isPublic)
      .map((route) => ({
        changefreq: route.changefreq,
        lastmod: new Date().toISOString(),
        loc: route.path,
        priority: route.priority,
      }));
    dynamicUrls.push(...urls);
  }

  return [...staticUrls, ...dynamicUrls];
};

/**
 * Escapes text for an XML element body. Sitemap URLs routinely contain `&`
 * in query strings, which produces a document no parser will accept.
 * https://www.sitemaps.org/protocol.html#escaping
 */
const escapeXml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

export const generateSitemapXml = (urls: SitemapUrl[]): string => {
  const urlElements = urls
    .map((url) => {
      const fullUrl = url.loc.startsWith("http")
        ? url.loc
        : `${siteConfig.appUrl}${url.loc}`;
      return `
    <url>
      <loc>${escapeXml(fullUrl)}</loc>
      ${url.lastmod ? `<lastmod>${escapeXml(url.lastmod)}</lastmod>` : ""}
      ${url.changefreq ? `<changefreq>${url.changefreq}</changefreq>` : ""}
      ${url.priority ? `<priority>${url.priority}</priority>` : ""}
    </url>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urlElements}
</urlset>`;
};

import { siteConfig } from "~/config/site-config";

export interface MetaOptions {
  description?: string;
  keywords?: string[];
  noIndex?: boolean;
  ogpImage?: string;
  title?: string;
}

export function generateMeta(options: MetaOptions = {}) {
  const {
    title,
    description = siteConfig.description,
    keywords = siteConfig.keywords,
    ogpImage = siteConfig.ogpImage,
    noIndex = false,
  } = options;

  const fullTitle = title ? `${title} - ${siteConfig.name}` : siteConfig.name;
  const fullOgImage = ogpImage.startsWith("http")
    ? ogpImage
    : `${siteConfig.appUrl}${ogpImage}`;

  const meta = [
    { title: fullTitle },
    { content: description, name: "description" },
    { content: keywords.join(", "), name: "keywords" },
    { content: siteConfig.author, name: "author" },
    { content: fullTitle, property: "og:title" },
    { content: description, property: "og:description" },
    { content: siteConfig.appUrl, property: "og:url" },
    { content: fullOgImage, property: "og:image" },
    { content: "website", property: "og:type" },
    { content: "summary_large_image", name: "twitter:card" },
    { content: fullTitle, name: "twitter:title" },
    { content: description, name: "twitter:description" },
    { content: fullOgImage, name: "twitter:image" },
  ];

  if (noIndex) {
    meta.push({ content: "noindex, nofollow", name: "robots" });
  }

  return meta;
}

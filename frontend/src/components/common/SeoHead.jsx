import { useEffect } from "react";
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE } from "../../seo/seoConfig";

function upsertMeta(attrName, attrValue, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export default function SeoHead({
  title,
  description,
  path = "/",
  noindex = false,
  type = "website",
  image = DEFAULT_OG_IMAGE,
  schemas = [],
}) {
  const canonicalPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${SITE_URL}${canonicalPath === "/" ? "/" : canonicalPath.replace(/\/+$/, "")}`;
  const fullTitle = title || SITE_NAME;
  const robotsContent = noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large";

  useEffect(() => {
    document.title = fullTitle;
    upsertCanonical(canonicalUrl);
    upsertMeta("name", "description", description);
    upsertMeta("name", "robots", robotsContent);

    // Open Graph
    upsertMeta("property", "og:site_name", SITE_NAME);
    upsertMeta("property", "og:type", type);
    upsertMeta("property", "og:title", fullTitle);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:url", canonicalUrl);
    upsertMeta("property", "og:image", image);

    // Twitter / X
    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", fullTitle);
    upsertMeta("name", "twitter:description", description);
    upsertMeta("name", "twitter:image", image);

    // JSON-LD Structured Data
    const existing = document.head.querySelectorAll('script[data-ados-schema="true"]');
    existing.forEach((node) => node.remove());

    schemas
      .filter(Boolean)
      .forEach((schemaObj) => {
        const script = document.createElement("script");
        script.type = "application/ld+json";
        script.setAttribute("data-ados-schema", "true");
        script.textContent = JSON.stringify(schemaObj);
        document.head.appendChild(script);
      });
  }, [fullTitle, description, canonicalUrl, robotsContent, type, image, schemas]);

  return null;
}

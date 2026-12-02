import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  SITE_URL,
  SITE_NAME,
  BRAND_NAME,
  DEFAULT_OG_IMAGE,
  LOGO_URL,
  STATIC_PUBLIC_ROUTES,
  buildOrganizationSchema,
  buildWebSiteSchema,
  buildSoftwareApplicationSchema,
  buildBreadcrumbSchema,
} from "../src/seo/seoConfig.js";
import { BLOG_POSTS } from "../src/data/blogData.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIR = path.resolve(__dirname, "..");
const DIST_DIR = path.join(FRONTEND_DIR, "dist");
const PUBLIC_DIR = path.join(FRONTEND_DIR, "public");

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function normalizeCanonical(routePath) {
  if (!routePath || routePath === "/") return `${SITE_URL}/`;
  const clean = routePath.startsWith("/") ? routePath : `/${routePath}`;
  return `${SITE_URL}${clean.replace(/\/+$/, "")}`;
}

function buildBlogRoutes() {
  return BLOG_POSTS.map((post) => {
    const routePath = `/blog/${post.slug}`;
    const canonical = normalizeCanonical(routePath);
    const articleSchema = {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description: post.description,
      image: DEFAULT_OG_IMAGE,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      author: {
        "@type": "Organization",
        name: post.author,
        url: SITE_URL,
      },
      publisher: {
        "@type": "Organization",
        name: BRAND_NAME,
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: LOGO_URL,
        },
      },
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": canonical,
      },
    };

    const sectionsHtml = (post.sections || [])
      .map(
        (section) =>
          `<section><h2>${escapeHtml(section.heading)}</h2>${(section.body || [])
            .map((p) => `<p>${escapeHtml(p)}</p>`)
            .join("")}</section>`
      )
      .join("");

    return {
      path: routePath,
      title: `${post.title} | ADOS Blog`,
      description: post.description,
      changefreq: "monthly",
      priority: "0.8",
      lastmod: post.updatedAt || post.publishedAt,
      type: "article",
      h1: post.title,
      summary: post.description,
      extraHtml: sectionsHtml,
      schemas: [
        buildBreadcrumbSchema([
          { name: "Home", url: "/" },
          { name: "Blog", url: "/blog" },
          { name: post.title, url: routePath },
        ]),
        articleSchema,
      ],
    };
  });
}

function buildStaticSchemas(route) {
  if (route.path === "/") {
    return [
      buildOrganizationSchema(),
      buildWebSiteSchema(),
      buildSoftwareApplicationSchema(),
    ];
  }
  return [
    buildBreadcrumbSchema([
      { name: "Home", url: "/" },
      { name: route.h1 || route.title, url: route.path },
    ]),
  ];
}

function generateSitemapXml(routes) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = routes
    .map((route) => {
      const loc = normalizeCanonical(route.path);
      const lastmod = route.lastmod || today;
      const changefreq = route.changefreq || "monthly";
      const priority = route.priority || "0.7";
      return [
        "  <url>",
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <lastmod>${escapeXml(lastmod)}</lastmod>`,
        `    <changefreq>${escapeXml(changefreq)}</changefreq>`,
        `    <priority>${escapeXml(priority)}</priority>`,
        "  </url>",
      ].join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    "</urlset>",
    "",
  ].join("\n");
}

function injectRouteSeo(templateHtml, route) {
  const canonical = normalizeCanonical(route.path);
  const robots = route.noindex ? "noindex, nofollow" : "index, follow";
  const ogType = route.type || "website";
  const titleEsc = escapeHtml(route.title);
  const descEsc = escapeHtml(route.description);

  let html = templateHtml;

  // Remove previously injected schema tags if any
  html = html.replace(/<script[^>]*data-ados-schema="true"[^>]*>[\s\S]*?<\/script>\s*/gi, "");

  // Replace title
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${titleEsc}</title>`);

  // Replace meta description
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${descEsc}" />`
  );

  // Replace robots
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="${robots}" />`
  );

  // Replace canonical
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`
  );

  // Replace Open Graph tags
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${escapeHtml(ogType)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:site_name"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${titleEsc}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${descEsc}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${escapeHtml(DEFAULT_OG_IMAGE)}" />`
  );

  // Replace Twitter tags
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${titleEsc}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${descEsc}" />`
  );

  // Inject JSON-LD schemas right before </head>
  const schemas = route.schemas || [];
  if (schemas.length > 0) {
    const schemaTags = schemas
      .map(
        (schema) =>
          `    <script type="application/ld+json" data-ados-schema="true">${JSON.stringify(schema)}</script>`
      )
      .join("\n");
    html = html.replace("</head>", `${schemaTags}\n  </head>`);
  }

  // Inject semantic HTML fallback inside <div id="root"> for non-JS crawlers (React replaces on mount)
  const fallbackHtml = [
    `<main data-prerendered-seo="true" style="max-width:960px;margin:0 auto;padding:48px 24px;font-family:sans-serif;">`,
    `<h1>${escapeHtml(route.h1 || route.title)}</h1>`,
    `<p>${escapeHtml(route.summary || route.description)}</p>`,
    route.extraHtml || "",
    `<nav aria-label="Primary Navigation">`,
    `<a href="/">Home</a> | <a href="/features">Features</a> | <a href="/platforms">Platforms</a> | <a href="/pricing">Pricing</a> | <a href="/blog">Blog</a> | <a href="/faq">FAQ</a> | <a href="/about">About</a> | <a href="/contact">Contact</a>`,
    `</nav>`,
    `</main>`,
  ].join("");

  html = html.replace(
    /<div id="root">[\s\S]*?<\/div>/i,
    `<div id="root">${fallbackHtml}</div>`
  );

  return html;
}

function main() {
  const indexHtmlPath = path.join(DIST_DIR, "index.html");
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error(`Missing built index.html at ${indexHtmlPath}. Run vite build first.`);
  }

  const baseHtml = fs.readFileSync(indexHtmlPath, "utf8");

  const staticRoutes = STATIC_PUBLIC_ROUTES.map((route) => ({
    ...route,
    schemas: buildStaticSchemas(route),
  }));
  const blogRoutes = buildBlogRoutes();
  const allPublicRoutes = [...staticRoutes, ...blogRoutes];

  // 1. Write sitemap.xml to public/ and dist/
  const sitemapXml = generateSitemapXml(allPublicRoutes);
  fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap.xml"), sitemapXml, "utf8");
  fs.writeFileSync(path.join(DIST_DIR, "sitemap.xml"), sitemapXml, "utf8");

  // 2. Prerender each public route HTML file inside dist/
  for (const route of allPublicRoutes) {
    const renderedHtml = injectRouteSeo(baseHtml, route);
    if (route.path === "/") {
      fs.writeFileSync(indexHtmlPath, renderedHtml, "utf8");
    } else {
      const cleanRel = route.path.replace(/^\/+/, "");
      const outDir = path.join(DIST_DIR, cleanRel);
      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(path.join(outDir, "index.html"), renderedHtml, "utf8");
    }
  }

  // 3. Generate custom 404.html with noindex
  const notFoundHtml = injectRouteSeo(baseHtml, {
    path: "/404",
    title: "404 Page Not Found | ADOS",
    description: "The page you requested on ADOS could not be found.",
    h1: "Page Not Found",
    summary: "We could not find the page you were looking for on ADOS.",
    noindex: true,
    schemas: [],
  });
  fs.writeFileSync(path.join(DIST_DIR, "404.html"), notFoundHtml, "utf8");

  console.log(
    `[SEO Prerender] Generated sitemap.xml (${allPublicRoutes.length} URLs) and prerendered ${allPublicRoutes.length} HTML routes + 404.html`
  );
}

main();

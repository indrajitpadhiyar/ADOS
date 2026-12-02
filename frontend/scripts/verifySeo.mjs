import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE_URL, STATIC_PUBLIC_ROUTES } from "../src/seo/seoConfig.js";
import { BLOG_POSTS } from "../src/data/blogData.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIR = path.resolve(__dirname, "..");
const DIST_DIR = path.join(FRONTEND_DIR, "dist");
const PUBLIC_DIR = path.join(FRONTEND_DIR, "public");

function runVerification() {
  // 1. Verify robots.txt
  const robotsPath = path.join(PUBLIC_DIR, "robots.txt");
  assert.ok(fs.existsSync(robotsPath), "public/robots.txt must exist");
  const robotsTxt = fs.readFileSync(robotsPath, "utf8");
  assert.ok(robotsTxt.includes("User-agent: OAI-SearchBot"), "robots.txt must configure OAI-SearchBot");
  assert.ok(robotsTxt.includes("User-agent: GPTBot"), "robots.txt must configure GPTBot separately");
  assert.ok(robotsTxt.includes("User-agent: Googlebot"), "robots.txt must configure Googlebot");
  assert.ok(robotsTxt.includes("User-agent: Bingbot"), "robots.txt must configure Bingbot");
  assert.ok(robotsTxt.includes("User-agent: PerplexityBot"), "robots.txt must configure PerplexityBot");
  assert.ok(robotsTxt.includes("Disallow: /dashboard"), "robots.txt must disallow /dashboard");
  assert.ok(robotsTxt.includes("Disallow: /api/"), "robots.txt must disallow /api/");
  assert.ok(
    robotsTxt.includes(`Sitemap: ${SITE_URL}/sitemap.xml`),
    "robots.txt must reference production sitemap.xml"
  );
  assert.ok(!robotsTxt.includes("ados.online"), "robots.txt must not contain old domain ados.online");

  // 2. Verify sitemap.xml
  const sitemapPath = path.join(DIST_DIR, "sitemap.xml");
  assert.ok(fs.existsSync(sitemapPath), "dist/sitemap.xml must exist");
  const sitemapXml = fs.readFileSync(sitemapPath, "utf8");
  assert.ok(!sitemapXml.includes("localhost"), "sitemap.xml must not contain localhost");
  assert.ok(!sitemapXml.includes("onrender.com"), "sitemap.xml must not contain onrender.com");
  assert.ok(!sitemapXml.includes("ados.online"), "sitemap.xml must not contain old domain ados.online");

  const expectedPaths = [
    ...STATIC_PUBLIC_ROUTES.map((r) => r.path),
    ...BLOG_POSTS.map((p) => `/blog/${p.slug}`),
  ];

  const seenTitles = new Set();
  const seenDescriptions = new Set();

  for (const routePath of expectedPaths) {
    const expectedCanonical =
      routePath === "/" ? `${SITE_URL}/` : `${SITE_URL}${routePath}`;
    assert.ok(
      sitemapXml.includes(`<loc>${expectedCanonical}</loc>`),
      `sitemap.xml missing URL: ${expectedCanonical}`
    );

    const htmlPath =
      routePath === "/"
        ? path.join(DIST_DIR, "index.html")
        : path.join(DIST_DIR, routePath.replace(/^\/+/, ""), "index.html");

    assert.ok(fs.existsSync(htmlPath), `Missing prerendered HTML for ${routePath}: ${htmlPath}`);
    const html = fs.readFileSync(htmlPath, "utf8");

    // Title uniqueness
    const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
    assert.ok(titleMatch && titleMatch[1].trim().length > 5, `Missing title on ${routePath}`);
    assert.ok(!seenTitles.has(titleMatch[1]), `Duplicate title found on ${routePath}: ${titleMatch[1]}`);
    seenTitles.add(titleMatch[1]);

    // Description uniqueness
    const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
    assert.ok(descMatch && descMatch[1].trim().length > 20, `Missing description on ${routePath}`);
    assert.ok(
      !seenDescriptions.has(descMatch[1]),
      `Duplicate description found on ${routePath}`
    );
    seenDescriptions.add(descMatch[1]);

    // Canonical URL
    const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
    assert.ok(canonicalMatch, `Missing canonical on ${routePath}`);
    assert.equal(canonicalMatch[1], expectedCanonical, `Canonical mismatch on ${routePath}`);

    // Robots index, follow
    assert.ok(
      html.includes('<meta name="robots" content="index, follow"'),
      `Expected index, follow on ${routePath}`
    );

    // Open Graph & Twitter tags
    assert.ok(html.includes('property="og:title"'), `Missing og:title on ${routePath}`);
    assert.ok(html.includes('property="og:description"'), `Missing og:description on ${routePath}`);
    assert.ok(html.includes('name="twitter:card"'), `Missing twitter:card on ${routePath}`);

    // H1 tag in prerendered fallback
    assert.ok(/<h1>[\s\S]*?<\/h1>/i.test(html), `Missing <h1> on ${routePath}`);

    // Valid JSON-LD schemas
    const schemaMatches = [
      ...html.matchAll(/<script type="application\/ld\+json" data-ados-schema="true">([\s\S]*?)<\/script>/gi),
    ];
    assert.ok(schemaMatches.length >= 1, `Missing JSON-LD schema on ${routePath}`);
    for (const m of schemaMatches) {
      const parsed = JSON.parse(m[1]);
      assert.ok(parsed["@context"] === "https://schema.org", `Invalid @context on ${routePath}`);
      assert.ok(Boolean(parsed["@type"]), `Missing @type in JSON-LD on ${routePath}`);
    }
  }

  // 3. Verify 404.html has noindex
  const notFoundPath = path.join(DIST_DIR, "404.html");
  assert.ok(fs.existsSync(notFoundPath), "dist/404.html must exist");
  const notFoundHtml = fs.readFileSync(notFoundPath, "utf8");
  assert.ok(
    notFoundHtml.includes('<meta name="robots" content="noindex, nofollow"'),
    "dist/404.html must have noindex, nofollow"
  );

  console.log(
    `[SEO Verify] PASSED: ${expectedPaths.length} public routes, sitemap.xml, robots.txt, JSON-LD schemas, canonicals, and 404.html verified.`
  );
}

runVerification();

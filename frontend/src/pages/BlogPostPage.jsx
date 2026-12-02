import React from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Calendar, Clock, User } from "lucide-react";
import SeoHead from "../components/common/SeoHead";
import Footer from "../components/layout/Footer";
import { BLOG_POSTS } from "../data/blogData";
import {
  BRAND_NAME,
  DEFAULT_OG_IMAGE,
  LOGO_URL,
  SITE_URL,
  buildBreadcrumbSchema,
} from "../seo/seoConfig";

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = BLOG_POSTS.find((item) => item.slug === slug);

  if (!post) {
    return (
      <div className="min-h-screen bg-[#f8f9fb] text-gray-900 pt-24">
        <SeoHead
          title="Article Not Found | ADOS Blog"
          description="The requested article could not be found on the ADOS blog."
          path={`/blog/${slug || ""}`}
          noindex
        />
        <main className="max-w-3xl mx-auto px-6 py-20 text-center">
          <h1 className="text-3xl font-extrabold text-gray-950 mb-4">Article Not Found</h1>
          <p className="text-gray-600 mb-8">
            The guide you are looking for does not exist or may have been moved.
          </p>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-orange-600 text-white font-semibold hover:bg-orange-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to All Guides
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const path = `/blog/${post.slug}`;
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Blog", url: "/blog" },
    { name: post.title, url: path },
  ];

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
      "@id": `${SITE_URL}${path}`,
    },
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-gray-900 pt-24">
      <SeoHead
        title={`${post.title} | ADOS Blog`}
        description={post.description}
        path={path}
        type="article"
        schemas={[buildBreadcrumbSchema(breadcrumbs), articleSchema]}
      />

      <main className="max-w-3xl mx-auto px-6 py-12">
        <nav aria-label="Breadcrumb" className="text-sm text-gray-500 mb-6 flex flex-wrap items-center gap-2">
          <Link to="/" className="hover:text-gray-900 transition-colors">Home</Link>
          <span>/</span>
          <Link to="/blog" className="hover:text-gray-900 transition-colors">Blog</Link>
          <span>/</span>
          <span className="text-gray-900 font-medium truncate max-w-xs">{post.title}</span>
        </nav>

        <article className="bg-white rounded-3xl border border-gray-200 p-8 sm:p-10 shadow-sm">
          <header className="mb-8 pb-8 border-b border-gray-100">
            <span className="inline-block px-3 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-semibold uppercase tracking-wider mb-4 border border-orange-200">
              {post.category}
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-950 mb-4 leading-tight">
              {post.title}
            </h1>
            <p className="text-lg text-gray-600 leading-relaxed mb-6">
              {post.description}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
              <span className="inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                {post.author}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Published {post.publishedAt} • Updated {post.updatedAt}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {post.readTime}
              </span>
            </div>
          </header>

          <div className="space-y-8">
            {post.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-2xl font-bold text-gray-950 mb-3">
                  {section.heading}
                </h2>
                <div className="space-y-3">
                  {section.body.map((paragraph, index) => (
                    <p key={index} className="text-gray-700 leading-relaxed">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {post.relatedLinks && post.relatedLinks.length > 0 && (
            <aside className="mt-10 pt-8 border-t border-gray-100">
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-3">
                Related ADOS Resources
              </h2>
              <div className="flex flex-wrap gap-3">
                {post.relatedLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gray-100 hover:bg-orange-50 text-gray-800 hover:text-orange-700 text-sm font-semibold transition-colors"
                  >
                    {link.label} <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                ))}
              </div>
            </aside>
          )}
        </article>

        <div className="mt-8 flex items-center justify-between">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-orange-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> All Guides
          </Link>
          <Link
            to="/auth?mode=signup"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold transition-colors"
          >
            Try ADOS Free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}

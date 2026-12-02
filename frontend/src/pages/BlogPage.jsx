import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Calendar, Clock } from "lucide-react";
import SeoHead from "../components/common/SeoHead";
import Footer from "../components/layout/Footer";
import {
  BLOG_CATEGORIES,
  BLOG_POSTS,
  EDITORIAL_PLAN_20,
} from "../data/blogData";
import { buildBreadcrumbSchema } from "../seo/seoConfig";

export default function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredPosts =
    selectedCategory === "All"
      ? BLOG_POSTS
      : BLOG_POSTS.filter((post) => post.category === selectedCategory);

  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Blog", url: "/blog" },
  ];

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-gray-900 pt-24">
      <SeoHead
        title="ADOS Blog | AI Advertising & Cross-Platform Analytics Guides"
        description="Practical guides on AI ads management, Google Ads vs Meta Ads analytics, ad fatigue detection, and cross-platform marketing reporting."
        path="/blog"
        schemas={[buildBreadcrumbSchema(breadcrumbs)]}
      />

      <main className="max-w-6xl mx-auto px-6 py-12">
        <nav aria-label="Breadcrumb" className="text-sm text-gray-500 mb-6 flex items-center gap-2">
          <Link to="/" className="hover:text-gray-900 transition-colors">Home</Link>
          <span>/</span>
          <span className="text-gray-900 font-medium">Blog</span>
        </nav>

        <header className="max-w-3xl mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-semibold uppercase tracking-wider mb-4 border border-orange-200">
            <BookOpen className="w-3.5 h-3.5" />
            ADOS Editorial & Guides
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-950 mb-4">
            AI Advertising & Analytics Guides
          </h1>
          <p className="text-lg text-gray-600 leading-relaxed">
            Evidence-based guides on multi-platform advertising analytics, Google Ads API reporting, Meta Ads insights, and building a clean marketing data stack.
          </p>
        </header>

        <div className="flex flex-wrap gap-2 mb-10" role="tablist" aria-label="Blog categories">
          {BLOG_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-orange-600 text-white"
                    : "bg-white text-gray-700 border border-gray-200 hover:border-gray-300"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {filteredPosts.map((post) => (
            <article
              key={post.slug}
              className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col justify-between hover:border-orange-300 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2.5 py-1 rounded-md bg-orange-50 text-orange-700 text-xs font-semibold">
                    {post.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                    <Clock className="w-3.5 h-3.5" />
                    {post.readTime}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-gray-950 mb-2 leading-snug">
                  <Link to={`/blog/${post.slug}`} className="hover:text-orange-600 transition-colors">
                    {post.title}
                  </Link>
                </h2>
                <p className="text-sm text-gray-600 leading-relaxed mb-5">
                  {post.description}
                </p>
              </div>
              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
                  <Calendar className="w-3.5 h-3.5" />
                  {post.updatedAt}
                </span>
                <Link
                  to={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-orange-600 hover:text-orange-700"
                >
                  Read guide <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </article>
          ))}
        </section>

        <section className="bg-white rounded-3xl border border-gray-200 p-8">
          <h2 className="text-2xl font-bold text-gray-950 mb-2">
            Upcoming Editorial Roadmap
          </h2>
          <p className="text-sm text-gray-600 mb-6">
            Our 20-article publication plan covering Google Ads, Meta Ads, AI Advertising, and Agency Analytics.
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            {EDITORIAL_PLAN_20.filter((item) => item.status === "Planned").map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-gray-50 border border-gray-100"
              >
                <div>
                  <span className="text-xs font-semibold text-gray-500">{item.category}</span>
                  <p className="text-sm font-semibold text-gray-900 mt-0.5">{item.title}</p>
                </div>
                <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-medium border border-amber-200">
                  Planned
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

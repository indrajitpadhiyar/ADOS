import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, ArrowRight, ChevronRight } from "lucide-react";
import SeoHead from "../components/common/SeoHead";
import Footer from "../components/layout/Footer";
import { buildBreadcrumbSchema } from "../seo/seoConfig";

const SOLUTIONS = {
  "for-agencies": {
    title: "Cross-Platform Ad Analytics for Agencies — ADOS",
    description:
      "Consolidate client Google Ads, Meta Ads, and Snapchat Ads accounts into one multi-tenant analytics dashboard without manual spreadsheet exports.",
    eyebrow: "ADOS for Agencies",
    h1: "Cross-Platform Advertising Analytics for Agencies",
    intro:
      "Stop jumping between client Google Ads MCCs and Meta Business accounts. ADOS centralizes read-only campaign reporting in one clean workspace.",
    benefits: [
      "Multi-tenant account isolation so each workspace only accesses its authorized ad accounts",
      "Support for Google Ads Manager (MCC) hierarchy discovery and multi-account selection",
      "Consistent date-range filtering (7D, 30D, 90D, Custom) across Google Ads and Meta Ads",
      "Transparent read-only OAuth permissions that build client trust",
    ],
  },
  "for-small-businesses": {
    title: "AI Advertising Platform for Small Businesses — ADOS",
    description:
      "Monitor Google Ads and Meta Ads spend, clicks, and return on ad spend in one clear dashboard designed for growing businesses.",
    eyebrow: "ADOS for Small Businesses",
    h1: "Simple Multi-Channel Ad Analytics for Small Businesses",
    intro:
      "Understand where your advertising budget is going without needing a dedicated data analyst. Connect your ad accounts in minutes.",
    benefits: [
      "Clear summary cards for Total Spend, Impressions, Clicks, CTR, CPC, and ROAS",
      "Side-by-side Google Ads vs. Meta Ads spend share and campaign tables",
      "Built-in AI Creative Studio for generating ad concept visuals",
      "No invasive campaign editing permissions—your live budgets stay untouched",
    ],
  },
  "for-marketers": {
    title: "Cross-Channel Ads Reporting for Performance Marketers — ADOS",
    description:
      "Compare Google Ads vs Meta Ads CTR, CPC, CPM, and conversions side by side with date-range filtering and unified campaign tables.",
    eyebrow: "ADOS for Marketers",
    h1: "Unified Campaign Reporting for Performance Marketers",
    intro:
      "Analyze search and social campaigns together using normalized metrics directly from Google Ads API v26 and Meta Graph API.",
    benefits: [
      "Unified campaign tables combining Google Ads and Meta Ads performance",
      "Granular Meta Ad Set and Ad-level insights alongside Google Ads daily trends",
      "Searchable, filterable campaign views with zero fabricated metrics",
    ],
  },
};

export default function SolutionPage({ solutionKey }) {
  const data = SOLUTIONS[solutionKey] || SOLUTIONS["for-agencies"];
  const path = `/solutions/${solutionKey}`;

  const schemas = [
    buildBreadcrumbSchema([
      { name: "Home", url: "/" },
      { name: data.eyebrow, url: path },
    ]),
  ];

  return (
    <div className="min-h-screen w-full bg-[#fbfbfd] text-[#111113] font-['Nunito_Sans',sans-serif] selection:bg-[#ff4a22] selection:text-white">
      <SeoHead
        title={data.title}
        description={data.description}
        path={path}
        schemas={schemas}
      />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-20">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-8">
          <Link to="/" className="hover:text-slate-900">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-bold text-slate-900">{data.eyebrow}</span>
        </nav>

        <header className="mb-12">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#ff4a22] mb-3">
            {data.eyebrow}
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111113] leading-[1.12] mb-4">
            {data.h1}
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl">
            {data.intro}
          </p>
        </header>

        <section className="bg-white rounded-3xl border border-slate-200/80 p-7 sm:p-10 mb-12">
          <h2 className="text-xl font-extrabold text-slate-900 mb-5">Key Advantages</h2>
          <ul className="space-y-3.5">
            {data.benefits.map((b) => (
              <li key={b} className="flex items-start gap-3 text-sm sm:text-base text-slate-700">
                <CheckCircle2 className="w-5 h-5 text-[#ff4a22] mt-0.5 shrink-0" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#111113] text-white rounded-3xl p-8">
          <div>
            <h2 className="text-xl font-extrabold mb-1">Start with ADOS Early Access</h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Connect Google Ads, Meta Ads, and Snapchat Ads in minutes.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/features"
              className="px-5 py-3 rounded-full bg-white/10 hover:bg-white/15 text-white text-sm font-bold transition-colors"
            >
              Explore Features
            </Link>
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#ff4a22] hover:bg-[#e03e1a] text-white text-sm font-bold transition-colors"
            >
              <span>Sign Up Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

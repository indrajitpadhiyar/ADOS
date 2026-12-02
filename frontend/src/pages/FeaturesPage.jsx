import React from "react";
import { Link } from "react-router-dom";
import {
  BarChart3,
  ShieldCheck,
  Layers,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Clock,
  ChevronRight,
} from "lucide-react";
import SeoHead from "../components/common/SeoHead";
import Footer from "../components/layout/Footer";
import PlatformLogo from "../components/common/PlatformLogo";
import {
  buildBreadcrumbSchema,
  buildSoftwareApplicationSchema,
} from "../seo/seoConfig";

const CORE_FEATURES = [
  {
    icon: BarChart3,
    status: "Live",
    title: "Cross-Platform Campaign Analytics",
    desc: "View unified Impressions, Clicks, Spend, CTR, CPC, CPM, Conversions, and ROAS across connected Google Ads and Meta Ads accounts in one dashboard.",
  },
  {
    icon: ShieldCheck,
    status: "Live",
    title: "Read-Only OAuth 2.0 & AES-256-GCM Security",
    desc: "Connect accounts using minimal read-only scopes (ads_read for Meta, adwords for Google Ads). OAuth tokens are encrypted at rest and never exposed in client responses.",
  },
  {
    icon: Layers,
    status: "Live",
    title: "Multi-Account & MCC Hierarchy Support",
    desc: "Discover Google Ads Manager (MCC) child accounts and Meta Business Ad Accounts automatically, and switch active accounts without re-authenticating.",
  },
  {
    icon: Sparkles,
    status: "Live",
    title: "AI Creative Prompt Studio",
    desc: "Enhance advertising visual prompts and generate concept creatives using ADOS's built-in AI Studio while tracking daily generation quotas.",
  },
];

export default function FeaturesPage() {
  const schemas = [
    buildSoftwareApplicationSchema(),
    buildBreadcrumbSchema([
      { name: "Home", url: "/" },
      { name: "Features", url: "/features" },
    ]),
  ];

  return (
    <div className="min-h-screen w-full bg-[#fbfbfd] text-[#111113] font-['Nunito_Sans',sans-serif] selection:bg-[#ff4a22] selection:text-white">
      <SeoHead
        title="Features | Unified Ad Analytics, Reporting & AI Studio — ADOS"
        description="Explore ADOS features: cross-platform campaign analytics, read-only OAuth account connections for Google, Meta, and Snapchat Ads, and AI creative generation."
        path="/features"
        schemas={schemas}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-20">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-8">
          <Link to="/" className="hover:text-slate-900 transition-colors">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-bold text-slate-900">Features</span>
        </nav>

        {/* Hero */}
        <header className="max-w-3xl mb-14">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#ff4a22] mb-3">
            Platform Capabilities
          </p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#111113] leading-[1.1] mb-5">
            Unified Advertising Analytics &{" "}
            <span className="inline-block bg-[#e03e1a] text-white px-4 py-1 rounded-2xl mt-2">
              Reporting Features
            </span>
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            ADOS connects your advertising accounts via official OAuth 2.0 APIs to deliver accurate, read-only performance analytics without spreadsheet exports or fabricated metrics.
          </p>
        </header>

        {/* Feature Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          {CORE_FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="bg-white rounded-3xl border border-slate-200/80 p-7 shadow-2xs hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-2xl bg-orange-50 text-[#ff4a22] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {item.status}
                  </span>
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 mb-2">{item.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </article>
            );
          })}
        </section>

        {/* Integration Status Clarity */}
        <section className="bg-white rounded-3xl border border-slate-200/80 p-7 sm:p-10 mb-16">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3">
            Available Today vs. Planned Roadmap
          </h2>
          <p className="text-sm text-slate-600 mb-8 max-w-2xl">
            We believe in complete transparency. ADOS currently operates as a read-only analytics and reporting platform, with autonomous optimization features in active development.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/70">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-emerald-700 mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Available Integrations
              </h3>
              <ul className="space-y-3 text-sm text-slate-700">
                <li className="flex items-center gap-2.5">
                  <PlatformLogo platform="google" size="xs" />
                  <Link to="/platforms/google-ads" className="font-bold hover:text-[#ff4a22]">
                    Google Ads (API v26)
                  </Link>
                  <span className="text-xs text-slate-500">— Campaigns, MCC & daily metrics</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <PlatformLogo platform="meta" size="xs" />
                  <Link to="/platforms/meta-ads" className="font-bold hover:text-[#ff4a22]">
                    Meta Ads (Graph API)
                  </Link>
                  <span className="text-xs text-slate-500">— Campaigns, Ad Sets, Ads & Insights</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <PlatformLogo platform="snapchat" size="xs" />
                  <Link to="/platforms/snapchat-ads" className="font-bold hover:text-[#ff4a22]">
                    Snapchat Ads
                  </Link>
                  <span className="text-xs text-slate-500">— OAuth & account sync</span>
                </li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/70">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-amber-700 mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4" /> Coming Soon & Planned
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-700">
                <li>
                  <Link to="/agent" className="font-bold hover:text-[#ff4a22]">
                    Autonomous AI Agent
                  </Link>{" "}
                  — In training for fatigue alerts & budget recommendations
                </li>
                <li>
                  <Link to="/platforms/youtube-ads" className="font-bold hover:text-[#ff4a22]">YouTube Ads</Link>,{" "}
                  <Link to="/platforms/linkedin-ads" className="font-bold hover:text-[#ff4a22]">LinkedIn Ads</Link>,{" "}
                  <Link to="/platforms/amazon-ads" className="font-bold hover:text-[#ff4a22]">Amazon DSP</Link>, &{" "}
                  <Link to="/platforms/pinterest-ads" className="font-bold hover:text-[#ff4a22]">Pinterest Ads</Link>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="text-center bg-[#111113] text-white rounded-3xl p-10 sm:p-14">
          <h2 className="text-2xl sm:text-4xl font-extrabold mb-3">
            Start Analyzing Your Ad Accounts in Minutes
          </h2>
          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto mb-7">
            Connect your Google Ads, Meta Ads, or Snapchat Ads accounts securely with read-only OAuth.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#ff4a22] hover:bg-[#e03e1a] text-white font-bold text-sm transition-colors"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/platforms"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white/10 hover:bg-white/15 text-white font-bold text-sm transition-colors"
            >
              <span>View All Platforms</span>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

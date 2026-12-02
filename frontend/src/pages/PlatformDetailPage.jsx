import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Clock, ArrowRight, ChevronRight } from "lucide-react";
import SeoHead from "../components/common/SeoHead";
import Footer from "../components/layout/Footer";
import PlatformLogo from "../components/common/PlatformLogo";
import { buildBreadcrumbSchema, buildFaqSchema } from "../seo/seoConfig";

const PLATFORM_DATA = {
  "google-ads": {
    logo: "google",
    name: "Google Ads",
    status: "Available Now",
    isLive: true,
    title: "Google Ads Analytics Tool | GAQL Campaign Reporting — ADOS",
    description:
      "Connect your Google Ads and MCC accounts via official OAuth 2.0 and Google Ads API v26 to analyze impressions, clicks, cost, CTR, CPC, and conversions.",
    h1: "Google Ads Analytics & Campaign Reporting",
    intro:
      "ADOS integrates directly with Google Ads API v26 using official OAuth 2.0 read-only authorization so you can monitor campaigns, MCC child accounts, and daily performance metrics in one place.",
    capabilities: [
      "Automatic discovery of accessible Google Ads accounts and Manager (MCC) child accounts",
      "Real-time GAQL campaign reporting (impressions, clicks, cost, CTR, average CPC, conversions, conversion value)",
      "Daily time-series performance across Today, Yesterday, Last 7/14/30/90 Days, and custom date ranges",
      "Direct support for linking Google Ads Test Accounts and selecting multiple customer IDs",
    ],
    faqs: [
      {
        q: "Which Google Ads API version does ADOS use?",
        a: "ADOS uses Google Ads API v26 with official OAuth 2.0 (adwords scope) and encrypted token storage.",
      },
      {
        q: "Does ADOS modify my Google Ads campaigns or budgets?",
        a: "No. ADOS currently operates in read-only analytics mode and does not create, pause, or edit your Google Ads campaigns.",
      },
    ],
  },
  "meta-ads": {
    logo: "meta",
    name: "Meta Ads",
    status: "Available Now",
    isLive: true,
    title: "Meta Ads Analytics | Facebook & Instagram Reporting Tool — ADOS",
    description:
      "Analyze Facebook and Instagram ad accounts, campaigns, ad sets, and ads with real-time impressions, reach, spend, CPM, CPC, and CTR insights.",
    h1: "Meta Ads Analytics for Facebook & Instagram",
    intro:
      "Connect your Facebook and Instagram advertising accounts to ADOS using official Meta OAuth (public_profile and ads_read permissions) for unified, read-only reporting.",
    capabilities: [
      "Ad Account discovery with account IDs, names, and currency alignment",
      "Granular performance breakdown across Campaigns, Ad Sets, and individual Ads",
      "Real Meta Marketing API metrics: Impressions, Reach, Clicks, Spend, CPM, CPC, and CTR",
      "Verified Meta Webhook endpoint support for real-time account event notifications",
    ],
    faqs: [
      {
        q: "What permissions does ADOS request for Meta Ads?",
        a: "ADOS requests only public_profile and ads_read for read-only advertising analytics. It never requests permission to publish ads or change budgets.",
      },
      {
        q: "Can I view Ad Set and Ad level data?",
        a: "Yes. ADOS retrieves Campaigns, Ad Sets, and Ads directly from the Meta Graph API and displays an honest empty state if an account has no active campaigns.",
      },
    ],
  },
  "snapchat-ads": {
    logo: "snapchat",
    name: "Snapchat Ads",
    status: "Available Now",
    isLive: true,
    title: "Snapchat Ads Analytics & Account Reporting — ADOS",
    description:
      "Connect your Snapchat Ads accounts via secure OAuth 2.0 or API token to monitor Snapchat ad accounts alongside Google and Meta Ads.",
    h1: "Snapchat Ads Analytics Integration",
    intro:
      "Connect your Snapchat Marketing API ad accounts to ADOS via OAuth 2.0 or developer access token to centralize multi-channel account tracking.",
    capabilities: [
      "Secure OAuth 2.0 connection and direct API token fallback",
      "Accessible Snapchat Ad Account discovery and selection",
      "Unified account status monitoring alongside Google Ads and Meta Ads",
    ],
    faqs: [
      {
        q: "How does Snapchat Ads connect to ADOS?",
        a: "You can connect via Snapchat's official OAuth 2.0 flow or supply a valid Snapchat Marketing API token in Ad Accounts.",
      },
    ],
  },
  "youtube-ads": {
    logo: "youtube",
    name: "YouTube Ads",
    status: "Planned Integration",
    isLive: false,
    title: "YouTube Ads Analytics (Planned Integration) — ADOS",
    description:
      "Learn how ADOS is expanding its Google Ads API v26 integration to surface dedicated YouTube video campaign metrics and cross-channel reporting.",
    h1: "YouTube Ads Analytics Integration",
    intro:
      "Dedicated YouTube video campaign breakdowns—including view rates and video action metrics—are planned on top of ADOS's existing Google Ads API v26 integration.",
    capabilities: [
      "Built on ADOS's live Google Ads API v26 foundation",
      "Planned dedicated video campaign view and engagement reporting",
      "Side-by-side comparison with Meta video ads",
    ],
    faqs: [
      {
        q: "Are YouTube Ads available right now?",
        a: "YouTube campaigns managed inside Google Ads appear in Google Ads campaign reporting; dedicated YouTube video analytics widgets are on our planned roadmap.",
      },
    ],
  },
  "linkedin-ads": {
    logo: "linkedin",
    name: "LinkedIn Ads",
    status: "Planned Integration",
    isLive: false,
    title: "LinkedIn Ads Analytics (Planned Integration) — ADOS",
    description:
      "Planned LinkedIn Campaign Manager integration for B2B ad spend, lead generation, and cross-platform attribution inside ADOS.",
    h1: "LinkedIn Ads Analytics Integration",
    intro:
      "ADOS plans to introduce a read-only LinkedIn Campaign Manager connector so B2B marketers can unify LinkedIn spend and leads with Google Ads and Meta Ads.",
    capabilities: [
      "Planned OAuth 2.0 connection to LinkedIn Marketing API",
      "Planned B2B campaign spend, impressions, clicks, and lead form reporting",
      "Unified cross-channel dashboard integration",
    ],
    faqs: [
      {
        q: "When will LinkedIn Ads be supported?",
        a: "LinkedIn Ads is currently in our planned connector roadmap. You can connect Google Ads, Meta Ads, and Snapchat Ads today.",
      },
    ],
  },
  "amazon-ads": {
    logo: "amazon",
    name: "Amazon Ads & DSP",
    status: "Planned Integration",
    isLive: false,
    title: "Amazon Ads & DSP Analytics (Planned Integration) — ADOS",
    description:
      "Planned Amazon Ads and DSP connector to unify Sponsored Products and retail media analytics with Google and Meta Ads in ADOS.",
    h1: "Amazon Ads & DSP Analytics Integration",
    intro:
      "ADOS is planning an Amazon Advertising API integration to bring Sponsored Products, Sponsored Brands, and retail media metrics alongside search and social campaigns.",
    capabilities: [
      "Planned read-only Amazon Advertising OAuth integration",
      "Planned spend, clicks, and attributed sales reporting",
      "Unified cross-platform e-commerce visibility",
    ],
    faqs: [
      {
        q: "Is Amazon Ads live today?",
        a: "Amazon Ads is currently a planned integration. Google Ads, Meta Ads, and Snapchat Ads are live today.",
      },
    ],
  },
  "pinterest-ads": {
    logo: "pinterest",
    name: "Pinterest Ads",
    status: "Planned Integration",
    isLive: false,
    title: "Pinterest Ads Analytics (Planned Integration) — ADOS",
    description:
      "Planned Pinterest Ads integration for visual discovery campaign reporting within the ADOS cross-platform analytics workspace.",
    h1: "Pinterest Ads Analytics Integration",
    intro:
      "ADOS plans to add read-only Pinterest Ads reporting so e-commerce and lifestyle brands can track pin impressions, saves, clicks, and spend alongside Meta and Google.",
    capabilities: [
      "Planned Pinterest OAuth 2.0 connector",
      "Planned campaign spend, pin clicks, and CTR reporting",
    ],
    faqs: [
      {
        q: "Is Pinterest Ads available now?",
        a: "Pinterest Ads is on our upcoming integration roadmap. Contact us if your agency needs early access prioritization.",
      },
    ],
  },
};

export default function PlatformDetailPage({ platformKey }) {
  const data = PLATFORM_DATA[platformKey] || PLATFORM_DATA["google-ads"];
  const routePath = `/platforms/${platformKey}`;

  const schemas = [
    buildBreadcrumbSchema([
      { name: "Home", url: "/" },
      { name: "Platforms", url: "/platforms" },
      { name: data.name, url: routePath },
    ]),
    buildFaqSchema(data.faqs),
  ];

  return (
    <div className="min-h-screen w-full bg-[#fbfbfd] text-[#111113] font-['Nunito_Sans',sans-serif] selection:bg-[#ff4a22] selection:text-white">
      <SeoHead
        title={data.title}
        description={data.description}
        path={routePath}
        schemas={schemas}
      />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-20">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-8">
          <Link to="/" className="hover:text-slate-900">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/platforms" className="hover:text-slate-900">Platforms</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-bold text-slate-900">{data.name}</span>
        </nav>

        <header className="mb-12">
          <div className="flex items-center gap-3 mb-5">
            <PlatformLogo platform={data.logo} size="md" />
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                data.isLive
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-700 border-amber-200"
              }`}
            >
              {data.isLive ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
              {data.status}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111113] leading-[1.12] mb-4">
            {data.h1}
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl">
            {data.intro}
          </p>
        </header>

        <section className="bg-white rounded-3xl border border-slate-200/80 p-7 sm:p-9 mb-10">
          <h2 className="text-xl font-extrabold text-slate-900 mb-4">
            {data.isLive ? "Supported Capabilities" : "Planned Integration Scope"}
          </h2>
          <ul className="space-y-3">
            {data.capabilities.map((cap) => (
              <li key={cap} className="flex items-start gap-3 text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-[#ff4a22] mt-0.5 shrink-0" />
                <span>{cap}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-white rounded-3xl border border-slate-200/80 p-7 sm:p-9 mb-12">
          <h2 className="text-xl font-extrabold text-slate-900 mb-5">
            {data.name} Integration FAQs
          </h2>
          <div className="space-y-5">
            {data.faqs.map((faq) => (
              <div key={faq.q} className="border-b border-slate-100 last:border-0 pb-4 last:pb-0">
                <h3 className="text-sm font-bold text-slate-900 mb-1.5">{faq.q}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#111113] text-white rounded-3xl p-8">
          <div>
            <h2 className="text-xl font-extrabold mb-1">Ready to connect your ad accounts?</h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Sign in to ADOS to authorize your {data.isLive ? data.name : "live ad"} accounts securely.
            </p>
          </div>
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#ff4a22] hover:bg-[#e03e1a] text-white text-sm font-bold transition-colors"
          >
            <span>Open ADOS</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}

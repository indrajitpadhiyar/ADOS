import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, ArrowRight, ShieldCheck, Mail } from "lucide-react";
import SeoHead from "../components/common/SeoHead";
import Footer from "../components/layout/Footer";
import { buildBreadcrumbSchema, buildFaqSchema } from "../seo/seoConfig";

const PRICING_FAQS = [
  {
    question: "How much does ADOS cost during early access?",
    answer:
      "ADOS is currently available in early access. Teams can create an account to connect Google Ads, Meta Ads, and Snapchat Ads, or contact our team for custom agency and multi-account access.",
  },
  {
    question: "Do I need to enter a credit card to connect an ad account?",
    answer:
      "No credit card is required to sign up and explore ADOS's unified read-only analytics dashboard during early access.",
  },
  {
    question: "Are there any hidden ad-spend percentage fees?",
    answer:
      "No. ADOS does not charge a percentage of your advertising spend during early access.",
  },
];

const INCLUDED_LIVE = [
  "Google Ads API v26 OAuth connection & MCC discovery",
  "Meta Ads Graph API Campaigns, Ad Sets, Ads & Insights",
  "Snapchat Ads OAuth connection",
  "Unified Impressions, Clicks, Spend, CTR, CPC & ROAS reporting",
  "Custom date range filtering (Today, 7d, 30d, 90d, Custom)",
  "AI Creative Prompt Enhancer & Studio access",
  "AES-256-GCM encrypted OAuth token storage",
  "Read-only ad account permissions (ads_read / adwords)",
];

export default function PricingPage() {
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Pricing", url: "/pricing" },
  ];

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-gray-900 pt-24">
      <SeoHead
        title="Pricing & Early Access | ADOS"
        description="Explore ADOS early access availability for unified Google Ads, Meta Ads, and Snapchat Ads analytics without percentage-of-spend fees."
        path="/pricing"
        schemas={[
          buildBreadcrumbSchema(breadcrumbs),
          buildFaqSchema(PRICING_FAQS),
        ]}
      />

      <main className="max-w-5xl mx-auto px-6 py-12">
        <nav aria-label="Breadcrumb" className="text-sm text-gray-500 mb-6 flex items-center gap-2">
          <Link to="/" className="hover:text-gray-900 transition-colors">Home</Link>
          <span>/</span>
          <span className="text-gray-900 font-medium">Pricing</span>
        </nav>

        <header className="max-w-3xl mb-12">
          <span className="inline-block px-3 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-semibold uppercase tracking-wider mb-4 border border-orange-200">
            Early Access
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-950 mb-4">
            Transparent Early Access for Unified Ad Analytics
          </h1>
          <p className="text-lg text-gray-600 leading-relaxed">
            ADOS is currently in active early access. Connect your advertising accounts in read-only mode, explore cross-platform reporting, and shape our upcoming automation roadmap.
          </p>
        </header>

        <section className="grid md:grid-cols-2 gap-8 mb-16">
          <div className="bg-white rounded-3xl border-2 border-orange-500 p-8 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-2xl font-bold text-gray-950">Early Access Workspace</h2>
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                  Available Now
                </span>
              </div>
              <p className="text-gray-600 text-sm mb-6">
                Built for performance marketers, founders, and lean growth teams unifying Search and Social ad analytics.
              </p>
              <div className="mb-6 pb-6 border-b border-gray-100">
                <p className="text-3xl font-extrabold text-gray-950">Early Access</p>
                <p className="text-sm text-gray-500 mt-1">
                  Self-serve onboarding • No ad-spend percentage fee
                </p>
              </div>
              <ul className="space-y-3 mb-8">
                {INCLUDED_LIVE.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-gray-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              to="/auth?mode=signup"
              className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-6 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold transition-colors"
            >
              Get Started Free <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-2xl font-bold text-gray-950">Agencies & Custom Onboarding</h2>
                <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-semibold">
                  Custom
                </span>
              </div>
              <p className="text-gray-600 text-sm mb-6">
                Need dedicated onboarding for multi-client Google Ads MCC hierarchies, Meta Business Portfolios, or upcoming network integrations?
              </p>
              <div className="mb-6 pb-6 border-b border-gray-100">
                <p className="text-3xl font-extrabold text-gray-950">Let&apos;s Talk</p>
                <p className="text-sm text-gray-500 mt-1">
                  Tailored onboarding & roadmap priority with IDR TECH
                </p>
              </div>
              <div className="space-y-4 text-sm text-gray-700 mb-8">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
                  <p>
                    Guided setup for Google Ads MCC accounts and Meta Business Manager permissions.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
                  <p>
                    Direct engineering feedback channel for upcoming LinkedIn Ads, YouTube Ads, and Amazon Ads reporting.
                  </p>
                </div>
              </div>
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-6 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-semibold transition-colors"
            >
              Contact Sales & Support <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        <section className="bg-white rounded-3xl border border-gray-200 p-8">
          <h2 className="text-2xl font-bold text-gray-950 mb-6">Pricing & Access FAQ</h2>
          <div className="space-y-6">
            {PRICING_FAQS.map((faq) => (
              <div key={faq.question} className="border-b border-gray-100 last:border-b-0 pb-5 last:pb-0">
                <h3 className="text-base font-bold text-gray-900 mb-2">{faq.question}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

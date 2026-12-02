import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, HelpCircle } from "lucide-react";
import SeoHead from "../components/common/SeoHead";
import Footer from "../components/layout/Footer";
import { buildBreadcrumbSchema, buildFaqSchema } from "../seo/seoConfig";

const FAQS = [
  {
    question: "What is ADOS?",
    answer:
      "ADOS (Ad Operating System), built by IDR TECH, is a unified AI advertising analytics platform that connects Google Ads, Meta Ads, and Snapchat Ads into a single read-only performance dashboard.",
  },
  {
    question: "Which ad platforms are currently live on ADOS?",
    answer:
      "Google Ads (via Google Ads API v26 with MCC discovery), Meta Ads (Facebook & Instagram via Meta Graph API), and Snapchat Ads OAuth connections are currently live. YouTube Ads, LinkedIn Ads, Amazon Ads, and Pinterest Ads are on our upcoming roadmap.",
  },
  {
    question: "Can ADOS modify or launch my ad campaigns automatically?",
    answer:
      "No. Currently ADOS operates strictly in read-only analytics mode using minimal scopes (such as Meta's ads_read and Google Ads' adwords read-only data queries). Autonomous campaign optimization and stop-loss execution are planned for a future release.",
  },
  {
    question: "How does ADOS protect my OAuth tokens and ad data?",
    answer:
      "OAuth access and refresh tokens are encrypted at rest on our server using AES-256-GCM authenticated encryption. Tokens are never returned in API responses or exposed in client-side storage, and you can disconnect any ad account at any time.",
  },
  {
    question: "What metrics can I track inside ADOS?",
    answer:
      "You can view Spend, Impressions, Clicks, CTR (Click-Through Rate), CPC (Cost Per Click), CPM, Conversions, and ROAS across campaigns, ad sets, and ads, filtered by Today, 7 days, 30 days, 90 days, or custom date ranges.",
  },
  {
    question: "What is the ADOS AI Creative Studio?",
    answer:
      "ADOS includes an AI Creative Prompt Studio that helps marketers enhance creative visual prompts and generate ad concept visuals directly inside the workspace.",
  },
  {
    question: "How do I delete my ADOS account or revoke platform access?",
    answer:
      "You can disconnect individual ad accounts inside Settings, or submit a data deletion request via our User Data Deletion page (/data-deletion) or by emailing adoshub.online@gmail.com.",
  },
];

export default function FaqPage() {
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "FAQ", url: "/faq" },
  ];

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-gray-900 pt-24">
      <SeoHead
        title="Frequently Asked Questions (FAQ) | ADOS"
        description="Answers to common questions about ADOS, supported ad integrations (Google Ads, Meta Ads, Snapchat Ads), read-only OAuth security, and upcoming AI features."
        path="/faq"
        schemas={[
          buildBreadcrumbSchema(breadcrumbs),
          buildFaqSchema(FAQS),
        ]}
      />

      <main className="max-w-4xl mx-auto px-6 py-12">
        <nav aria-label="Breadcrumb" className="text-sm text-gray-500 mb-6 flex items-center gap-2">
          <Link to="/" className="hover:text-gray-900 transition-colors">Home</Link>
          <span>/</span>
          <span className="text-gray-900 font-medium">FAQ</span>
        </nav>

        <header className="mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-semibold uppercase tracking-wider mb-4 border border-orange-200">
            <HelpCircle className="w-3.5 h-3.5" />
            Help & Documentation
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-950 mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-lg text-gray-600 leading-relaxed">
            Clear, accurate answers about what ADOS does today, how we handle read-only OAuth security, and which integrations are live versus upcoming.
          </p>
        </header>

        <section className="space-y-4 mb-14">
          {FAQS.map((faq) => (
            <article
              key={faq.question}
              className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm"
            >
              <h2 className="text-lg font-bold text-gray-950 mb-2">{faq.question}</h2>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed">{faq.answer}</p>
            </article>
          ))}
        </section>

        <section className="bg-gray-950 text-white rounded-3xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold mb-2">Still have questions?</h2>
            <p className="text-gray-300 text-sm">
              Reach out to our team or explore our live features and platform integrations.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold transition-colors"
            >
              Contact Support <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/features"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors"
            >
              Explore Features
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

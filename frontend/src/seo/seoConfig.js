export const SITE_URL = "https://adoshub.online";
export const SITE_NAME = "ADOS — AI Advertising Analytics Platform";
export const BRAND_NAME = "ADOS";
export const PARENT_ORG = "IDR TECH";
export const CONTACT_EMAIL = "adoshub.online@gmail.com";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/ados-logo-dark.png`;
export const LOGO_URL = `${SITE_URL}/ados-icon.png`;

export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: BRAND_NAME,
    alternateName: "ADOS AI Advertising Platform",
    url: SITE_URL,
    logo: LOGO_URL,
    email: CONTACT_EMAIL,
    parentOrganization: {
      "@type": "Organization",
      name: PARENT_ORG,
    },
    description:
      "ADOS is a unified AI advertising analytics platform that connects Google Ads, Meta Ads, and Snapchat Ads into a single read-only performance dashboard.",
  };
}

export function buildWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description:
      "Multi-platform advertising analytics and AI insights dashboard for performance marketers, agencies, and businesses.",
    publisher: {
      "@type": "Organization",
      name: BRAND_NAME,
      url: SITE_URL,
    },
  };
}

export function buildSoftwareApplicationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "ADOS — AI Advertising Analytics Platform",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: SITE_URL,
    description:
      "Unified advertising analytics software connecting Google Ads, Meta Ads, and Snapchat Ads with real-time campaign reporting, spend tracking, and AI creative studio tools.",
    featureList: [
      "Google Ads API v26 OAuth & Campaign Analytics",
      "Meta Ads Graph API Campaigns, Ad Sets, Ads & Insights",
      "Snapchat Ads OAuth & Account Analytics",
      "Cross-Platform Spend, Impressions, Clicks, CTR, CPC & ROAS Reporting",
      "AI Creative Prompt Enhancement & Image Generation",
    ],
  };
}

export function buildBreadcrumbSchema(items = []) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${SITE_URL}${item.url}`,
    })),
  };
}

export function buildFaqSchema(faqs = []) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };
}

export const STATIC_PUBLIC_ROUTES = [
  {
    path: "/",
    title: "ADOS | AI Ads Management & Cross-Platform Advertising Analytics",
    description:
      "Connect Google Ads, Meta Ads, and Snapchat Ads in one unified advertising analytics dashboard. Track spend, impressions, clicks, CTR, CPC, and ROAS in real time.",
    changefreq: "weekly",
    priority: "1.0",
    h1: "Unified AI Advertising Analytics Platform",
    summary:
      "ADOS is a unified AI advertising analytics platform for connecting Google Ads, Meta Ads, and Snapchat Ads into one central reporting cockpit.",
  },
  {
    path: "/features",
    title: "Features | Unified Ad Analytics, Reporting & AI Studio — ADOS",
    description:
      "Explore ADOS features: cross-platform campaign analytics, read-only OAuth account connections for Google, Meta, and Snapchat Ads, and AI creative generation.",
    changefreq: "monthly",
    priority: "0.9",
    h1: "Unified Advertising Analytics & Reporting Features",
    summary:
      "Real-time read-only campaign reporting, OAuth 2.0 encrypted token isolation, unified spend and ROAS dashboards, and AI creative tools.",
  },
  {
    path: "/platforms",
    title: "Supported Ad Platforms | Google Ads, Meta Ads & Snapchat — ADOS",
    description:
      "Connect Google Ads, Meta Ads, and Snapchat Ads today, plus view upcoming connectors for Amazon DSP, YouTube, LinkedIn, and Pinterest Ads.",
    changefreq: "monthly",
    priority: "0.9",
    h1: "One Unified Cockpit for Your Advertising Platforms",
    summary:
      "Live OAuth integrations for Google Ads, Meta Ads, and Snapchat Ads, with planned support for Amazon DSP, YouTube, LinkedIn, and Pinterest.",
  },
  {
    path: "/platforms/google-ads",
    title: "Google Ads Analytics Tool | GAQL Campaign Reporting — ADOS",
    description:
      "Connect your Google Ads and MCC accounts via official OAuth 2.0 and Google Ads API v26 to analyze impressions, clicks, cost, CTR, CPC, and conversions.",
    changefreq: "monthly",
    priority: "0.8",
    h1: "Google Ads Analytics & Campaign Reporting",
    summary:
      "Live Google Ads API v26 integration supporting MCC discovery, test & production account selection, and daily GAQL campaign performance metrics.",
  },
  {
    path: "/platforms/meta-ads",
    title: "Meta Ads Analytics | Facebook & Instagram Reporting Tool — ADOS",
    description:
      "Analyze Facebook and Instagram ad accounts, campaigns, ad sets, and ads with real-time impressions, reach, spend, CPM, CPC, and CTR insights.",
    changefreq: "monthly",
    priority: "0.8",
    h1: "Meta Ads Analytics for Facebook & Instagram",
    summary:
      "Official Meta Marketing API integration for read-only ad account, campaign, ad set, and ad-level performance reporting plus webhook support.",
  },
  {
    path: "/platforms/snapchat-ads",
    title: "Snapchat Ads Analytics & Account Reporting — ADOS",
    description:
      "Connect your Snapchat Ads accounts via secure OAuth 2.0 or API token to monitor Snapchat ad accounts alongside Google and Meta Ads.",
    changefreq: "monthly",
    priority: "0.7",
    h1: "Snapchat Ads Analytics Integration",
    summary:
      "Live Snapchat Marketing API connection for unified ad account monitoring inside the ADOS dashboard.",
  },
  {
    path: "/platforms/youtube-ads",
    title: "YouTube Ads Analytics (Planned Integration) — ADOS",
    description:
      "Learn how ADOS is expanding its Google Ads API v26 integration to surface dedicated YouTube video campaign metrics and cross-channel reporting.",
    changefreq: "monthly",
    priority: "0.6",
    h1: "YouTube Ads Analytics Integration",
    summary:
      "Planned dedicated YouTube video action and view-through reporting built on top of ADOS's Google Ads API v26 foundation.",
  },
  {
    path: "/platforms/linkedin-ads",
    title: "LinkedIn Ads Analytics (Planned Integration) — ADOS",
    description:
      "Planned LinkedIn Campaign Manager integration for B2B ad spend, lead generation, and cross-platform attribution inside ADOS.",
    changefreq: "monthly",
    priority: "0.6",
    h1: "LinkedIn Ads Analytics Integration",
    summary:
      "Planned B2B LinkedIn Campaign Manager connector for unified reporting alongside Google Ads and Meta Ads.",
  },
  {
    path: "/platforms/amazon-ads",
    title: "Amazon Ads & DSP Analytics (Planned Integration) — ADOS",
    description:
      "Planned Amazon Ads and DSP connector to unify Sponsored Products and retail media analytics with Google and Meta Ads in ADOS.",
    changefreq: "monthly",
    priority: "0.6",
    h1: "Amazon Ads & DSP Analytics Integration",
    summary:
      "Planned Amazon Advertising connector for retail media spend and ROAS visibility.",
  },
  {
    path: "/platforms/pinterest-ads",
    title: "Pinterest Ads Analytics (Planned Integration) — ADOS",
    description:
      "Planned Pinterest Ads integration for visual discovery campaign reporting within the ADOS cross-platform analytics workspace.",
    changefreq: "monthly",
    priority: "0.6",
    h1: "Pinterest Ads Analytics Integration",
    summary:
      "Planned Pinterest Ads connector for visual commerce performance tracking.",
  },
  {
    path: "/solutions/for-agencies",
    title: "Cross-Platform Ad Analytics for Agencies — ADOS",
    description:
      "Consolidate client Google Ads, Meta Ads, and Snapchat Ads accounts into one multi-tenant analytics dashboard without manual spreadsheet exports.",
    changefreq: "monthly",
    priority: "0.8",
    h1: "Cross-Platform Advertising Analytics for Agencies",
    summary:
      "Built for performance agencies managing multiple Google MCC and Meta Business ad accounts with isolated, encrypted OAuth connections.",
  },
  {
    path: "/solutions/for-small-businesses",
    title: "AI Advertising Platform for Small Businesses — ADOS",
    description:
      "Monitor Google Ads and Meta Ads spend, clicks, and return on ad spend in one clear dashboard designed for growing businesses.",
    changefreq: "monthly",
    priority: "0.8",
    h1: "Simple Multi-Channel Ad Analytics for Small Businesses",
    summary:
      "Eliminate tab-switching between Meta Business Suite and Google Ads with a single read-only analytics cockpit.",
  },
  {
    path: "/solutions/for-marketers",
    title: "Cross-Channel Ads Reporting for Performance Marketers — ADOS",
    description:
      "Compare Google Ads vs Meta Ads CTR, CPC, CPM, and conversions side by side with date-range filtering and unified campaign tables.",
    changefreq: "monthly",
    priority: "0.8",
    h1: "Unified Campaign Reporting for Performance Marketers",
    summary:
      "Side-by-side campaign metrics across connected ad networks with zero fabricated data.",
  },
  {
    path: "/results",
    title: "Performance Benchmarks & ROI Calculator | ADOS",
    description:
      "Calculate potential reporting efficiency and explore how unified cross-platform ad analytics helps teams identify wasted ad spend faster.",
    changefreq: "monthly",
    priority: "0.7",
    h1: "Advertising Analytics & Performance Impact",
    summary:
      "Interactive ROI calculator and transparent overview of how consolidated ad analytics improves media buying speed.",
  },
  {
    path: "/agent",
    title: "ADOS Autonomous AI Agent (Coming Soon) | AI Ad Strategist",
    description:
      "Preview the upcoming ADOS Autonomous AI Agent, currently in training for cross-channel bidding insights and creative fatigue detection.",
    changefreq: "monthly",
    priority: "0.7",
    h1: "Autonomous AI Agent is Coming Soon",
    summary:
      "Upcoming ADOS AI strategist undergoing training for automated cross-channel monitoring and creative fatigue alerts.",
  },
  {
    path: "/pricing",
    title: "Pricing & Early Access | ADOS Advertising Analytics",
    description:
      "ADOS is currently available in early access with free onboarding for Google Ads, Meta Ads, and Snapchat Ads analytics. Contact us for agency needs.",
    changefreq: "monthly",
    priority: "0.8",
    h1: "Transparent Early Access Pricing",
    summary:
      "Free early access for connecting Google Ads, Meta Ads, and Snapchat Ads analytics without hidden fees.",
  },
  {
    path: "/blog",
    title: "ADOS Blog | Google Ads, Meta Ads & AI Advertising Guides",
    description:
      "Practical guides on Google Ads analytics, Meta Ads reporting, cross-platform attribution, ad fatigue detection, and AI advertising workflows.",
    changefreq: "weekly",
    priority: "0.9",
    h1: "ADOS Advertising & AI Analytics Blog",
    summary:
      "Educational articles on Google Ads, Meta Ads, AI advertising analytics, and cross-platform campaign measurement.",
  },
  {
    path: "/faq",
    title: "FAQ | ADOS AI Advertising Analytics Platform",
    description:
      "Answers to common questions about ADOS: supported ad platforms, read-only OAuth security, data privacy, and upcoming AI features.",
    changefreq: "monthly",
    priority: "0.8",
    h1: "Frequently Asked Questions",
    summary:
      "Clear answers about ADOS security, OAuth permissions, supported ad networks, and read-only analytics.",
  },
  {
    path: "/about",
    title: "About ADOS | Unified AI Advertising Analytics Platform",
    description:
      "Learn about ADOS by IDR TECH—our mission to unify fragmented advertising dashboards into one clear analytics platform.",
    changefreq: "monthly",
    priority: "0.7",
    h1: "Building a Unified Platform for Cross-Platform Ad Analytics",
    summary:
      "About ADOS and IDR TECH's mission to simplify cross-platform advertising analytics.",
  },
  {
    path: "/contact",
    title: "Contact ADOS | Sales, Support & Integration Inquiries",
    description:
      "Get in touch with the ADOS team for onboarding help, custom agency integrations, or partnership inquiries.",
    changefreq: "monthly",
    priority: "0.6",
    h1: "Let's Scale Your Advertising with ADOS",
    summary:
      "Contact the ADOS engineering and support team directly.",
  },
  {
    path: "/support",
    title: "Support Center & OAuth Help | ADOS",
    description:
      "Troubleshooting guides and support ticket submission for Google Ads, Meta Ads, and Snapchat Ads OAuth connections in ADOS.",
    changefreq: "monthly",
    priority: "0.6",
    h1: "How Can We Help You Succeed with ADOS?",
    summary:
      "Help center documentation for OAuth setup, campaign syncing, and account management.",
  },
  {
    path: "/privacy-policy",
    title: "Privacy Policy | ADOS",
    description:
      "Read the ADOS Privacy Policy covering OAuth token encryption, Google Ads and Meta Ads API data handling, and user data protection.",
    changefreq: "yearly",
    priority: "0.3",
    h1: "Privacy Policy",
    summary: "ADOS privacy policy and data protection practices.",
  },
  {
    path: "/terms",
    title: "Terms of Service | ADOS",
    description:
      "Review the ADOS Terms of Service for using our cross-platform advertising analytics software.",
    changefreq: "yearly",
    priority: "0.3",
    h1: "Terms of Service",
    summary: "ADOS terms of service and acceptable use.",
  },
  {
    path: "/data-deletion",
    title: "User Data Deletion Instructions | ADOS",
    description:
      "Step-by-step instructions to revoke OAuth access and permanently delete your ADOS account and connected ad data.",
    changefreq: "yearly",
    priority: "0.3",
    h1: "User Data Deletion Instructions",
    summary: "How to disconnect ad accounts and delete user data from ADOS.",
  },
];

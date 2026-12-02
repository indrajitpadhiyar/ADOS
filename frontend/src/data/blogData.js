export const BLOG_CATEGORIES = [
  "All",
  "AI Advertising",
  "Google Ads Guides",
  "Meta Ads Guides",
  "Advertising Analytics",
  "Cross-Platform Advertising",
  "Marketing Automation",
  "Agency Growth",
];

export const BLOG_POSTS = [
  {
    slug: "what-is-an-ai-ads-management-platform",
    title: "What Is an AI Ads Management Platform? (And How It Works)",
    description:
      "A clear, practical explanation of what an AI ads management platform does, how it unifies Google Ads and Meta Ads data, and when teams should adopt one.",
    category: "AI Advertising",
    author: "ADOS Editorial Team",
    publishedAt: "2026-11-15",
    updatedAt: "2026-12-01",
    readTime: "6 min read",
    sections: [
      {
        heading: "Definition: What an AI Ads Management Platform Does",
        body: [
          "An AI ads management platform is software that connects multiple digital advertising networks—such as Google Ads, Meta Ads (Facebook and Instagram), and Snapchat Ads—into a single analytics and decision-support workspace.",
          "Instead of logging into separate ad managers and exporting CSV spreadsheets, marketers use a unified advertising platform to monitor spend, impressions, clicks, CTR, CPC, CPM, conversions, and return on ad spend (ROAS) side by side.",
        ],
      },
      {
        heading: "Analytics First vs. Automated Execution",
        body: [
          "Modern ad platforms fall into two stages: unified read-only analytics and automated optimization. Before any AI model can recommend budget shifts or flag creative fatigue, it needs clean, normalized telemetry across channels.",
          "ADOS focuses first on secure, read-only OAuth 2.0 connections to Google Ads API v26, Meta Marketing API, and Snapchat Marketing API—giving teams accurate, real-time visibility without risking accidental campaign edits or unauthorized spend.",
        ],
      },
      {
        heading: "Who Benefits Most?",
        body: [
          "Performance marketing agencies juggling multiple client MCC and Business Manager accounts, small businesses running both Google Search and Meta social ads, and lean growth teams looking to cut reporting time benefit immediately from centralized advertising analytics.",
        ],
      },
    ],
    relatedLinks: [
      { label: "Explore ADOS Features", to: "/features" },
      { label: "Google Ads Analytics Integration", to: "/platforms/google-ads" },
      { label: "Meta Ads Analytics Integration", to: "/platforms/meta-ads" },
    ],
  },
  {
    slug: "google-ads-vs-meta-ads-analytics",
    title: "Google Ads vs Meta Ads Analytics: Key Metrics Compared",
    description:
      "Understand how Google Ads and Meta Ads measure impressions, clicks, CTR, CPC, and conversions differently—and how to compare them fairly in one report.",
    category: "Cross-Platform Advertising",
    author: "ADOS Editorial Team",
    publishedAt: "2026-11-18",
    updatedAt: "2026-12-01",
    readTime: "7 min read",
    sections: [
      {
        heading: "Intent Capture vs. Demand Generation",
        body: [
          "Google Ads primarily captures existing search and shopping intent, which typically produces higher click-through rates (CTR) on branded or high-intent keywords and higher cost-per-click (CPC) in competitive verticals.",
          "Meta Ads (Facebook and Instagram) excels at visual discovery and demand generation, where metrics like reach, frequency, and CPM (cost per 1,000 impressions) matter just as much as direct clicks.",
        ],
      },
      {
        heading: "Why Micros and Currency Formatting Differ",
        body: [
          "Under the hood, Google Ads API returns spend in cost_micros (where 1,000,000 micros equal 1 unit of account currency), whereas Meta's Insights API returns formatted decimal spend strings.",
          "A unified analytics tool like ADOS normalizes both schemas into consistent currency figures, CTR percentages, and CPC calculations so teams can compare campaigns without manual formula errors.",
        ],
      },
      {
        heading: "Comparing Campaigns Side by Side",
        body: [
          "When reviewing both channels together, evaluate blended spend share, cost per conversion, and impression-to-click efficiency over identical date windows such as Last 7 Days, Last 30 Days, or custom date ranges.",
        ],
      },
    ],
    relatedLinks: [
      { label: "Compare Platforms in ADOS", to: "/platforms" },
      { label: "ADOS for Performance Marketers", to: "/solutions/for-marketers" },
    ],
  },
  {
    slug: "how-to-analyze-google-ads-performance-using-ai",
    title: "How to Analyze Google Ads Performance Using AI & GAQL",
    description:
      "Learn how structured Google Ads Query Language (GAQL) reporting pairs with AI analysis to spot high-cost keywords, low-CTR campaigns, and conversion trends.",
    category: "Google Ads Guides",
    author: "ADOS Editorial Team",
    publishedAt: "2026-11-20",
    updatedAt: "2026-12-01",
    readTime: "6 min read",
    sections: [
      {
        heading: "Start With Clean Campaign & Daily Segment Telemetry",
        body: [
          "Reliable Google Ads analysis starts with clean campaign-level metrics—impressions, clicks, cost, average CPC, CTR, conversions, and conversion value—paired with day-by-day segments.date time series.",
          "Using Google Ads API v26, ADOS queries both campaign performance and daily account trends directly from your authorized customer or MCC account.",
        ],
      },
      {
        heading: "What to Look For in Weekly Reviews",
        body: [
          "Look for sudden spikes in average CPC without a matching rise in conversion value, campaigns spending budget with near-zero conversions, and day-over-day impression drops caused by budget caps or ad disapprovals.",
        ],
      },
      {
        heading: "Preparing Data for AI Insights",
        body: [
          "AI summaries are only as trustworthy as the underlying metrics. Always verify that your analytics dashboard displays real API numbers—never placeholder estimates—before making budget decisions.",
        ],
      },
    ],
    relatedLinks: [
      { label: "Google Ads Analytics Page", to: "/platforms/google-ads" },
      { label: "ADOS FAQ", to: "/faq" },
    ],
  },
  {
    slug: "how-to-identify-ad-fatigue-in-meta-ads",
    title: "How to Identify Creative Ad Fatigue Early in Meta Ads",
    description:
      "Spot rising CPMs, declining CTR, and creeping ad frequency across Facebook and Instagram ad sets before performance drops.",
    category: "Meta Ads Guides",
    author: "ADOS Editorial Team",
    publishedAt: "2026-11-22",
    updatedAt: "2026-12-01",
    readTime: "5 min read",
    sections: [
      {
        heading: "What Is Ad Fatigue?",
        body: [
          "Ad fatigue occurs when your target audience sees the same creative too many times, causing engagement to drop and cost per click or cost per acquisition to climb.",
        ],
      },
      {
        heading: "Three Metrics That Signal Fatigue",
        body: [
          "1. Rising Frequency alongside falling CTR: when frequency climbs week over week while link CTR trends downward.",
          "2. Increasing CPM: Meta's auction often charges more when negative feedback increases or engagement slows.",
          "3. Ad-level divergence: inspecting individual ads inside an ad set reveals which creative variant is carrying performance and which one is stalling.",
        ],
      },
      {
        heading: "Inspecting Campaigns, Ad Sets, and Ads in One View",
        body: [
          "ADOS retrieves Meta Ad Accounts, Campaigns, Ad Sets, and individual Ads via the Meta Graph API so marketers can drill down into real impressions, reach, clicks, spend, CPM, CPC, and CTR.",
        ],
      },
    ],
    relatedLinks: [
      { label: "Meta Ads Analytics Page", to: "/platforms/meta-ads" },
      { label: "Upcoming Autonomous AI Agent", to: "/agent" },
    ],
  },
  {
    slug: "how-to-manage-multiple-advertising-platforms",
    title: "How to Manage Multiple Advertising Platforms Without Spreadsheet Chaos",
    description:
      "A practical workflow for agencies and in-house teams connecting Google Ads, Meta Ads, and Snapchat Ads in one centralized reporting hub.",
    category: "Agency Growth",
    author: "ADOS Editorial Team",
    publishedAt: "2026-11-24",
    updatedAt: "2026-12-01",
    readTime: "6 min read",
    sections: [
      {
        heading: "The Hidden Cost of Tab-Switching",
        body: [
          "Media buyers often lose hours each week logging into separate Google MCCs, Meta Business Suites, and Snapchat Ads Managers just to answer a simple question: how much did we spend this week, and where did clicks come from?",
        ],
      },
      {
        heading: "Centralizing Read-Only OAuth Connections",
        body: [
          "By connecting each ad network through official OAuth 2.0 read-only scopes (such as Google's adwords scope and Meta's ads_read permission), teams keep account credentials isolated and encrypted while viewing unified metrics in one place.",
        ],
      },
      {
        heading: "Standardizing Date Ranges and Currencies",
        body: [
          "Always align date windows (Last 7 Days, Last 30 Days, Last 90 Days, or custom ranges) and currency labels across platforms before sharing reports with clients or leadership.",
        ],
      },
    ],
    relatedLinks: [
      { label: "ADOS for Agencies", to: "/solutions/for-agencies" },
      { label: "ADOS for Small Businesses", to: "/solutions/for-small-businesses" },
    ],
  },
  {
    slug: "cross-platform-advertising-analytics-metrics-guide",
    title: "Cross-Platform Advertising Analytics: Essential Metrics Explained",
    description:
      "A clear reference guide to Impressions, Reach, Clicks, Spend, CTR, CPC, CPM, and ROAS across search and social ad platforms.",
    category: "Advertising Analytics",
    author: "ADOS Editorial Team",
    publishedAt: "2026-11-26",
    updatedAt: "2026-12-01",
    readTime: "5 min read",
    sections: [
      {
        heading: "Core Delivery & Engagement Metrics",
        body: [
          "Impressions count total ad views; Reach (reported by social platforms like Meta) counts unique individuals; Clicks measure user interactions; and CTR (Clicks / Impressions × 100) indicates creative and targeting relevance.",
        ],
      },
      {
        heading: "Cost Efficiency Metrics",
        body: [
          "CPC (Spend / Clicks) measures traffic acquisition cost, while CPM (Spend / Impressions × 1,000) measures media inventory cost. Monitoring both helps distinguish creative problems from auction inflation.",
        ],
      },
      {
        heading: "Outcome Metrics (Conversions & ROAS)",
        body: [
          "Conversions and Conversion Value measure attributed business outcomes, and ROAS (Conversion Value / Spend) summarizes gross revenue return per dollar or rupee invested.",
        ],
      },
    ],
    relatedLinks: [
      { label: "Explore ADOS Features", to: "/features" },
      { label: "Performance & ROI Calculator", to: "/results" },
    ],
  },
  {
    slug: "read-only-oauth-security-for-ad-accounts",
    title: "Why Read-Only OAuth Permissions Matter for Ad Analytics Software",
    description:
      "How scoped OAuth 2.0 permissions like ads_read protect your advertising budgets while enabling real-time analytics.",
    category: "Marketing Automation",
    author: "ADOS Editorial Team",
    publishedAt: "2026-11-28",
    updatedAt: "2026-12-01",
    readTime: "4 min read",
    sections: [
      {
        heading: "Principle of Least Privilege",
        body: [
          "Analytics tools do not need permission to modify budgets, launch unapproved ads, or delete campaigns. Requesting minimal read-only permissions—such as Meta's ads_read scope—protects advertisers from accidental changes.",
        ],
      },
      {
        heading: "Encrypted Token Storage & Instant Revocation",
        body: [
          "ADOS encrypts stored OAuth access and refresh tokens at rest using AES-256-GCM and allows users to disconnect any ad platform or delete account data at any time.",
        ],
      },
    ],
    relatedLinks: [
      { label: "Privacy Policy", to: "/privacy-policy" },
      { label: "User Data Deletion", to: "/data-deletion" },
    ],
  },
  {
    slug: "ai-advertising-for-small-businesses",
    title: "Best Practices for Small Businesses Adopting AI Advertising Analytics",
    description:
      "How small businesses can connect Google Ads and Meta Ads into one simple dashboard and make data-backed decisions without a large analytics team.",
    category: "AI Advertising",
    author: "ADOS Editorial Team",
    publishedAt: "2026-11-30",
    updatedAt: "2026-12-01",
    readTime: "5 min read",
    sections: [
      {
        heading: "Start With Two Core Channels",
        body: [
          "Most growing businesses start with Google Search Ads for high-intent buyers and Meta Ads for visual discovery. Connecting both into one dashboard immediately reveals total daily ad spend and blended click efficiency.",
        ],
      },
      {
        heading: "Avoid Vanity Metrics",
        body: [
          "Focus on cost per click, click-through rate, and conversion tracking rather than raw impressions alone. Use ADOS's clean campaign table to spot underperforming campaigns quickly.",
        ],
      },
    ],
    relatedLinks: [
      { label: "ADOS for Small Businesses", to: "/solutions/for-small-businesses" },
      { label: "Early Access Pricing", to: "/pricing" },
    ],
  },
];

export const EDITORIAL_PLAN_20 = [
  ...BLOG_POSTS.map((p, i) => ({ id: i + 1, title: p.title, category: p.category, slug: p.slug, status: "Published" })),
  { id: 9, title: "How Google Ads MCC Hierarchies & login-customer-id Work", category: "Google Ads Guides", slug: null, status: "Planned" },
  { id: 10, title: "Meta Graph API Webhooks Explained for Real-Time Ad Monitoring", category: "Meta Ads Guides", slug: null, status: "Planned" },
  { id: 11, title: "Evaluating AI Creative Studio Prompts for Higher Ad CTR", category: "AI Advertising", slug: null, status: "Planned" },
  { id: 12, title: "Custom Date Range Reporting: 7-Day vs 30-Day vs 90-Day Attribution", category: "Advertising Analytics", slug: null, status: "Planned" },
  { id: 13, title: "Snapchat Ads Reporting: Connecting OAuth & Tracking Spend", category: "Cross-Platform Advertising", slug: null, status: "Planned" },
  { id: 14, title: "How Agencies Structure Multi-Client Ad Dashboards Securely", category: "Agency Growth", slug: null, status: "Planned" },
  { id: 15, title: "Preparing Your Ad Accounts for Automated Budget Guardrails", category: "Marketing Automation", slug: null, status: "Planned" },
  { id: 16, title: "Google Ads API v26 Migration Checklist for SaaS Builders", category: "Google Ads Guides", slug: null, status: "Planned" },
  { id: 17, title: "Understanding CPM vs CPC Fluctuations Across Seasonal Peaks", category: "Advertising Analytics", slug: null, status: "Planned" },
  { id: 18, title: "Meta Ad Set vs Campaign Level Reporting: When to Drill Down", category: "Meta Ads Guides", slug: null, status: "Planned" },
  { id: 19, title: "Building an Ethical First-Party Ad Analytics Stack", category: "AI Advertising", slug: null, status: "Planned" },
  { id: 20, title: "How to Audit Wasted Ad Spend Across Search and Social Channels", category: "Cross-Platform Advertising", slug: null, status: "Planned" },
];

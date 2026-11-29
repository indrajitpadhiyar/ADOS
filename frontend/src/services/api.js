// Production-aware API base URL resolution:
// If running in production (e.g. *.onrender.com), never use localhost even if .env had it.
const isProd =
  typeof window !== "undefined" &&
  !window.location.hostname.includes("localhost") &&
  !window.location.hostname.includes("127.0.0.1");

const defaultApiUrl = isProd
  ? "https://adosbackend.onrender.com/api/v1"
  : "http://localhost:5000/api/v1";

const rawApiUrl = (import.meta.env?.VITE_API_URL || defaultApiUrl)
  .trim()
  .replace(/\/+$/, "");

const resolvedApiUrl =
  isProd && rawApiUrl.includes("localhost")
    ? "https://adosbackend.onrender.com/api/v1"
    : rawApiUrl;

const API_BASE = resolvedApiUrl.endsWith("/api/v1")
  ? resolvedApiUrl
  : `${resolvedApiUrl}/api/v1`;

const getHeaders = () => {
  const token = localStorage.getItem("ados_token");
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (res) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errorMsg =
      data.message ||
      (data.errors && data.errors[0]?.message) ||
      `HTTP Error ${res.status}`;
    throw new Error(errorMsg);
  }
  return data.data !== undefined ? data.data : data;
};

export const api = {
  // Auth
  async googleAuth(payload) {
    const res = await fetch(`${API_BASE}/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });
    return handleResponse(res);
  },

  async exchangeToken(code) {
    const res = await fetch(`${API_BASE}/auth/exchange-token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ code }),
    });
    return handleResponse(res);
  },

  async refreshToken() {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });
    const data = await handleResponse(res);
    if (data?.accessToken) {
      localStorage.setItem("ados_token", data.accessToken);
      if (data.user) {
        localStorage.setItem("ados_user", JSON.stringify(data.user));
      }
    }
    return data;
  },

  async getMe() {
    const res = await fetch(`${API_BASE}/auth/me`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });

    if (res.status === 401) {
      // Attempt silent token refresh using the 7-day refresh token cookie
      try {
        const refreshData = await this.refreshToken();
        if (refreshData?.accessToken) {
          const retryRes = await fetch(`${API_BASE}/auth/me`, {
            method: "GET",
            headers: getHeaders(),
            credentials: "include",
          });
          return handleResponse(retryRes);
        }
      } catch {
        // 7 days elapsed or token revoked: fall through to reject
      }
    }

    return handleResponse(res);
  },

  async logout() {
    try {
      await fetch(`${API_BASE}/auth/logout`, {
        method: "POST",
        headers: getHeaders(),
        credentials: "include",
      });
    } catch {
      // Ignore network errors on logout
    }
    localStorage.removeItem("ados_token");
    localStorage.removeItem("ados_user");
  },

  // Ads & Campaigns
  async getAds(params = {}) {
    const query = new URLSearchParams();
    if (params.platform && params.platform !== "all")
      query.append("platform", params.platform);
    if (params.status && params.status !== "all")
      query.append("status", params.status);
    if (params.search) query.append("search", params.search);

    const qs = query.toString() ? `?${query.toString()}` : "";
    const res = await fetch(`${API_BASE}/ads${qs}`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async getAdStats() {
    const res = await fetch(`${API_BASE}/ads/stats`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async createAd(adData) {
    const res = await fetch(`${API_BASE}/ads`, {
      method: "POST",
      headers: getHeaders(),
      credentials: "include",
      body: JSON.stringify(adData),
    });
    return handleResponse(res);
  },

  async toggleAdStatus(id) {
    const res = await fetch(`${API_BASE}/ads/${id}/status`, {
      method: "PATCH",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async deleteAd(id) {
    const res = await fetch(`${API_BASE}/ads/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  // Connected Accounts
  async getAccounts() {
    const res = await fetch(`${API_BASE}/accounts`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async connectAccount(accountData) {
    const res = await fetch(`${API_BASE}/accounts`, {
      method: "POST",
      headers: getHeaders(),
      credentials: "include",
      body: JSON.stringify(accountData),
    });
    return handleResponse(res);
  },

  async disconnectAccount(id) {
    const res = await fetch(`${API_BASE}/accounts/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  // Team Members
  async getTeam() {
    const res = await fetch(`${API_BASE}/team`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async inviteTeamMember(memberData) {
    const res = await fetch(`${API_BASE}/team`, {
      method: "POST",
      headers: getHeaders(),
      credentials: "include",
      body: JSON.stringify(memberData),
    });
    return handleResponse(res);
  },

  async removeTeamMember(id) {
    const res = await fetch(`${API_BASE}/team/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  // Settings & API Key
  async getSettings() {
    const res = await fetch(`${API_BASE}/settings`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async updateSettings(settingsData) {
    const res = await fetch(`${API_BASE}/settings`, {
      method: "PUT",
      headers: getHeaders(),
      credentials: "include",
      body: JSON.stringify(settingsData),
    });
    return handleResponse(res);
  },

  async regenerateApiKey() {
    const res = await fetch(`${API_BASE}/settings/regenerate-api-key`, {
      method: "POST",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  // Google Ads API Integration (Developer Testing Mode)
  async getGoogleAdsStatus() {
    const res = await fetch(`${API_BASE}/google-ads/status`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async getGoogleAdsAuthUrl(params = {}) {
    const query = new URLSearchParams();
    if (params.redirectUri) query.append("redirect_uri", params.redirectUri);
    if (params.returnUrl) query.append("return_url", params.returnUrl);
    const qs = query.toString() ? `?${query.toString()}` : "";
    const res = await fetch(`${API_BASE}/google-ads/auth-url${qs}`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async getGoogleAdsAccounts() {
    const res = await fetch(`${API_BASE}/google-ads/accounts`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async selectGoogleAdsAccount(customerIdOrOptions, managerId = null) {
    const payload =
      typeof customerIdOrOptions === "object" && customerIdOrOptions !== null
        ? customerIdOrOptions
        : { customerId: customerIdOrOptions, managerId };

    const res = await fetch(`${API_BASE}/google-ads/select-account`, {
      method: "POST",
      headers: getHeaders(),
      credentials: "include",
      body: JSON.stringify(payload),
    });
    return handleResponse(res);
  },

  async selectGoogleAdsAccounts(customerIds, primaryId = null) {
    const res = await fetch(`${API_BASE}/google-ads/select-account`, {
      method: "POST",
      headers: getHeaders(),
      credentials: "include",
      body: JSON.stringify({
        customerIds,
        customerId: primaryId || (Array.isArray(customerIds) ? customerIds[0] : null),
      }),
    });
    return handleResponse(res);
  },

  async linkGoogleAdsTestAccount(customerId, managerId = null) {
    const res = await fetch(`${API_BASE}/google-ads/link-test-account`, {
      method: "POST",
      headers: getHeaders(),
      credentials: "include",
      body: JSON.stringify({ customerId, managerId }),
    });
    return handleResponse(res);
  },

  async getGoogleAdsCampaigns(params = {}) {
    const query = new URLSearchParams();
    if (params.dateRange) query.append("dateRange", params.dateRange);
    if (params.startDate) query.append("startDate", params.startDate);
    if (params.endDate) query.append("endDate", params.endDate);
    if (params.limit) query.append("limit", params.limit);

    const qs = query.toString() ? `?${query.toString()}` : "";
    const res = await fetch(`${API_BASE}/google-ads/campaigns${qs}`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async disconnectGoogleAds() {
    const res = await fetch(`${API_BASE}/google-ads/disconnect`, {
      method: "POST",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  // Meta Ads API Integration (Official OAuth 2.0 & Marketing API)
  async connectMetaAdsToken(accessToken) {
    const res = await fetch(`${API_BASE}/meta/connect-token`, {
      method: "POST",
      headers: getHeaders(),
      credentials: "include",
      body: JSON.stringify({ accessToken }),
    });
    return handleResponse(res);
  },

  async getMetaAdsStatus() {
    const res = await fetch(`${API_BASE}/meta/status`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async getMetaAdsAuthUrl(params = {}) {
    const query = new URLSearchParams();
    if (params.redirectUri || params.redirect_uri) query.append("redirect_uri", params.redirectUri || params.redirect_uri);
    if (params.returnUrl || params.return_url) query.append("return_url", params.returnUrl || params.return_url);
    const qs = query.toString() ? `?${query.toString()}` : "";
    const res = await fetch(`${API_BASE}/meta/auth-url${qs}`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async getMetaAdsAccounts() {
    const res = await fetch(`${API_BASE}/meta/accounts`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async selectMetaAdsAccount(accountId) {
    const targetIds = Array.isArray(accountId) ? accountId : [accountId];
    const res = await fetch(`${API_BASE}/meta/accounts/select`, {
      method: "POST",
      headers: getHeaders(),
      credentials: "include",
      body: JSON.stringify({ accountIds: targetIds }),
    });
    return handleResponse(res);
  },

  async selectMetaAdsAccounts(accountIds) {
    return this.selectMetaAdsAccount(accountIds);
  },

  async getMetaAdsAnalytics(params = {}) {
    const query = new URLSearchParams();
    if (params.accountId) query.append("accountId", params.accountId);
    if (params.dateRange) query.append("dateRange", params.dateRange);
    if (params.since) query.append("since", params.since);
    if (params.until) query.append("until", params.until);
    if (params.limit) query.append("limit", params.limit);

    const qs = query.toString() ? `?${query.toString()}` : "";
    const res = await fetch(`${API_BASE}/meta/analytics${qs}`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async getMetaAdsCampaigns(params = {}) {
    return this.getMetaAdsAnalytics(params);
  },

  async getMetaAdsAdSets(params = {}) {
    const query = new URLSearchParams();
    if (params.accountId) query.append("accountId", params.accountId);
    if (params.campaignId) query.append("campaignId", params.campaignId);
    if (params.dateRange) query.append("dateRange", params.dateRange);
    if (params.since) query.append("since", params.since);
    if (params.until) query.append("until", params.until);
    if (params.limit) query.append("limit", params.limit);

    const qs = query.toString() ? `?${query.toString()}` : "";
    const res = await fetch(`${API_BASE}/meta/adsets${qs}`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async getMetaAdsAds(params = {}) {
    const query = new URLSearchParams();
    if (params.accountId) query.append("accountId", params.accountId);
    if (params.adsetId) query.append("adsetId", params.adsetId);
    if (params.campaignId) query.append("campaignId", params.campaignId);
    if (params.dateRange) query.append("dateRange", params.dateRange);
    if (params.since) query.append("since", params.since);
    if (params.until) query.append("until", params.until);
    if (params.limit) query.append("limit", params.limit);

    const qs = query.toString() ? `?${query.toString()}` : "";
    const res = await fetch(`${API_BASE}/meta/ads${qs}`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async disconnectMetaAds() {
    const res = await fetch(`${API_BASE}/meta/disconnect`, {
      method: "POST",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  // Snapchat Marketing API
  async connectSnapchatToken(accessToken) {
    const res = await fetch(`${API_BASE}/snapchat/connect-token`, {
      method: "POST",
      headers: getHeaders(),
      credentials: "include",
      body: JSON.stringify({ accessToken }),
    });
    return handleResponse(res);
  },

  async getSnapchatStatus() {
    const res = await fetch(`${API_BASE}/snapchat/status`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async getSnapchatAuthUrl(params = {}) {
    const query = new URLSearchParams();
    if (params.redirectUri) query.append("redirect_uri", params.redirectUri);
    if (params.returnUrl) query.append("returnUrl", params.returnUrl);

    const qs = query.toString() ? `?${query.toString()}` : "";
    const res = await fetch(`${API_BASE}/snapchat/auth-url${qs}`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async getSnapchatAccounts() {
    const res = await fetch(`${API_BASE}/snapchat/accounts`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async selectSnapchatAccounts(accountIds) {
    const targetIds = Array.isArray(accountIds) ? accountIds : [accountIds];
    const res = await fetch(`${API_BASE}/snapchat/accounts/select`, {
      method: "POST",
      headers: getHeaders(),
      credentials: "include",
      body: JSON.stringify({ accountIds: targetIds }),
    });
    return handleResponse(res);
  },

  async disconnectSnapchat() {
    const res = await fetch(`${API_BASE}/snapchat/disconnect`, {
      method: "POST",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  // Unified Analytics API
  async getAnalyticsOverview(dateRange = "LAST_30_DAYS") {
    const query = new URLSearchParams({ dateRange });
    const res = await fetch(
      `${API_BASE}/analytics/overview?${query.toString()}`,
      {
        method: "GET",
        headers: getHeaders(),
        credentials: "include",
      },
    );
    return handleResponse(res);
  },

  async getAnalyticsCampaigns(params = {}) {
    const query = new URLSearchParams();
    if (params.dateRange) query.append("dateRange", params.dateRange);
    if (params.platform) query.append("platform", params.platform);
    if (params.search) query.append("search", params.search);
    if (params.page) query.append("page", params.page);
    if (params.limit) query.append("limit", params.limit);

    const res = await fetch(
      `${API_BASE}/analytics/campaigns?${query.toString()}`,
      {
        method: "GET",
        headers: getHeaders(),
        credentials: "include",
      },
    );
    return handleResponse(res);
  },

  // AI Generation (Free-tier only)
  async generateAiImage(payload) {
    const res = await fetch(`${API_BASE}/ai/generate-image`, {
      method: "POST",
      headers: getHeaders(),
      credentials: "include",
      body: JSON.stringify(payload),
    });
    return handleResponse(res);
  },

  async getAiQuota() {
    const res = await fetch(`${API_BASE}/ai/quota`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async getAiHistory() {
    const res = await fetch(`${API_BASE}/ai/history`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async getAiVideoStatus() {
    const res = await fetch(`${API_BASE}/ai/video-status`, {
      method: "GET",
      headers: getHeaders(),
      credentials: "include",
    });
    return handleResponse(res);
  },

  async generateAiVideo(payload) {
    const res = await fetch(`${API_BASE}/ai/generate-video`, {
      method: "POST",
      headers: getHeaders(),
      credentials: "include",
      body: JSON.stringify(payload),
    });
    return handleResponse(res);
  },
};

export default api;

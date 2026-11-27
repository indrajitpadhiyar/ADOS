import React, { useState, useEffect } from "react";
import PlatformLogo from "../common/PlatformLogo";
import GoogleAdsIntegrationPanel from "../common/GoogleAdsIntegrationPanel";
import { api } from "../../services/api";
import {
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  Trash2,
  AlertCircle,
  Key,
  Check,
  X,
  Layers,
  ChevronRight,
  ExternalLink,
  BarChart2,
  Building2,
  Calendar,
} from "lucide-react";

export default function AdAccountsSection() {
  const [activeTab, setActiveTab] = useState("accounts"); // 'accounts' | 'google-analytics'
  const [googleStatus, setGoogleStatus] = useState(null);
  const [metaStatus, setMetaStatus] = useState(null);
  const [snapchatStatus, setSnapchatStatus] = useState(null);

  // Meta accounts state
  const [metaAccounts, setMetaAccounts] = useState([]);
  const [selectedMetaIds, setSelectedMetaIds] = useState(new Set());
  const [isAccountsLoading, setIsAccountsLoading] = useState(false);
  const [isSavingAccounts, setIsSavingAccounts] = useState(false);
  const [accountsError, setAccountsError] = useState(null);

  // Google accounts state
  const [googleAccounts, setGoogleAccounts] = useState([]);
  const [selectedGoogleIds, setSelectedGoogleIds] = useState(new Set());
  const [isGoogleAccountsLoading, setIsGoogleAccountsLoading] = useState(false);
  const [isSavingGoogleAccounts, setIsSavingGoogleAccounts] = useState(false);
  const [googleAccountsError, setGoogleAccountsError] = useState(null);

  // Snapchat accounts state
  const [snapchatAccounts, setSnapchatAccounts] = useState([]);
  const [selectedSnapchatIds, setSelectedSnapchatIds] = useState(new Set());
  const [isSnapchatAccountsLoading, setIsSnapchatAccountsLoading] = useState(false);
  const [isSavingSnapchatAccounts, setIsSavingSnapchatAccounts] = useState(false);
  const [snapchatAccountsError, setSnapchatAccountsError] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [disconnectModal, setDisconnectModal] = useState({
    open: false,
    platform: null,
  });
  const [tokenModal, setTokenModal] = useState({
    open: false,
    platform: "meta", // "meta" | "snapchat"
    token: "",
    isSubmitting: false,
    error: null,
  });
  const [linkTestModal, setLinkTestModal] = useState({
    open: false,
    customerId: "",
    managerId: "",
    isSubmitting: false,
    error: null,
  });

  const isProd =
    typeof window !== "undefined" &&
    !window.location.hostname.includes("localhost") &&
    !window.location.hostname.includes("127.0.0.1");
  const defaultApiUrl = isProd
    ? "https://adosbackend.onrender.com/api/v1"
    : "http://localhost:5000/api/v1";
  const snapchatProdRedirectUri = "https://adosbackend.onrender.com/api/v1/snapchat/callback";
  const snapchatLocalRedirectUri = "http://localhost:5000/api/v1/snapchat/callback";
  const snapchatRedirectUri = isProd ? snapchatProdRedirectUri : snapchatLocalRedirectUri;

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  useEffect(() => {
    loadStatuses();

    // Check OAuth return query parameters
    const params = new URLSearchParams(window.location.search);
    if (params.get("google_ads_success") === "true") {
      showToast("Google Ads account authorized and connected successfully!");
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (params.get("google_ads_error")) {
      showToast(
        `Google Ads error: ${decodeURIComponent(params.get("google_ads_error"))}`,
      );
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (params.get("meta_ads_success") === "true") {
      showToast("Meta Ads account authorized and connected successfully!");
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (params.get("meta_ads_error")) {
      showToast(
        `Meta Ads error: ${decodeURIComponent(params.get("meta_ads_error"))}`,
      );
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (params.get("snapchat_success") === "true") {
      showToast("Snapchat Ads account authorized and connected successfully!");
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (params.get("snapchat_error")) {
      showToast(
        `Snapchat error: ${decodeURIComponent(params.get("snapchat_error"))}`,
      );
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const loadStatuses = async () => {
    try {
      setIsLoading(true);
      const [gRes, mRes, sRes] = await Promise.all([
        api
          .getGoogleAdsStatus()
          .catch((err) => ({ isConnected: false, error: err.message })),
        api
          .getMetaAdsStatus()
          .catch((err) => ({ isConnected: false, error: err.message })),
        api
          .getSnapchatStatus()
          .catch((err) => ({ isConnected: false, error: err.message })),
      ]);
      setGoogleStatus(gRes);
      setMetaStatus(mRes);
      setSnapchatStatus(sRes);

      if (mRes?.isConnected) {
        await loadMetaAccounts();
      }

      if (sRes?.isConnected) {
        await loadSnapchatAccounts();
      }

      if (gRes?.isConnected) {
        if (gRes.accessibleCustomers && gRes.accessibleCustomers.length > 0) {
          setGoogleAccounts(gRes.accessibleCustomers);
          const selected = new Set(
            gRes.selectedCustomerIds && gRes.selectedCustomerIds.length > 0
              ? gRes.selectedCustomerIds
              : (gRes.selectedCustomerId ? [gRes.selectedCustomerId] : [])
          );
          setSelectedGoogleIds(selected);
        } else {
          await loadGoogleAccounts(gRes);
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loadMetaAccounts = async () => {
    try {
      setIsAccountsLoading(true);
      setAccountsError(null);
      const accounts = await api.getMetaAdsAccounts();
      if (Array.isArray(accounts)) {
        setMetaAccounts(accounts);
        const selected = new Set(
          accounts
            .filter((a) => a.selected)
            .map((a) => a.externalAccountId || a.id),
        );
        setSelectedMetaIds(selected);
      }
    } catch (err) {
      setAccountsError(
        err.message || "Failed to load accessible Meta ad accounts.",
      );
    } finally {
      setIsAccountsLoading(false);
    }
  };

  const loadGoogleAccounts = async (statusContext = googleStatus) => {
    try {
      setIsGoogleAccountsLoading(true);
      setGoogleAccountsError(null);
      const accounts = await api.getGoogleAdsAccounts();
      if (Array.isArray(accounts)) {
        setGoogleAccounts(accounts);
        const currentActive = statusContext?.selectedCustomerIds ||
          (statusContext?.selectedCustomerId ? [statusContext.selectedCustomerId] : []);
        if (currentActive.length > 0) {
          setSelectedGoogleIds(new Set(currentActive));
        } else if (accounts.length > 0) {
          setSelectedGoogleIds(new Set([accounts[0].id]));
        }
      }
    } catch (err) {
      setGoogleAccountsError(
        err.message || "Failed to load accessible Google ad accounts.",
      );
    } finally {
      setIsGoogleAccountsLoading(false);
    }
  };

  const loadSnapchatAccounts = async () => {
    try {
      setIsSnapchatAccountsLoading(true);
      setSnapchatAccountsError(null);
      const accounts = await api.getSnapchatAccounts();
      if (Array.isArray(accounts)) {
        setSnapchatAccounts(accounts);
        const selected = new Set(
          accounts.filter((a) => a.selected).map((a) => a.id)
        );
        setSelectedSnapchatIds(selected);
      }
    } catch (err) {
      setSnapchatAccountsError(
        err.message || "Failed to load accessible Snapchat ad accounts.",
      );
    } finally {
      setIsSnapchatAccountsLoading(false);
    }
  };

  // Google OAuth Initiation
  const handleConnectGoogle = async (customRedirectUri) => {
    try {
      const returnUrl =
        typeof window !== "undefined"
          ? `${window.location.origin}/ad-accounts`
          : undefined;
      const params = { returnUrl };
      if (typeof customRedirectUri === "string" && customRedirectUri) {
        params.redirectUri = customRedirectUri;
      }
      const data = await api.getGoogleAdsAuthUrl(params);
      if (data?.authUrl) {
        window.location.href = data.authUrl;
      }
    } catch (err) {
      showToast(`Unable to start Google OAuth: ${err.message}`);
    }
  };

  // Meta OAuth Initiation
  const handleConnectMeta = async () => {
    try {
      const data = await api.getMetaAdsAuthUrl();
      if (data?.authUrl) {
        window.location.href = data.authUrl;
      }
    } catch (err) {
      showToast(`Unable to start Meta OAuth: ${err.message}`);
    }
  };

  // Snapchat OAuth Initiation
  const handleConnectSnapchat = async (customRedirectUri) => {
    try {
      const returnUrl =
        typeof window !== "undefined"
          ? `${window.location.origin}/ad-accounts`
          : undefined;
      const params = { returnUrl };
      if (typeof customRedirectUri === "string" && customRedirectUri) {
        params.redirectUri = customRedirectUri;
      }
      const data = await api.getSnapchatAuthUrl(params);
      if (data?.authUrl) {
        window.location.href = data.authUrl;
      }
    } catch (err) {
      showToast(`Unable to start Snapchat OAuth: ${err.message}`);
    }
  };

  // Connect via Direct Developer / API Token
  const handleConnectTokenSubmit = async (e) => {
    e.preventDefault();
    const token = tokenModal.token.trim();
    if (!token) return;

    setTokenModal((prev) => ({ ...prev, isSubmitting: true, error: null }));
    try {
      if (tokenModal.platform === "snapchat") {
        await api.connectSnapchatToken(token);
        showToast("Snapchat Ads connected successfully with API token!");
      } else {
        await api.connectMetaAdsToken(token);
        showToast("Meta Ads connected successfully with access token!");
      }

      setTokenModal({
        open: false,
        platform: "meta",
        token: "",
        isSubmitting: false,
        error: null,
      });
      await loadStatuses();
    } catch (err) {
      setTokenModal((prev) => ({
        ...prev,
        isSubmitting: false,
        error: err.message || "Failed to connect with access token.",
      }));
    }
  };

  // Toggle single Meta account selection
  const handleToggleAccount = (accountId) => {
    setSelectedMetaIds((prev) => {
      const next = new Set(prev);
      if (next.has(accountId)) {
        next.delete(accountId);
      } else {
        next.add(accountId);
      }
      return next;
    });
  };

  // Toggle single Google account selection
  const handleToggleGoogleAccount = (accountId) => {
    setSelectedGoogleIds((prev) => {
      const next = new Set(prev);
      if (next.has(accountId)) {
        // Prevent deselecting the only remaining account
        if (next.size <= 1) {
          showToast("At least one Google Ads account must remain active.");
          return prev;
        }
        next.delete(accountId);
      } else {
        next.add(accountId);
      }
      return next;
    });
  };

  // Link test account by ID
  const handleLinkTestAccountSubmit = async (e) => {
    e.preventDefault();
    const customerId = linkTestModal.customerId.trim();
    const managerId = linkTestModal.managerId.trim() || null;
    if (!customerId) return;

    setLinkTestModal((prev) => ({ ...prev, isSubmitting: true, error: null }));
    try {
      await api.linkGoogleAdsTestAccount(customerId, managerId);
      setLinkTestModal({
        open: false,
        customerId: "",
        managerId: "",
        isSubmitting: false,
        error: null,
      });
      showToast("Google Ads Test Account verified and linked successfully!");
      await loadStatuses();
    } catch (err) {
      setLinkTestModal((prev) => ({
        ...prev,
        isSubmitting: false,
        error: err.message || "Failed to link test account.",
      }));
    }
  };

  const handleSelectAllMeta = () => {
    const allIds = new Set(
      metaAccounts.map((a) => a.externalAccountId || a.id),
    );
    setSelectedMetaIds(allIds);
  };

  const handleDeselectAllMeta = () => {
    setSelectedMetaIds(new Set());
  };

  const handleSelectAllGoogle = () => {
    const allIds = new Set(googleAccounts.map((a) => a.id));
    setSelectedGoogleIds(allIds);
  };

  const handleDeselectAllGoogle = () => {
    if (googleAccounts.length > 0) {
      // Keep first selected as active
      setSelectedGoogleIds(new Set([googleAccounts[0].id]));
    }
  };

  // Save selected Meta accounts to MongoDB
  const handleSaveMetaSelections = async () => {
    try {
      setIsSavingAccounts(true);
      const targetIds = Array.from(selectedMetaIds);
      const updatedAccounts = await api.selectMetaAdsAccounts(targetIds);
      setMetaAccounts(updatedAccounts);
      showToast(`Saved ${targetIds.length} selected Meta ad account(s).`);
      await loadStatuses();
    } catch (err) {
      showToast(err.message || "Failed to save selected accounts.");
    } finally {
      setIsSavingAccounts(false);
    }
  };

  // Save selected Google accounts to MongoDB
  const handleSaveGoogleSelections = async () => {
    try {
      setIsSavingGoogleAccounts(true);
      const targetIds = Array.from(selectedGoogleIds);
      if (targetIds.length === 0) {
        throw new Error("Please select at least one Google Ads account.");
      }
      const updated = await api.selectGoogleAdsAccounts(targetIds);
      setGoogleStatus(updated);
      showToast(`Saved ${targetIds.length} active Google Ads account(s).`);
      await loadStatuses();
    } catch (err) {
      showToast(err.message || "Failed to save selected Google accounts.");
    } finally {
      setIsSavingGoogleAccounts(false);
    }
  };

  // Toggle single Snapchat account selection
  const handleToggleSnapchatAccount = (accountId) => {
    setSelectedSnapchatIds((prev) => {
      const next = new Set(prev);
      if (next.has(accountId)) {
        if (next.size <= 1) {
          showToast("At least one Snapchat Ads account must remain active.");
          return prev;
        }
        next.delete(accountId);
      } else {
        next.add(accountId);
      }
      return next;
    });
  };

  const handleSelectAllSnapchat = () => {
    const allIds = new Set(snapchatAccounts.map((a) => a.id));
    setSelectedSnapchatIds(allIds);
  };

  const handleDeselectAllSnapchat = () => {
    if (snapchatAccounts.length > 0) {
      setSelectedSnapchatIds(new Set([snapchatAccounts[0].id]));
    }
  };

  // Save selected Snapchat accounts to MongoDB
  const handleSaveSnapchatSelections = async () => {
    try {
      setIsSavingSnapchatAccounts(true);
      const targetIds = Array.from(selectedSnapchatIds);
      if (targetIds.length === 0) {
        throw new Error("Please select at least one Snapchat account.");
      }
      const updatedAccounts = await api.selectSnapchatAccounts(targetIds);
      setSnapchatAccounts(updatedAccounts);
      showToast(`Saved ${targetIds.length} selected Snapchat account(s).`);
      await loadStatuses();
    } catch (err) {
      showToast(err.message || "Failed to save selected Snapchat accounts.");
    } finally {
      setIsSavingSnapchatAccounts(false);
    }
  };

  // Disconnect handler
  const confirmDisconnect = async () => {
    const platform = disconnectModal.platform;
    setDisconnectModal({ open: false, platform: null });

    try {
      if (platform === "google") {
        await api.disconnectGoogleAds();
        setGoogleAccounts([]);
        setSelectedGoogleIds(new Set());
        showToast("Google Ads account disconnected.");
      } else if (platform === "meta") {
        await api.disconnectMetaAds();
        setMetaAccounts([]);
        setSelectedMetaIds(new Set());
        showToast("Meta Ads account disconnected.");
      } else if (platform === "snapchat") {
        await api.disconnectSnapchat();
        setSnapchatAccounts([]);
        setSelectedSnapchatIds(new Set());
        showToast("Snapchat Ads account disconnected.");
      }
      loadStatuses();
    } catch (err) {
      showToast(err.message || "Failed to disconnect account.");
    }
  };

  const handleSyncAll = async () => {
    setIsSyncing(true);
    try {
      await loadStatuses();
      showToast("Synchronized live account credentials and metadata.");
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="space-y-6 font-['Plus_Jakarta_Sans',sans-serif] animate-fadeIn select-none">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-8 z-50 bg-[#0f172a] text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2.5 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Disconnect Confirmation Modal */}
      {disconnectModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-sm font-bold text-[#0f172a]">
              Disconnect{" "}
              {disconnectModal.platform === "google"
                ? "Google Ads"
                : disconnectModal.platform === "snapchat"
                ? "Snapchat Ads"
                : "Meta Ads"}
              ?
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              This will remove authorized tokens and stop synchronizing
              advertising analytics from this platform.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() =>
                  setDisconnectModal({ open: false, platform: null })
                }
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDisconnect}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
              >
                Disconnect
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Developer Access Token Modal (Meta & Snapchat) */}
      {tokenModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#0f172a]">
                  {tokenModal.platform === "snapchat"
                    ? "Connect Snapchat API Token"
                    : "Connect with Access Token"}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {tokenModal.platform === "snapchat"
                    ? "Paste your Snapchat Marketing API or S2S JWT Token"
                    : "Paste your Meta Developer or Sandbox Access Token"}
                </p>
              </div>
              <button
                onClick={() =>
                  setTokenModal({
                    open: false,
                    platform: "meta",
                    token: "",
                    isSubmitting: false,
                    error: null,
                  })
                }
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConnectTokenSubmit} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                  {tokenModal.platform === "snapchat"
                    ? "Snapchat API Token / JWT:"
                    : "Meta Access Token:"}
                </label>
                <textarea
                  rows={4}
                  value={tokenModal.token}
                  onChange={(e) =>
                    setTokenModal((prev) => ({
                      ...prev,
                      token: e.target.value,
                    }))
                  }
                  placeholder={
                    tokenModal.platform === "snapchat"
                      ? "eyJhbGciOiJIUzI1NiIsImtpZCI6IkNhbnZhc1My..."
                      : "EAAUuResl..."
                  }
                  required
                  className="w-full mt-1.5 p-3 rounded-xl border border-slate-200 text-xs font-mono text-slate-800 focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>

              {tokenModal.error && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{tokenModal.error}</span>
                </div>
              )}

              <p className="text-[11px] text-slate-400">
                {tokenModal.platform === "snapchat" ? (
                  <>
                    Note: Direct Server-to-Server (S2S) and Marketing API tokens bypass OAuth redirect restrictions and connect directly to your Snapchat ad accounts.
                  </>
                ) : (
                  <>
                    Note: Ensure the token has the{" "}
                    <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-700">
                      ads_read
                    </code>{" "}
                    permission in the Meta Developer Console.
                  </>
                )}
              </p>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setTokenModal({
                      open: false,
                      platform: "meta",
                      token: "",
                      isSubmitting: false,
                      error: null,
                    })
                  }
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={tokenModal.isSubmitting || !tokenModal.token.trim()}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold shadow-xs disabled:opacity-50 cursor-pointer ${
                    tokenModal.platform === "snapchat"
                      ? "bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold"
                      : "bg-[#2563eb] hover:bg-blue-700 text-white"
                  }`}
                >
                  {tokenModal.isSubmitting
                    ? "Connecting..."
                    : tokenModal.platform === "snapchat"
                    ? "Connect Snapchat Token"
                    : "Connect Token"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Link Google Ads Test Account Modal */}
      {linkTestModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#0f172a]">
                  Link Google Ads Test Account
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Link an eligible Google Ads Test Account or Test MCC Client
                </p>
              </div>
              <button
                onClick={() =>
                  setLinkTestModal({
                    open: false,
                    customerId: "",
                    managerId: "",
                    isSubmitting: false,
                    error: null,
                  })
                }
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleLinkTestAccountSubmit} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                  Test Customer Account ID (Required):
                </label>
                <input
                  type="text"
                  value={linkTestModal.customerId}
                  onChange={(e) =>
                    setLinkTestModal((prev) => ({
                      ...prev,
                      customerId: e.target.value,
                    }))
                  }
                  placeholder="e.g. 123-456-7890 or 1234567890"
                  required
                  className="w-full mt-1.5 px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-mono text-slate-800 focus:outline-none focus:border-blue-500"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  The 10-digit ID of the Google Ads Test Account created under your Test MCC.
                </span>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                  Test Manager MCC ID (Optional login-customer-id):
                </label>
                <input
                  type="text"
                  value={linkTestModal.managerId}
                  onChange={(e) =>
                    setLinkTestModal((prev) => ({
                      ...prev,
                      managerId: e.target.value,
                    }))
                  }
                  placeholder="e.g. 987-654-3210 (Test Manager Account ID)"
                  className="w-full mt-1.5 px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-mono text-slate-800 focus:outline-none focus:border-blue-500"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  If your test account is managed under a Test MCC, enter the Test MCC ID here.
                </span>
              </div>

              {linkTestModal.error && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{linkTestModal.error}</span>
                </div>
              )}

              <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-200/60 text-[11px] text-blue-900 leading-relaxed">
                <strong>Why Test Accounts?</strong> Since Google Ads API Explorer access is active in <em>Test Access Mode</em>, API queries can only execute against Google Ads Test Accounts. Production accounts are restricted by Google until Basic Access is approved.
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setLinkTestModal({
                      open: false,
                      customerId: "",
                      managerId: "",
                      isSubmitting: false,
                      error: null,
                    })
                  }
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={linkTestModal.isSubmitting || !linkTestModal.customerId.trim()}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  {linkTestModal.isSubmitting ? "Verifying..." : "Verify & Link Test Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] tracking-tight">
            Ad Accounts
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Authorize official OAuth 2.0 connections for Google Ads and Meta Ads to power unified, read-only analytics.
          </p>
        </div>

        <button
          onClick={handleSyncAll}
          disabled={isSyncing}
          className="px-4 py-2 rounded-xl bg-white border border-slate-200/80 hover:border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer shadow-2xs self-start sm:self-auto"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 text-slate-500 ${isSyncing ? "animate-spin" : ""}`}
          />
          <span>Sync Connections</span>
        </button>
      </div>

      {/* View Switcher Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200/80 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("accounts")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "accounts"
              ? "bg-slate-900 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          Connected Platforms & Accounts
        </button>

        {googleStatus?.isConnected && (
          <button
            type="button"
            onClick={() => setActiveTab("google-analytics")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === "google-analytics"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <PlatformLogo platform="google" size="xs" />
            <span>Google Ads Live Analytics</span>
          </button>
        )}
      </div>

      {/* TAB CONTENT */}
      {activeTab === "google-analytics" ? (
        <GoogleAdsIntegrationPanel
          onToast={showToast}
          onOpenLinkTest={() =>
            setLinkTestModal({
              open: true,
              customerId: "",
              managerId: "",
              isSubmitting: false,
              error: null,
            })
          }
        />
      ) : (
        <div className="space-y-6">
          {/* Platform Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* ================= GOOGLE ADS CARD ================= */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs flex flex-col justify-between hover:border-slate-300 transition-all">
              <div>
                <div className="flex items-start justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <PlatformLogo platform="google" size="md" />
                    <div>
                      <h3 className="text-base font-extrabold text-[#0f172a]">
                        Google Ads
                      </h3>
                      <p className="text-xs text-slate-400">
                        Search, Display, Performance Max & YouTube
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      googleStatus?.isConnected
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        googleStatus?.isConnected
                          ? "bg-emerald-500"
                          : "bg-slate-400"
                      }`}
                    />
                    <span>
                      {googleStatus?.isConnected ? "Connected" : "Not Connected"}
                    </span>
                  </span>
                </div>

                {/* Connection Info */}
                <div className="py-5 space-y-3.5">
                  {googleStatus?.isConnected ? (
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-150 space-y-2 text-xs">
                      {googleStatus.connectedEmail && (
                        <div className="flex items-center justify-between text-slate-500">
                          <span>Authorized User:</span>
                          <span className="font-bold text-slate-800">
                            {googleStatus.connectedEmail}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between text-slate-500">
                        <span>Active Account:</span>
                        <span className="font-bold text-slate-800">
                          {googleStatus.selectedCustomerName ||
                            "Google Ads Account"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-500">
                        <span>Customer ID:</span>
                        <span className="font-mono font-semibold text-slate-700">
                          {googleStatus.selectedAccount?.formattedId ||
                            googleStatus.selectedCustomerId ||
                            "—"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-500">
                        <span>Selected Accounts:</span>
                        <span className="font-semibold text-blue-600">
                          {selectedGoogleIds.size || 1} active account(s)
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-500">
                        <span>Currency & Timezone:</span>
                        <span className="font-semibold text-slate-700">
                          {googleStatus.selectedCustomerCurrency || "USD"} •{" "}
                          {googleStatus.selectedCustomerTimeZone || "UTC"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-500">
                        <span>Last Synchronized:</span>
                        <span className="font-semibold text-slate-700">
                          {googleStatus.lastSyncAt
                            ? new Date(googleStatus.lastSyncAt).toLocaleTimeString()
                            : "Just now"}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-150 text-xs text-slate-500 space-y-2 leading-relaxed">
                      <p>
                        Authorize ADOS via Google Identity with the official Google
                        Ads API scope (
                        <code className="bg-slate-200 px-1 py-0.5 rounded text-[11px]">
                          https://www.googleapis.com/auth/adwords
                        </code>
                        ).
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Supports Manager Accounts (MCC), client accounts, multi-currency reporting, and read-only GAQL analytics.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                {googleStatus?.isConnected ? (
                  <>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleConnectGoogle()}
                        className="text-xs font-semibold text-slate-600 hover:text-blue-600 flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Re-authorize</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("google-analytics")}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                      >
                        <BarChart2 className="w-3.5 h-3.5" />
                        <span>View Analytics</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDisconnectModal({ open: true, platform: "google" })
                      }
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Disconnect</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleConnectGoogle()}
                    className="w-full py-2.5 rounded-xl bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Connect Google Ads</span>
                  </button>
                )}
              </div>
            </div>

            {/* ================= META ADS INTEGRATION CARD ================= */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs flex flex-col justify-between hover:border-slate-300 transition-all">
              <div>
                <div className="flex items-start justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <PlatformLogo platform="meta" size="md" />
                    <div>
                      <h3 className="text-base font-extrabold text-[#0f172a]">
                        Meta Ads
                      </h3>
                      <p className="text-xs text-slate-400">
                        Facebook + Instagram Advertising
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      metaStatus?.isConnected
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        metaStatus?.isConnected ? "bg-emerald-500" : "bg-slate-400"
                      }`}
                    />
                    <span>
                      {metaStatus?.isConnected ? "Connected" : "Not Connected"}
                    </span>
                  </span>
                </div>

                {/* Connection Info */}
                <div className="py-5 space-y-3.5">
                  {metaStatus?.isConnected ? (
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-150 space-y-2 text-xs">
                      <div className="flex items-center justify-between text-slate-500">
                        <span>Authenticated User:</span>
                        <span className="font-bold text-slate-800">
                          {metaStatus.metaUserName ||
                            metaStatus.connectedName ||
                            "Meta Business User"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-500">
                        <span>Selected Accounts:</span>
                        <span className="font-semibold text-blue-600">
                          {metaStatus.selectedAccountsCount ?? selectedMetaIds.size}{" "}
                          account(s) active
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-500">
                        <span>Last Synchronized:</span>
                        <span className="font-semibold text-slate-700">
                          {metaStatus.lastSyncAt
                            ? new Date(metaStatus.lastSyncAt).toLocaleTimeString()
                            : "Just now"}
                        </span>
                      </div>
                      {metaStatus.lastError && (
                        <div className="pt-1 text-[11px] text-amber-700 flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{metaStatus.lastError}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-150 text-xs text-slate-500 space-y-2 leading-relaxed">
                      <p>
                        Connect your Facebook & Instagram ad accounts via official
                        Meta Login using the Marketing API (
                        <code className="bg-slate-200 px-1 py-0.5 rounded text-[11px]">
                          ads_read
                        </code>
                        ).
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Provides read-only campaign telemetry, spend pacing, and
                        ROAS attribution.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                {metaStatus?.isConnected ? (
                  <>
                    <button
                      type="button"
                      onClick={handleConnectMeta}
                      className="text-xs font-semibold text-slate-600 hover:text-blue-600 flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Reconnect</span>
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setTokenModal({
                            open: true,
                            platform: "meta",
                            token: "",
                            isSubmitting: false,
                            error: null,
                          })
                        }
                        className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
                        title="Update Developer Access Token"
                      >
                        <Key className="w-3.5 h-3.5" />
                        <span>Token</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDisconnectModal({ open: true, platform: "meta" })
                        }
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Disconnect</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="w-full flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleConnectMeta}
                      className="flex-1 py-2.5 rounded-xl bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Connect Meta Ads</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setTokenModal({
                          open: true,
                          platform: "meta",
                          token: "",
                          isSubmitting: false,
                          error: null,
                        })
                      }
                      className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                      title="Developer / Sandbox Token"
                    >
                      <Key className="w-4 h-4 text-slate-500" />
                      <span>Token</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* ================= SNAPCHAT ADS INTEGRATION CARD ================= */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs flex flex-col justify-between hover:border-slate-300 transition-all">
              <div>
                <div className="flex items-start justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <PlatformLogo platform="snapchat" size="md" />
                    <div>
                      <h3 className="text-base font-extrabold text-[#0f172a]">
                        Snapchat Ads
                      </h3>
                      <p className="text-xs text-slate-400">
                        Story, Spotlight & Collection Ads
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      snapchatStatus?.isConnected
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        snapchatStatus?.isConnected
                          ? "bg-emerald-500"
                          : "bg-slate-400"
                      }`}
                    />
                    <span>
                      {snapchatStatus?.isConnected ? "Connected" : "Not Connected"}
                    </span>
                  </span>
                </div>

                {/* Connection Info */}
                <div className="py-5 space-y-3.5">
                  {snapchatStatus?.isConnected ? (
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-150 space-y-2 text-xs">
                      {snapchatStatus.organizationName && (
                        <div className="flex items-center justify-between text-slate-500">
                          <span>Organization:</span>
                          <span className="font-bold text-slate-800">
                            {snapchatStatus.organizationName}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between text-slate-500">
                        <span>User:</span>
                        <span className="font-bold text-slate-800">
                          {snapchatStatus.connectedName || snapchatStatus.connectedEmail || "Snapchat User"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-500">
                        <span>Active Accounts:</span>
                        <span className="font-semibold text-amber-600">
                          {snapchatStatus.selectedAccountsCount ?? selectedSnapchatIds.size}{" "}
                          account(s) active
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-500">
                        <span>Last Synchronized:</span>
                        <span className="font-semibold text-slate-700">
                          {snapchatStatus.lastSyncAt
                            ? new Date(snapchatStatus.lastSyncAt).toLocaleTimeString()
                            : "Just now"}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-150 text-xs text-slate-500 space-y-2.5 leading-relaxed">
                      <p>
                        Connect official Snapchat Marketing API OAuth app to ingest Story, Spotlight, and Collection campaigns.
                      </p>

                      {/* Snap Redirect URI Helper Box */}
                      <div className="p-2.5 rounded-xl bg-amber-50/90 border border-amber-200/90 space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-bold text-amber-900">
                          <span>Snap Redirect URIs (Add both in Snap App):</span>
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-amber-800 font-semibold">
                            <span>1. HTTPS Production (Recommended by Snap):</span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(snapchatProdRedirectUri);
                                showToast("Copied HTTPS Snap Redirect URI to clipboard!");
                              }}
                              className="text-amber-700 hover:text-amber-950 underline cursor-pointer"
                            >
                              Copy
                            </button>
                          </div>
                          <code className="text-[10px] font-mono text-amber-950 block break-all select-all bg-white/90 p-1.5 rounded-lg border border-amber-200">
                            {snapchatProdRedirectUri}
                          </code>
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-amber-800 font-semibold">
                            <span>2. Local Development:</span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(snapchatLocalRedirectUri);
                                showToast("Copied Localhost Snap Redirect URI to clipboard!");
                              }}
                              className="text-amber-700 hover:text-amber-950 underline cursor-pointer"
                            >
                              Copy
                            </button>
                          </div>
                          <code className="text-[10px] font-mono text-amber-950 block break-all select-all bg-white/90 p-1.5 rounded-lg border border-amber-200">
                            {snapchatLocalRedirectUri}
                          </code>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                {snapchatStatus?.isConnected ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleConnectSnapchat()}
                      className="text-xs font-semibold text-slate-600 hover:text-amber-600 flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Re-authorize</span>
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setTokenModal({
                            open: true,
                            platform: "snapchat",
                            token: "",
                            isSubmitting: false,
                            error: null,
                          })
                        }
                        className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
                        title="Update Snapchat API Token"
                      >
                        <Key className="w-3.5 h-3.5" />
                        <span>Token</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDisconnectModal({ open: true, platform: "snapchat" })
                        }
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Disconnect</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="w-full flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleConnectSnapchat()}
                      className="flex-1 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                    >
                      <PlatformLogo platform="snapchat" size="xs" />
                      <span>Connect Snapchat Ads</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setTokenModal({
                          open: true,
                          platform: "snapchat",
                          token: "",
                          isSubmitting: false,
                          error: null,
                        })
                      }
                      className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                      title="Direct API / S2S Token"
                    >
                      <Key className="w-4 h-4 text-slate-500" />
                      <span>Token</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ================= GOOGLE AD ACCOUNTS SELECTOR ================= */}
          {googleStatus?.isConnected && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <PlatformLogo platform="google" size="sm" />
                    <h3 className="text-base font-extrabold text-[#0f172a]">
                      Google Advertising Accounts
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Select one or more Google Ads or MCC accounts to query and synchronize with your ADOS analytics engine.
                  </p>
                </div>

                <div className="flex items-center gap-2.5 self-start sm:self-auto">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60">
                    {selectedGoogleIds.size} of {googleAccounts.length} Selected
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setLinkTestModal({
                        open: true,
                        customerId: "",
                        managerId: "",
                        isSubmitting: false,
                        error: null,
                      })
                    }
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer border border-slate-200"
                    title="Directly link a Test Account or Test MCC Client by Customer ID"
                  >
                    <span>+ Link Test Account</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveGoogleSelections}
                    disabled={isSavingGoogleAccounts || selectedGoogleIds.size === 0}
                    className="px-4 py-2 rounded-xl bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    {isSavingGoogleAccounts ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Save Selected Accounts</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Quick Select Controls */}
              {googleAccounts.length > 0 && (
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleSelectAllGoogle}
                      className="font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                    >
                      Select all
                    </button>
                    <span className="text-slate-300">•</span>
                    <button
                      type="button"
                      onClick={handleDeselectAllGoogle}
                      className="font-semibold text-slate-500 hover:text-slate-700 cursor-pointer"
                    >
                      Reset selection
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => loadGoogleAccounts()}
                    disabled={isGoogleAccountsLoading}
                    className="text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw
                      className={`w-3 h-3 ${isGoogleAccountsLoading ? "animate-spin" : ""}`}
                    />
                    <span>Refresh Accounts</span>
                  </button>
                </div>
              )}

              {/* Error State */}
              {googleAccountsError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{googleAccountsError}</span>
                </div>
              )}

              {/* Loading Skeleton */}
              {isGoogleAccountsLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 animate-pulse space-y-3"
                    >
                      <div className="h-4 bg-slate-200 rounded w-2/3" />
                      <div className="h-3 bg-slate-200 rounded w-1/2" />
                      <div className="h-3 bg-slate-200 rounded w-3/4" />
                    </div>
                  ))}
                </div>
              ) : googleAccounts.length === 0 ? (
                /* Empty State */
                <div className="p-8 text-center rounded-xl bg-slate-50/60 border border-slate-200/80 space-y-2">
                  <Building2 className="w-8 h-8 text-slate-400 mx-auto" />
                  <h4 className="text-xs font-bold text-slate-700">
                    No Google Ads Accounts Discovered Yet
                  </h4>
                  <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                    Ensure your Google Ads Developer Token is configured and that your authenticated Google user has access to at least one active customer or test account.
                  </p>
                  <button
                    type="button"
                    onClick={() => loadGoogleAccounts()}
                    className="mt-2 px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                  >
                    Trigger Account Discovery
                  </button>
                </div>
              ) : (
                /* Account Cards Grid */
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {googleAccounts.map((account) => {
                    const isSelected = selectedGoogleIds.has(account.id);
                    const isPrimary = googleStatus?.selectedCustomerId === account.id;

                    return (
                      <div
                        key={account.id}
                        onClick={() => handleToggleGoogleAccount(account.id)}
                        className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? "bg-blue-50/40 border-blue-300 ring-1 ring-blue-300"
                            : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h4 className="text-xs font-bold text-[#0f172a] leading-tight">
                                {account.descriptiveName || "Google Ads Account"}
                              </h4>
                              {account.testAccount ? (
                                <span className="text-[9px] px-2 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                  TEST ACCOUNT
                                </span>
                              ) : account.isProductionRestricted ? (
                                <span
                                  className="text-[9px] px-2 py-0.5 rounded-full font-bold bg-amber-100 text-amber-800 border border-amber-200 cursor-help"
                                  title={account.restrictionReason || "Google Ads API Test Access cannot query Production Accounts"}
                                >
                                  PRODUCTION (RESTRICTED)
                                </span>
                              ) : (
                                <span className="text-[9px] px-2 py-0.5 rounded-full font-bold bg-slate-100 text-slate-700 border border-slate-200">
                                  PRODUCTION
                                </span>
                              )}
                              {account.manager && (
                                <span className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-blue-100 text-blue-800 border border-blue-200">
                                  TEST MCC
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-mono text-slate-500">
                              {account.formattedId || account.id}
                            </div>
                          </div>

                          {/* Selection Checkbox */}
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}} // Handled by card click
                            className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
                          />
                        </div>

                        <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-slate-700">
                              {account.currencyCode || "USD"}
                            </span>
                            <span className="text-slate-300">•</span>
                            <span className="text-slate-500 truncate max-w-[120px]">
                              {account.timeZone || "UTC"}
                            </span>
                          </div>

                          {isPrimary && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              PRIMARY
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ================= META AD ACCOUNTS SELECTOR ================= */}
          {metaStatus?.isConnected && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <PlatformLogo platform="meta" size="sm" />
                    <h3 className="text-base font-extrabold text-[#0f172a]">
                      Meta Advertising Accounts
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Select one or more advertising accounts to synchronize with your
                    ADOS analytics engine.
                  </p>
                </div>

                <div className="flex items-center gap-2.5 self-start sm:self-auto">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60">
                    {selectedMetaIds.size} of {metaAccounts.length} Selected
                  </span>
                  <button
                    type="button"
                    onClick={handleSaveMetaSelections}
                    disabled={isSavingAccounts}
                    className="px-4 py-2 rounded-xl bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    {isSavingAccounts ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Save Selected Accounts</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Quick Select Controls */}
              {metaAccounts.length > 0 && (
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleSelectAllMeta}
                      className="font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                    >
                      Select all
                    </button>
                    <span className="text-slate-300">•</span>
                    <button
                      type="button"
                      onClick={handleDeselectAllMeta}
                      className="font-semibold text-slate-500 hover:text-slate-700 cursor-pointer"
                    >
                      Deselect all
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={loadMetaAccounts}
                    disabled={isAccountsLoading}
                    className="text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw
                      className={`w-3 h-3 ${isAccountsLoading ? "animate-spin" : ""}`}
                    />
                    <span>Refresh Accounts</span>
                  </button>
                </div>
              )}

              {/* Error State */}
              {accountsError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{accountsError}</span>
                </div>
              )}

              {/* Loading Skeleton */}
              {isAccountsLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 animate-pulse space-y-3"
                    >
                      <div className="h-4 bg-slate-200 rounded w-2/3" />
                      <div className="h-3 bg-slate-200 rounded w-1/2" />
                      <div className="h-3 bg-slate-200 rounded w-3/4" />
                    </div>
                  ))}
                </div>
              ) : metaAccounts.length === 0 ? (
                /* Empty State */
                <div className="p-8 text-center rounded-xl bg-slate-50/60 border border-slate-200/80 space-y-2">
                  <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
                  <h4 className="text-xs font-bold text-slate-700">
                    No Meta Advertising Accounts Discovered
                  </h4>
                  <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                    No accessible ad accounts were returned for this user. Ensure
                    your Facebook account has admin or advertiser role on the
                    Business Manager.
                  </p>
                </div>
              ) : (
                /* Account Cards Grid */
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {metaAccounts.map((account) => {
                    const actId = account.externalAccountId || account.id;
                    const isSelected = selectedMetaIds.has(actId);
                    const isActive =
                      account.status === "ACTIVE" || account.status === 1;

                    return (
                      <div
                        key={actId}
                        onClick={() => handleToggleAccount(actId)}
                        className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? "bg-blue-50/40 border-blue-300 ring-1 ring-blue-300"
                            : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <h4 className="text-xs font-bold text-[#0f172a] leading-tight">
                              {account.name || "Meta Ad Account"}
                            </h4>
                            <div className="text-[11px] font-mono text-slate-500">
                              {actId}
                            </div>
                          </div>

                          {/* Selection Checkbox */}
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}} // Handled by card click
                            className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
                          />
                        </div>

                        <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-slate-700">
                              {account.currency || "USD"}
                            </span>
                            <span className="text-slate-300">•</span>
                            <span className="text-slate-500 truncate max-w-[120px]">
                              {account.timezone || "UTC"}
                            </span>
                          </div>

                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isActive
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {isActive ? "ACTIVE" : account.status || "DISABLED"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ================= SNAPCHAT AD ACCOUNTS SELECTOR ================= */}
          {snapchatStatus?.isConnected && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <PlatformLogo platform="snapchat" size="sm" />
                    <h3 className="text-base font-extrabold text-[#0f172a]">
                      Snapchat Advertising Accounts
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Select one or more Snapchat ad accounts to synchronize with your ADOS analytics engine.
                  </p>
                </div>

                <div className="flex items-center gap-2.5 self-start sm:self-auto">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200/60">
                    {selectedSnapchatIds.size} of {snapchatAccounts.length} Selected
                  </span>
                  <button
                    type="button"
                    onClick={handleSaveSnapchatSelections}
                    disabled={isSavingSnapchatAccounts}
                    className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    {isSavingSnapchatAccounts ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Save Selected Accounts</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Quick Select Controls */}
              {snapchatAccounts.length > 0 && (
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleSelectAllSnapchat}
                      className="font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
                    >
                      Select all
                    </button>
                    <span className="text-slate-300">•</span>
                    <button
                      type="button"
                      onClick={handleDeselectAllSnapchat}
                      className="font-semibold text-slate-500 hover:text-slate-700 cursor-pointer"
                    >
                      Deselect all
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={loadSnapchatAccounts}
                    disabled={isSnapchatAccountsLoading}
                    className="text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw
                      className={`w-3 h-3 ${isSnapchatAccountsLoading ? "animate-spin" : ""}`}
                    />
                    <span>Refresh Accounts</span>
                  </button>
                </div>
              )}

              {/* Error State */}
              {snapchatAccountsError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{snapchatAccountsError}</span>
                </div>
              )}

              {/* Loading Skeleton */}
              {isSnapchatAccountsLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 animate-pulse space-y-3"
                    >
                      <div className="h-4 bg-slate-200 rounded w-2/3" />
                      <div className="h-3 bg-slate-200 rounded w-1/2" />
                      <div className="h-3 bg-slate-200 rounded w-3/4" />
                    </div>
                  ))}
                </div>
              ) : snapchatAccounts.length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-slate-50/60 border border-slate-200/80 space-y-2">
                  <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
                  <h4 className="text-xs font-bold text-slate-700">
                    No Snapchat Advertising Accounts Discovered
                  </h4>
                  <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                    No ad accounts were found under your Snapchat organization. Ensure your Snap user has member or admin access to an active ad account.
                  </p>
                </div>
              ) : (
                /* Account Cards Grid */
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {snapchatAccounts.map((account) => {
                    const isSelected = selectedSnapchatIds.has(account.id);
                    const isActive = account.status === "ACTIVE";

                    return (
                      <div
                        key={account.id}
                        onClick={() => handleToggleSnapchatAccount(account.id)}
                        className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? "bg-amber-50/50 border-amber-300 ring-1 ring-amber-300"
                            : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <h4 className="text-xs font-bold text-[#0f172a] leading-tight">
                              {account.name || "Snapchat Ad Account"}
                            </h4>
                            <div className="text-[11px] font-mono text-slate-500">
                              {account.id}
                            </div>
                          </div>

                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}}
                            className="w-4 h-4 text-amber-500 rounded border-slate-300 focus:ring-amber-400 cursor-pointer"
                          />
                        </div>

                        <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-slate-700">
                              {account.currency || "USD"}
                            </span>
                            <span className="text-slate-300">•</span>
                            <span className="text-slate-500 truncate max-w-[120px]">
                              {account.timezone || "UTC"}
                            </span>
                          </div>

                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isActive
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {account.status || "ACTIVE"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

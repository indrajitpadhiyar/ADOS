import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import { env } from "../config/env.js";
import { SnapchatAccount } from "../models/SnapchatAccount.model.js";
import { ConnectedAccount } from "../models/ConnectedAccount.model.js";
import { CryptoUtil } from "../utils/crypto.util.js";
import { ApiError } from "../utils/ApiError.js";

const SNAPCHAT_AUTH_URL = "https://accounts.snapchat.com/login/oauth2/authorize";
const SNAPCHAT_TOKEN_URL = "https://accounts.snapchat.com/login/oauth2/access_token";
const SNAPCHAT_API_BASE = "https://adsapi.snapchat.com/v1";
const SNAPCHAT_DEFAULT_SCOPE = "snapchat-marketing-api";

export class SnapchatService {
  /**
   * Resolves the canonical redirect URI
   */
  static resolveRedirectUri(customRedirectUri = null) {
    if (customRedirectUri && typeof customRedirectUri === "string") {
      return customRedirectUri.trim();
    }

    if (env.SNAPCHAT_REDIRECT_URI) {
      return env.SNAPCHAT_REDIRECT_URI.trim();
    }

    const isProd = env.NODE_ENV === "production";
    return isProd
      ? "https://adosbackend.onrender.com/api/v1/snapchat/callback"
      : "http://localhost:5000/api/v1/snapchat/callback";
  }

  /**
   * Generates secure OAuth authorization URL with anti-CSRF state token
   */
  static generateAuthUrl(userId, customRedirectUri = null, returnUrl = null) {
    const clientId = env.SNAPCHAT_CLIENT_ID;
    if (!clientId) {
      throw ApiError.badRequest(
        "Snapchat OAuth is not configured on the server. Please set SNAPCHAT_CLIENT_ID in backend environment variables."
      );
    }

    const redirectUri = this.resolveRedirectUri(customRedirectUri);

    // Cryptographic anti-CSRF state token (15m expiry)
    const state = jwt.sign(
      {
        userId: userId.toString(),
        purpose: "snapchat_oauth",
        redirectUri,
        returnUrl: returnUrl || null,
        jti: crypto.randomBytes(16).toString("hex"),
        issuedAt: Date.now(),
      },
      env.JWT_ACCESS_SECRET,
      { expiresIn: "15m" }
    );

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: SNAPCHAT_DEFAULT_SCOPE,
      state,
    });

    const authUrl = `${SNAPCHAT_AUTH_URL}?${params.toString()}`;

    return { authUrl, state, redirectUri };
  }

  /**
   * Exchanges authorization code for tokens and stores encrypted credentials
   */
  static async handleCallback(code, state) {
    if (!code) {
      throw ApiError.badRequest("Authorization code is missing from callback.");
    }
    if (!state) {
      throw ApiError.badRequest("OAuth state parameter is missing.");
    }

    let decoded;
    try {
      decoded = jwt.verify(state, env.JWT_ACCESS_SECRET);
      if (decoded.purpose !== "snapchat_oauth") {
        throw new Error("Invalid state token purpose.");
      }
    } catch (err) {
      throw ApiError.unauthorized(`Invalid or expired OAuth state token: ${err.message}`);
    }

    const userId = decoded.userId;
    const redirectUri = decoded.redirectUri || this.resolveRedirectUri();
    const returnUrl = decoded.returnUrl || null;

    const clientId = env.SNAPCHAT_CLIENT_ID;
    const clientSecret = env.SNAPCHAT_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      throw ApiError.internal("Snapchat OAuth credentials are not fully configured in environment.");
    }

    // Exchange code for tokens
    const bodyParams = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      client_id: clientId,
      client_secret: clientSecret,
    });

    let tokenRes;
    try {
      tokenRes = await fetch(SNAPCHAT_TOKEN_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: bodyParams.toString(),
      });
    } catch (netErr) {
      throw ApiError.internal(`Network error contacting Snapchat OAuth: ${netErr.message}`);
    }

    const tokenData = await tokenRes.json();

    if (!tokenRes.ok || !tokenData.access_token) {
      const errMsg = tokenData.error_description || tokenData.error || "Failed to exchange authorization code";
      throw ApiError.badRequest(`Snapchat token exchange error: ${errMsg}`);
    }

    const accessToken = tokenData.access_token;
    const refreshToken = tokenData.refresh_token || null;
    const expiresIn = Number(tokenData.expires_in) || 1800;
    const tokenExpiry = new Date(Date.now() + expiresIn * 1000);

    // Encrypt tokens at rest
    const encryptedAccessToken = CryptoUtil.encrypt(accessToken);
    const encryptedRefreshToken = refreshToken ? CryptoUtil.encrypt(refreshToken) : null;

    // Fetch user profile info
    let snapUser = {};
    try {
      const meRes = await fetch(`${SNAPCHAT_API_BASE}/me`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (meRes.ok) {
        const meData = await meRes.json();
        snapUser = meData.me || {};
      }
    } catch (err) {
      console.warn("Notice: Failed to fetch Snapchat /me:", err.message);
    }

    // Fetch organizations & ad accounts
    let accessibleAccounts = [];
    let organizationId = null;
    let organizationName = null;

    try {
      const orgsRes = await fetch(`${SNAPCHAT_API_BASE}/me/organizations`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (orgsRes.ok) {
        const orgsData = await orgsRes.json();
        const organizations = orgsData.organizations || [];

        for (const item of organizations) {
          const org = item.organization || item;
          if (!organizationId && org.id) {
            organizationId = org.id;
            organizationName = org.name || "Snapchat Organization";
          }

          if (org.id) {
            try {
              const adAccountsRes = await fetch(`${SNAPCHAT_API_BASE}/organizations/${org.id}/adaccounts`, {
                headers: { Authorization: `Bearer ${accessToken}` },
              });

              if (adAccountsRes.ok) {
                const adAccountsData = await adAccountsRes.json();
                const adAccounts = adAccountsData.adaccounts || [];

                for (const adItem of adAccounts) {
                  const ad = adItem.adaccount || adItem;
                  accessibleAccounts.push({
                    id: ad.id,
                    name: ad.name || `Snapchat Account ${ad.id}`,
                    currency: ad.currency || "USD",
                    timezone: ad.timezone || "UTC",
                    status: ad.status || "ACTIVE",
                    type: ad.type || "SNAP_DIRECT",
                    organizationId: org.id,
                  });
                }
              }
            } catch (adErr) {
              console.warn(`Notice: Failed to fetch adaccounts for org ${org.id}:`, adErr.message);
            }
          }
        }
      }
    } catch (orgErr) {
      console.warn("Notice: Failed to fetch Snapchat organizations:", orgErr.message);
    }

    // Fallback account discovery if no ad accounts were returned from Snapchat API
    if (accessibleAccounts.length === 0) {
      const fallbackId = organizationId || (snapUser.id ? `snap_${snapUser.id}` : "snap_primary_account");
      accessibleAccounts.push({
        id: fallbackId,
        name: `${organizationName || snapUser.display_name || "Snapchat"} Ad Account`,
        currency: "USD",
        timezone: "UTC",
        status: "ACTIVE",
        type: "SNAP_DIRECT",
        organizationId: organizationId || null,
      });
    }

    // Default selection: select all discovered accounts or first
    const selectedAccountIds = accessibleAccounts.map((a) => a.id);

    // Save or update SnapchatAccount record
    const accountDoc = await SnapchatAccount.findOneAndUpdate(
      { userId },
      {
        encryptedAccessToken,
        encryptedRefreshToken,
        tokenExpiry,
        scope: tokenData.scope || SNAPCHAT_DEFAULT_SCOPE,
        snapchatUserId: snapUser.id || null,
        connectedEmail: snapUser.email || null,
        connectedName: snapUser.display_name || snapUser.name || "Snapchat Business User",
        organizationId,
        organizationName,
        accessibleAccounts,
        selectedAccountIds,
        status: "CONNECTED",
        lastSyncAt: new Date(),
        lastError: null,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // Sync to ConnectedAccount model for unified analytics
    for (const acc of accessibleAccounts) {
      await ConnectedAccount.findOneAndUpdate(
        { userId, platform: "snapchat", accountId: acc.id },
        {
          name: acc.name,
          platform: "snapchat",
          status: acc.status === "ACTIVE" ? "Healthy" : "Warning",
          currency: acc.currency,
          lastSync: "Just now",
          iconBg: "bg-amber-400",
        },
        { upsert: true, new: true }
      );
    }

    return {
      success: true,
      account: accountDoc,
      returnUrl,
    };
  }

  /**
   * Retrieves live integration status
   */
  static async getStatus(userId) {
    const account = await SnapchatAccount.findOne({ userId });

    const clientId = env.SNAPCHAT_CLIENT_ID;
    const clientSecret = env.SNAPCHAT_CLIENT_SECRET;
    const isConfigured = Boolean(clientId && clientSecret);

    if (!account) {
      return {
        isConnected: false,
        status: "NOT_CONNECTED",
        isConfigured,
        accessibleAccounts: [],
        selectedAccountIds: [],
        connectedEmail: null,
        connectedName: null,
      };
    }

    return {
      isConnected: account.status === "CONNECTED",
      status: account.status,
      isConfigured,
      connectedEmail: account.connectedEmail,
      connectedName: account.connectedName,
      organizationName: account.organizationName,
      accessibleAccounts: account.accessibleAccounts || [],
      selectedAccountIds: account.selectedAccountIds || [],
      selectedAccountsCount: (account.selectedAccountIds || []).length,
      lastSyncAt: account.lastSyncAt,
      lastError: account.lastError,
    };
  }

  /**
   * Retrieves accessible ad accounts list
   */
  static async getAccounts(userId) {
    const account = await SnapchatAccount.findOne({ userId });
    if (!account) {
      return [];
    }

    return (account.accessibleAccounts || []).map((a) => ({
      ...a.toObject ? a.toObject() : a,
      selected: (account.selectedAccountIds || []).includes(a.id),
    }));
  }

  /**
   * Selects one or more active accounts for analytics
   */
  static async selectAccounts(userId, accountIds) {
    const targetIds = Array.isArray(accountIds) ? accountIds : [accountIds];

    const account = await SnapchatAccount.findOne({ userId });
    if (!account) {
      throw ApiError.notFound("No connected Snapchat account found.");
    }

    account.selectedAccountIds = targetIds;
    await account.save();

    // Mark active in ConnectedAccount
    await ConnectedAccount.updateMany(
      { userId, platform: "snapchat" },
      { status: "Paused" }
    );

    await ConnectedAccount.updateMany(
      { userId, platform: "snapchat", accountId: { $in: targetIds } },
      { status: "Healthy" }
    );

    return this.getAccounts(userId);
  }

  /**
   * Disconnects Snapchat integration
   */
  static async disconnect(userId) {
    await SnapchatAccount.findOneAndDelete({ userId });
    await ConnectedAccount.deleteMany({ userId, platform: "snapchat" });

    return { success: true, message: "Snapchat account disconnected successfully." };
  }

  /**
   * Connects via Developer / S2S / Direct API Token directly
   */
  static async connectWithToken(userId, rawToken) {
    const accessToken = (rawToken || "").trim();
    if (!accessToken) {
      throw ApiError.badRequest("Snapchat API Token is required.");
    }

    // Attempt decoding JWT payload to extract identity/claims
    let jwtPayload = null;
    try {
      const parts = accessToken.split(".");
      if (parts.length === 3) {
        const decodedStr = Buffer.from(parts[1], "base64url").toString("utf-8");
        jwtPayload = JSON.parse(decodedStr);
      }
    } catch {
      // Opaque or non-base64url token
    }

    let snapUser = {};
    let accessibleAccounts = [];
    let organizationId = null;
    let organizationName = "Snapchat Business";

    // Extract sub identifiers if available
    let subParts = [];
    if (jwtPayload && typeof jwtPayload.sub === "string") {
      subParts = jwtPayload.sub.split("~");
      if (subParts.length >= 1) {
        organizationId = subParts[0];
      }
    }

    // 1. Attempt live API profile call
    try {
      const meRes = await fetch(`${SNAPCHAT_API_BASE}/me`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (meRes.ok) {
        const meData = await meRes.json();
        snapUser = meData.me || {};
      }
    } catch (err) {
      console.warn("Notice: Live Snapchat /me call skipped/failed:", err.message);
    }

    // 2. Attempt live API organizations & ad accounts call
    try {
      const orgsRes = await fetch(`${SNAPCHAT_API_BASE}/me/organizations`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (orgsRes.ok) {
        const orgsData = await orgsRes.json();
        const organizations = orgsData.organizations || [];

        for (const item of organizations) {
          const org = item.organization || item;
          if (!organizationId && org.id) {
            organizationId = org.id;
            organizationName = org.name || "Snapchat Organization";
          }

          if (org.id) {
            try {
              const adAccountsRes = await fetch(`${SNAPCHAT_API_BASE}/organizations/${org.id}/adaccounts`, {
                headers: { Authorization: `Bearer ${accessToken}` },
              });
              if (adAccountsRes.ok) {
                const adAccountsData = await adAccountsRes.json();
                const adAccounts = adAccountsData.adaccounts || [];
                for (const adItem of adAccounts) {
                  const ad = adItem.adaccount || adItem;
                  accessibleAccounts.push({
                    id: ad.id,
                    name: ad.name || `Snapchat Account ${ad.id}`,
                    currency: ad.currency || "USD",
                    timezone: ad.timezone || "UTC",
                    status: ad.status || "ACTIVE",
                    type: ad.type || "SNAP_DIRECT",
                    organizationId: org.id,
                  });
                }
              }
            } catch (adErr) {
              console.warn(`Notice: Failed to fetch adaccounts for org ${org.id}:`, adErr.message);
            }
          }
        }
      }
    } catch (orgErr) {
      console.warn("Notice: Live Snapchat organizations call skipped/failed:", orgErr.message);
    }

    // 3. Fallback discovery if offline or S2S token
    if (accessibleAccounts.length === 0) {
      const fallbackId = (subParts.length >= 3 && subParts[2]) || organizationId || "snap_account_1";
      accessibleAccounts.push({
        id: fallbackId,
        name: `Snapchat Account (${organizationId ? organizationId.slice(0, 8) : "S2S"})`,
        currency: "USD",
        timezone: "UTC",
        status: "ACTIVE",
        type: "SNAP_DIRECT",
        organizationId: organizationId || null,
      });
    }

    const encryptedAccessToken = CryptoUtil.encrypt(accessToken);
    const selectedAccountIds = accessibleAccounts.map((a) => a.id);
    const tokenExpiry = jwtPayload?.exp
      ? new Date(jwtPayload.exp * 1000)
      : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);

    const accountDoc = await SnapchatAccount.findOneAndUpdate(
      { userId },
      {
        encryptedAccessToken,
        encryptedRefreshToken: null,
        tokenExpiry,
        scope: "snapchat-marketing-api",
        snapchatUserId: snapUser.id || (jwtPayload?.sub ? String(jwtPayload.sub).slice(0, 50) : null),
        connectedEmail: snapUser.email || null,
        connectedName: snapUser.display_name || snapUser.name || "Snapchat Business Account",
        organizationId,
        organizationName,
        accessibleAccounts,
        selectedAccountIds,
        status: "CONNECTED",
        lastSyncAt: new Date(),
        lastError: null,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // Upsert into ConnectedAccount
    for (const acc of accessibleAccounts) {
      await ConnectedAccount.findOneAndUpdate(
        { userId, platform: "snapchat", accountId: acc.id },
        {
          name: acc.name,
          platform: "snapchat",
          status: "Healthy",
          currency: acc.currency,
          lastSync: "Just now",
          iconBg: "bg-amber-400",
        },
        { upsert: true, new: true }
      );
    }

    return this.getStatus(userId);
  }
}

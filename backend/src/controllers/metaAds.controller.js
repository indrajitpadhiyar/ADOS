import { MetaAdsService } from "../services/metaAds.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { env } from "../config/env.js";

export const MetaAdsController = {
  /**
   * GET /api/v1/meta/connect & /api/v1/meta-ads/connect
   * Starts Meta authorization for the authenticated ADOS user
   */
  connect: asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const requestedRedirectUri = req.query.redirect_uri || req.query.redirectUri;
    const returnUrl = req.query.return_url || req.query.returnUrl;
    const { authUrl, state, redirectUri } = await MetaAdsService.generateAuthUrl(
      userId,
      requestedRedirectUri,
      returnUrl
    );

    const acceptsHtml = req.headers.accept?.includes("text/html");
    const wantsRedirect = req.query.redirect === "true" || acceptsHtml;

    if (wantsRedirect) {
      return res.redirect(authUrl);
    }

    return ApiResponse.success(res, "Meta Ads authorization URL generated successfully", {
      authUrl,
      state,
      redirectUri,
    });
  }),

  /**
   * GET /api/v1/meta/auth-url & /api/v1/meta-ads/auth-url
   */
  getAuthUrl: asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const requestedRedirectUri = req.query.redirect_uri || req.query.redirectUri;
    const returnUrl = req.query.return_url || req.query.returnUrl;
    const { authUrl, state, redirectUri } = await MetaAdsService.generateAuthUrl(
      userId,
      requestedRedirectUri,
      returnUrl
    );

    return ApiResponse.success(res, "Meta Ads authorization URL generated successfully", {
      authUrl,
      state,
      redirectUri,
    });
  }),

  /**
   * POST /api/v1/meta/connect-token & /api/v1/meta-ads/connect-token
   * Connects via Developer / System User Access Token directly
   */
  connectToken: asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { accessToken } = req.body;
    if (!accessToken) {
      throw ApiError.badRequest("Meta Access Token is required.");
    }
    const status = await MetaAdsService.connectWithToken(userId, accessToken);
    return ApiResponse.success(res, "Meta Ads connected successfully with access token", status);
  }),

  /**
   * GET /api/v1/meta/callback & /api/v1/meta-ads/callback
   * Public OAuth callback endpoint & fallback webhook handler
   */
  handleCallback: asyncHandler(async (req, res) => {
    // 1. Support Meta Webhook verification if accidentally routed to callback URL
    if (req.query["hub.mode"] === "subscribe") {
      const challenge = MetaAdsService.verifyWebhook(
        req.query["hub.mode"],
        req.query["hub.verify_token"],
        req.query["hub.challenge"]
      );
      return res.status(200).send(challenge);
    }

    // 2. Support Meta Webhook event POST if sent to callback URL
    if (req.method === "POST" && (req.body?.object || req.headers["x-hub-signature-256"])) {
      const sig = req.headers["x-hub-signature-256"];
      await MetaAdsService.handleWebhookEvent(req.body, sig);
      return res.status(200).send("EVENT_RECEIVED");
    }

    const code = req.query.code || req.body?.code;
    const state = req.query.state || req.body?.state;
    const error = req.query.error || req.body?.error;

    const isBrowserRedirect = req.method === "GET";
    const redirectBase = `${env.APP_URL}/ad-accounts`;

    if (error) {
      const errorMsg =
        req.query.error_description || req.query.error_reason || error || "Meta authorization was denied.";
      if (isBrowserRedirect) {
        return res.redirect(`${redirectBase}?meta_ads_error=${encodeURIComponent(errorMsg)}`);
      }
      throw ApiError.badRequest(errorMsg);
    }

    if (!code) {
      if (isBrowserRedirect) {
        return res.redirect(`${redirectBase}?meta_ads_error=Missing_authorization_code`);
      }
      throw ApiError.badRequest("Authorization code is required.");
    }

    try {
      const result = await MetaAdsService.handleOAuthCallback(code, state);
      const targetUrl = result?.returnUrl || `${redirectBase}?meta_ads_success=true`;

      if (isBrowserRedirect) {
        return res.redirect(targetUrl);
      }

      return ApiResponse.success(res, "Meta Ads account successfully connected!", result);
    } catch (err) {
      if (isBrowserRedirect) {
        return res.redirect(
          `${redirectBase}?meta_ads_error=${encodeURIComponent(err.message || "Authentication_failed")}`
        );
      }
      throw err;
    }
  }),

  /**
   * GET /api/v1/meta/webhook & /api/v1/meta-ads/webhook
   * Official Meta Webhook verification handshake endpoint
   */
  verifyWebhook: asyncHandler(async (req, res) => {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    const response = MetaAdsService.verifyWebhook(mode, token, challenge);
    return res.status(200).send(response);
  }),

  /**
   * POST /api/v1/meta/webhook & /api/v1/meta-ads/webhook
   * Official Meta Webhook event receiver
   */
  handleWebhook: asyncHandler(async (req, res) => {
    const signature = req.headers["x-hub-signature-256"];
    await MetaAdsService.handleWebhookEvent(req.body, signature);
    return res.status(200).send("EVENT_RECEIVED");
  }),

  /**
   * GET /api/v1/meta/status & /api/v1/meta-ads/status
   */
  getStatus: asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const status = await MetaAdsService.getStatus(userId);
    return ApiResponse.success(res, "Meta Ads integration status retrieved", status);
  }),

  /**
   * GET /api/v1/meta/accounts & /api/v1/meta-ads/accounts
   * Returns all accessible Meta ad accounts belonging to the authenticated ADOS user.
   */
  getAccounts: asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const accounts = await MetaAdsService.getAccounts(userId);
    return ApiResponse.success(res, "Accessible Meta Ad accounts retrieved", accounts);
  }),

  /**
   * POST /api/v1/meta/accounts/select & /api/v1/meta-ads/select-account
   * Accepts selected account IDs and saves their selection in MongoDB.
   */
  selectAccounts: asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { accountIds, accountId } = req.body;

    const targetIds = Array.isArray(accountIds)
      ? accountIds
      : accountId
      ? [accountId]
      : [];

    const accounts = await MetaAdsService.selectAccounts(userId, targetIds);
    return ApiResponse.success(res, "Meta Ad accounts selection updated successfully", accounts);
  }),

  /**
   * GET /api/v1/meta/analytics & /api/v1/meta-ads/campaigns
   * Returns campaign-level analytics for a selected account and date range.
   */
  getAnalytics: asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { accountId, dateRange = "last_30_days", limit = 50, since, until } = req.query;

    const analyticsData = await MetaAdsService.getAnalytics(userId, {
      accountId,
      dateRange,
      limit,
      since,
      until,
    });

    return ApiResponse.success(res, "Meta Ads analytics retrieved successfully", analyticsData);
  }),

  /**
   * GET /api/v1/meta/adsets & /api/v1/meta-ads/adsets
   */
  getAdSets: asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { accountId, campaignId, dateRange = "last_30_days", limit = 50, since, until } = req.query;

    const adSets = await MetaAdsService.getAdSets(userId, {
      accountId,
      campaignId,
      dateRange,
      limit,
      since,
      until,
    });

    return ApiResponse.success(res, "Meta Ad Sets retrieved successfully", adSets);
  }),

  /**
   * GET /api/v1/meta/ads & /api/v1/meta-ads/ads
   */
  getAds: asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { accountId, adsetId, campaignId, dateRange = "last_30_days", limit = 50, since, until } = req.query;

    const ads = await MetaAdsService.getAds(userId, {
      accountId,
      adsetId,
      campaignId,
      dateRange,
      limit,
      since,
      until,
    });

    return ApiResponse.success(res, "Meta Ads retrieved successfully", ads);
  }),

  /**
   * POST & DELETE /api/v1/meta/disconnect & /api/v1/meta-ads/disconnect
   * Disconnects the user's Meta integration and securely removes associated credentials.
   */
  disconnect: asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const result = await MetaAdsService.disconnect(userId);
    return ApiResponse.success(res, result.message, result);
  }),

  /**
   * POST /api/v1/meta/data-deletion & /api/v1/meta-ads/data-deletion
   * Official Meta User Data Deletion Request Callback.
   * Receives signed_request, verifies HMAC-SHA256 signature,
   * purges all associated Facebook credentials and tokens,
   * and returns Meta's required JSON: { url, confirmation_code }
   */
  handleDataDeletion: asyncHandler(async (req, res) => {
    const signedRequest = req.body?.signed_request || req.query?.signed_request;

    if (!signedRequest) {
      throw ApiError.badRequest("Missing signed_request parameter.");
    }

    const result = await MetaAdsService.handleDataDeletion(signedRequest);

    // Meta strictly requires direct top-level keys: { url, confirmation_code }
    return res.status(200).json({
      url: result.url,
      confirmation_code: result.confirmation_code,
    });
  }),

  /**
   * GET /api/v1/meta/data-deletion & /api/v1/meta/data-deletion/status
   * Status lookup endpoint for a deletion confirmation code
   */
  getDataDeletionStatus: asyncHandler(async (req, res) => {
    const code = req.query.id || req.query.code;
    if (!code) {
      throw ApiError.badRequest("Confirmation code (id) query parameter is required.");
    }

    const record = await MetaAdsService.getDataDeletionStatus(code);
    if (!record) {
      throw ApiError.notFound("No deletion request found for the provided confirmation code.");
    }

    return ApiResponse.success(res, "Data deletion request status retrieved", {
      confirmationCode: record.confirmationCode,
      status: record.status,
      requestedAt: record.requestedAt,
      completedAt: record.completedAt,
      details: record.details,
    });
  }),
};

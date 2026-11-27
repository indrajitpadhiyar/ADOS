import { SnapchatService } from "../services/snapchat.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { env } from "../config/env.js";

export const SnapchatController = {
  /**
   * GET /api/v1/snapchat/auth-url
   */
  getAuthUrl: asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { redirect_uri, returnUrl } = req.query;

    const { authUrl, state, redirectUri } = SnapchatService.generateAuthUrl(
      userId,
      redirect_uri,
      returnUrl
    );

    return ApiResponse.success(res, "Snapchat authorization URL generated successfully", {
      authUrl,
      state,
      redirectUri,
    });
  }),

  /**
   * GET /api/v1/snapchat/callback
   * Public callback endpoint invoked by Snapchat after user authorizes
   */
  handleCallback: asyncHandler(async (req, res) => {
    const code = req.query.code || req.body?.code;
    const state = req.query.state || req.body?.state;
    const error = req.query.error || req.body?.error;

    const redirectBase = `${env.APP_URL}/ad-accounts`;

    if (error) {
      const errorMsg = req.query.error_description || error || "Snapchat authorization was denied";
      return res.redirect(`${redirectBase}?snapchat_error=${encodeURIComponent(errorMsg)}`);
    }

    try {
      const result = await SnapchatService.handleCallback(code, state);
      const targetUrl = result.returnUrl || `${redirectBase}?snapchat_success=true`;
      return res.redirect(targetUrl);
    } catch (err) {
      console.error("[Snapchat OAuth Callback Error]:", err.message);
      return res.redirect(`${redirectBase}?snapchat_error=${encodeURIComponent(err.message)}`);
    }
  }),

  /**
   * GET /api/v1/snapchat/status
   */
  getStatus: asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const status = await SnapchatService.getStatus(userId);

    return ApiResponse.success(res, "Snapchat integration status retrieved successfully", status);
  }),

  /**
   * GET /api/v1/snapchat/accounts
   */
  getAccounts: asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const accounts = await SnapchatService.getAccounts(userId);

    return ApiResponse.success(res, "Accessible Snapchat ad accounts retrieved successfully", accounts);
  }),

  /**
   * POST /api/v1/snapchat/accounts/select & POST /api/v1/snapchat/select-account
   */
  selectAccounts: asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { accountIds, accountId } = req.body;
    const target = accountIds || accountId;

    if (!target) {
      return ApiResponse.badRequest(res, "accountIds array or accountId is required.");
    }

    const updated = await SnapchatService.selectAccounts(userId, target);
    return ApiResponse.success(res, "Selected Snapchat ad accounts saved successfully", updated);
  }),

  /**
   * POST /api/v1/snapchat/disconnect
   */
  disconnect: asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const result = await SnapchatService.disconnect(userId);

    return ApiResponse.success(res, "Snapchat integration disconnected successfully", result);
  }),

  /**
   * POST /api/v1/snapchat/connect-token
   * Direct connection using Developer / S2S / JWT API Token
   */
  connectToken: asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { accessToken, token } = req.body;
    const rawToken = accessToken || token;

    if (!rawToken) {
      return ApiResponse.badRequest(res, "Snapchat API Token is required.");
    }

    const status = await SnapchatService.connectWithToken(userId, rawToken);
    return ApiResponse.success(res, "Snapchat Ads connected successfully with API token", status);
  }),
};

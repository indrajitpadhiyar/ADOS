import { Router } from "express";
import { MetaAdsController } from "../controllers/metaAds.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

// Public OAuth callback from Meta (and fallback webhook handlers)
router.get("/callback", MetaAdsController.handleCallback);
router.post("/callback", MetaAdsController.handleCallback);

// Public Meta Webhook Verification and Event Handlers
router.get("/webhook", MetaAdsController.verifyWebhook);
router.post("/webhook", MetaAdsController.handleWebhook);

// Public Meta Data Deletion Request Callback (Meta App Compliance)
router.post("/data-deletion", MetaAdsController.handleDataDeletion);
router.get("/data-deletion/status", MetaAdsController.getDataDeletionStatus);
router.get("/data-deletion", MetaAdsController.getDataDeletionStatus);

// Protected routes (JWT authenticated)
router.use(authenticate);

// Start OAuth connection & retrieve auth URL
router.get("/connect", MetaAdsController.connect);
router.get("/auth-url", MetaAdsController.getAuthUrl);
router.post("/connect-token", MetaAdsController.connectToken);

// Connection status
router.get("/status", MetaAdsController.getStatus);

// Accounts discovery & multi-account selection
router.get("/accounts", MetaAdsController.getAccounts);
router.post("/accounts/select", MetaAdsController.selectAccounts);
router.post("/select-account", MetaAdsController.selectAccounts);

// Campaign, Ad Set & Ad level analytics
router.get("/analytics", MetaAdsController.getAnalytics);
router.get("/campaigns", MetaAdsController.getAnalytics);
router.get("/adsets", MetaAdsController.getAdSets);
router.get("/ads", MetaAdsController.getAds);

// Disconnect integration
router.post("/disconnect", MetaAdsController.disconnect);
router.delete("/disconnect", MetaAdsController.disconnect);

export default router;

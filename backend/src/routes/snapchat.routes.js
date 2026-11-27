import { Router } from "express";
import { SnapchatController } from "../controllers/snapchat.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

// Public OAuth callback from Snapchat
router.get("/callback", SnapchatController.handleCallback);
router.post("/callback", SnapchatController.handleCallback);

// Protected routes (JWT authenticated)
router.use(authenticate);

// Start OAuth connection & retrieve auth URL
router.get("/auth-url", SnapchatController.getAuthUrl);

// Direct API Token connection (Server-to-Server / JWT)
router.post("/connect-token", SnapchatController.connectToken);

// Connection status
router.get("/status", SnapchatController.getStatus);

// Accounts discovery & selection
router.get("/accounts", SnapchatController.getAccounts);
router.post("/accounts/select", SnapchatController.selectAccounts);
router.post("/select-account", SnapchatController.selectAccounts);

// Disconnect integration
router.post("/disconnect", SnapchatController.disconnect);
router.delete("/disconnect", SnapchatController.disconnect);

export default router;

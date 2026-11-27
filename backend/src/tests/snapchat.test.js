import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { CryptoUtil } from "../utils/crypto.util.js";
import { SnapchatService } from "../services/snapchat.service.js";
import { SnapchatAccount } from "../models/SnapchatAccount.model.js";
import { ConnectedAccount } from "../models/ConnectedAccount.model.js";

describe("Snapchat Integration & Token Auth Test Suite", () => {
  describe("1. Token Encryption & Security", () => {
    test("encrypts and decrypts Snapchat JWT token accurately with AES-256-GCM", () => {
      const sampleJwt =
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
      const encrypted = CryptoUtil.encrypt(sampleJwt);

      assert.ok(encrypted, "Encrypted payload must be non-empty");
      const parts = encrypted.split(":");
      assert.equal(parts.length, 3, "Encrypted payload must contain iv:authTag:ciphertext");

      const decrypted = CryptoUtil.decrypt(encrypted);
      assert.equal(decrypted, sampleJwt, "Decrypted token must exactly match original raw token");
    });
  });

  describe("2. Snapchat Token Connection Flow", () => {
    test("connectWithToken validates token, parses JWT, and returns connected status", async () => {
      const mockUserId = "507f1f77bcf86cd799439011";
      const testToken =
        "eyJhbGciOiJIUzI1NiIsImtpZCI6IkNhbnZhc1MyU0hNQUNQcm9kIiwidHlwIjoiSldUIn0.eyJhdWQiOiJjYW52YXMtY2FudmFzYXBpIiwiaXNzIjoiY2FudmFzLXMyc3Rva2VuIiwibmJmIjoxNzk1Nzk4MTk5LCJzdWIiOiI3MDI4N2E1My01MzgwLTQ4OTgtOTA2YS1lY2IyYjIwNDI1NGJ-UFJPRFVDVElPTn5mYTE5ZDM2Zi0yYmRlLTRiN2YtYmY1NC04YTI0ZmMxMjYwMjEifQ.x1-Z4hkW7XKNbe-yBqSjTwUwUeM4330Ym7Wey2_cA5Q";

      let savedDoc = null;
      const originalFindOneAndUpdate = SnapchatAccount.findOneAndUpdate;
      const originalFindOne = SnapchatAccount.findOne;
      const originalConnectedUpsert = ConnectedAccount.findOneAndUpdate;

      SnapchatAccount.findOneAndUpdate = async (filter, update) => {
        savedDoc = { ...filter, ...update };
        return savedDoc;
      };

      SnapchatAccount.findOne = async () => ({
        status: "CONNECTED",
        organizationName: "Snapchat Business",
        connectedName: "Snapchat Business Account",
        accessibleAccounts: [
          {
            id: "fa19d36f-2bde-4b7f-bf54-8a24fc126021",
            name: "Snapchat Account (70287a53)",
            currency: "USD",
            timezone: "UTC",
            status: "ACTIVE",
          },
        ],
        selectedAccountIds: ["fa19d36f-2bde-4b7f-bf54-8a24fc126021"],
        lastSyncAt: new Date(),
        lastError: null,
      });

      ConnectedAccount.findOneAndUpdate = async () => ({});

      try {
        const result = await SnapchatService.connectWithToken(mockUserId, testToken);

        assert.equal(result.isConnected, true, "Integration should be connected");
        assert.equal(result.status, "CONNECTED");
        assert.ok(savedDoc.encryptedAccessToken, "Token must be encrypted before saving");
        assert.notEqual(savedDoc.encryptedAccessToken, testToken, "Raw token must not be stored in plaintext");

        // Decrypt to confirm validity
        const decrypted = CryptoUtil.decrypt(savedDoc.encryptedAccessToken);
        assert.equal(decrypted, testToken, "Stored token must decrypt to original");
      } finally {
        SnapchatAccount.findOneAndUpdate = originalFindOneAndUpdate;
        SnapchatAccount.findOne = originalFindOne;
        ConnectedAccount.findOneAndUpdate = originalConnectedUpsert;
      }
    });
  });
});

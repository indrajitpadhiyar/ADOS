import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { OAuth2Client } from "google-auth-library";
import authRoutes from "../routes/auth.routes.js";
import { AuthController } from "../controllers/auth.controller.js";
import { AuthService } from "../services/auth.service.js";
import { User } from "../models/User.model.js";
import { Ad } from "../models/Ad.model.js";
import { ConnectedAccount } from "../models/ConnectedAccount.model.js";
import { Settings } from "../models/Settings.model.js";
import { TokenUtil } from "../utils/token.util.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { env } from "../config/env.js";

function createMockRes() {
  let resolveDone;
  const done = new Promise((resolve) => {
    resolveDone = resolve;
  });
  const res = {
    statusCode: 200,
    headers: {},
    cookies: {},
    body: null,
    done,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      resolveDone(payload);
      return this;
    },
    cookie(name, val, opts) {
      this.cookies[name] = { val, opts };
      return this;
    },
    setHeader(k, v) {
      this.headers[k] = v;
    },
  };
  return res;
}

describe("Google Authentication & /api/v1/auth/config Test Suite", () => {
  test("GET /api/v1/auth/config returns 200 with public googleClientId and never exposes client secret", async () => {
    const configLayer = authRoutes.stack.find(
      (layer) => layer.route?.path === "/config" && layer.route?.methods?.get
    );
    assert.ok(configLayer, "GET /config route must be registered on authRoutes");

    const handler = configLayer.route.stack[0].handle;
    const req = { method: "GET", url: "/config", query: {}, headers: {} };
    const res = createMockRes();

    await handler(req, res, (err) => {
      if (err) throw err;
    });

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.googleClientId, env.GOOGLE_CLIENT_ID);
    assert.equal(res.body.data.googleClientSecret, undefined);
    assert.ok(!JSON.stringify(res.body).includes("GOCSPX-"));
  });

  test("AuthController.google passes redirectUri from req.body, exchanges code once, registers new user, and issues valid JWT", async () => {
    const originalGetToken = OAuth2Client.prototype.getToken;
    const originalVerifyIdToken = OAuth2Client.prototype.verifyIdToken;
    const originalUserFindOne = User.findOne;
    const originalUserCreate = User.create;
    const originalUserUpdateOne = User.updateOne;
    const originalUserFindById = User.findById;
    const originalAdCount = Ad.countDocuments;
    const originalConnCount = ConnectedAccount.countDocuments;
    const originalSettingFindOne = Settings.findOne;

    let getTokenCallCount = 0;
    let capturedRedirectUri = null;

    OAuth2Client.prototype.getToken = async function (code) {
      getTokenCallCount += 1;
      capturedRedirectUri = this.redirectUri;
      assert.equal(code, "single_use_auth_code_123");
      return { tokens: { id_token: "fake_id_token_jwt" } };
    };

    OAuth2Client.prototype.verifyIdToken = async () => ({
      getPayload: () => ({
        email: "new.google.user@example.com",
        name: "New Google User",
        picture: "https://example.com/avatar.png",
        sub: "google_sub_001",
      }),
    });

    const createdUserDoc = {
      _id: "507f1f77bcf86cd799439055",
      name: "New Google User",
      email: "new.google.user@example.com",
      role: "user",
      toJSON() {
        return {
          _id: this._id,
          name: this.name,
          email: this.email,
          role: this.role,
        };
      },
    };

    User.findOne = async () => null;
    User.create = async () => createdUserDoc;
    User.updateOne = async () => ({ modifiedCount: 1 });
    Ad.countDocuments = async () => 1;
    ConnectedAccount.countDocuments = async () => 1;
    Settings.findOne = async () => ({ _id: "mock_setting" });

    try {
      const req = {
        body: {
          code: "single_use_auth_code_123",
          redirectUri: "https://ados.online/auth",
        },
        headers: {},
        ip: "127.0.0.1",
      };
      const res = createMockRes();

      AuthController.google(req, res, (err) => {
        if (err) throw err;
      });
      await res.done;

      assert.equal(res.statusCode, 200);
      assert.equal(getTokenCallCount, 1, "Authorization code must be exchanged only once");
      assert.equal(capturedRedirectUri, "https://ados.online/auth");
      assert.ok(res.body.data.accessToken);
      assert.ok(res.body.data.refreshToken);
      assert.equal(res.body.data.user.email, "new.google.user@example.com");

      // Verify generated JWT passes authenticate middleware for protected ADOS routes
      User.findById = () => ({
        select: async () => ({
          _id: createdUserDoc._id,
          email: createdUserDoc.email,
          role: "user",
          isActive: true,
          isLocked: () => false,
          changedPasswordAfter: () => false,
        }),
      });

      const protectedReq = {
        headers: { authorization: `Bearer ${res.body.data.accessToken}` },
        cookies: {},
      };
      const protectedRes = createMockRes();
      const nextCalled = await new Promise((resolve, reject) => {
        authenticate(protectedReq, protectedRes, (err) => {
          if (err) reject(err);
          else resolve(true);
        });
      });

      assert.equal(nextCalled, true);
      assert.equal(protectedReq.user._id, createdUserDoc._id);
    } finally {
      OAuth2Client.prototype.getToken = originalGetToken;
      OAuth2Client.prototype.verifyIdToken = originalVerifyIdToken;
      User.findOne = originalUserFindOne;
      User.create = originalUserCreate;
      User.updateOne = originalUserUpdateOne;
      User.findById = originalUserFindById;
      Ad.countDocuments = originalAdCount;
      ConnectedAccount.countDocuments = originalConnCount;
      Settings.findOne = originalSettingFindOne;
    }
  });

  test("AuthService.googleAuth verifies GSI ID token credential and logs in existing user", async () => {
    const originalVerifyIdToken = OAuth2Client.prototype.verifyIdToken;
    const originalUserFindOne = User.findOne;
    const originalUserUpdateOne = User.updateOne;
    const originalAdCount = Ad.countDocuments;
    const originalConnCount = ConnectedAccount.countDocuments;
    const originalSettingFindOne = Settings.findOne;

    let saveCalled = false;
    const existingUserDoc = {
      _id: "507f1f77bcf86cd799439066",
      name: "Existing User",
      email: "existing@example.com",
      role: "user",
      avatar: null,
      async save() {
        saveCalled = true;
      },
      toJSON() {
        return {
          _id: this._id,
          name: this.name,
          email: this.email,
          role: this.role,
        };
      },
    };

    OAuth2Client.prototype.verifyIdToken = async () => ({
      getPayload: () => ({
        email: "existing@example.com",
        name: "Existing User",
        picture: "https://example.com/p.png",
        sub: "google_sub_existing",
      }),
    });

    User.findOne = async () => existingUserDoc;
    User.updateOne = async () => ({ modifiedCount: 1 });
    Ad.countDocuments = async () => 1;
    ConnectedAccount.countDocuments = async () => 1;
    Settings.findOne = async () => ({ _id: "mock_setting" });

    try {
      const result = await AuthService.googleAuth({ credential: "valid_gsi_id_token" });
      assert.equal(saveCalled, true);
      assert.equal(result.user.email, "existing@example.com");
      const decoded = TokenUtil.verifyAccessToken(result.accessToken);
      assert.equal(decoded.id, existingUserDoc._id);
    } finally {
      OAuth2Client.prototype.verifyIdToken = originalVerifyIdToken;
      User.findOne = originalUserFindOne;
      User.updateOne = originalUserUpdateOne;
      Ad.countDocuments = originalAdCount;
      ConnectedAccount.countDocuments = originalConnCount;
      Settings.findOne = originalSettingFindOne;
    }
  });

  test("AuthService.googleAuth fails on single invalid_grant without retrying multiple URIs", async () => {
    const originalGetToken = OAuth2Client.prototype.getToken;
    let calls = 0;

    OAuth2Client.prototype.getToken = async () => {
      calls += 1;
      const err = new Error("invalid_grant");
      err.response = {
        status: 400,
        data: { error: "invalid_grant", error_description: "Bad Request" },
      };
      throw err;
    };

    try {
      await assert.rejects(
        async () => {
          await AuthService.googleAuth({
            code: "reused_or_expired_code",
            redirectUri: "https://ados.online/auth",
          });
        },
        /Bad Request|invalid_grant/
      );
      assert.equal(calls, 1, "Must not retry code exchange across multiple redirect URIs");
    } finally {
      OAuth2Client.prototype.getToken = originalGetToken;
    }
  });
});

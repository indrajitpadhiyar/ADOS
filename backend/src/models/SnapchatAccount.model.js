import mongoose from "mongoose";

const accessibleSnapchatAccountSchema = new mongoose.Schema(
  {
    id: {
      type: String, // Snapchat ad account ID
      required: true,
    },
    name: {
      type: String,
      default: "Snapchat Ad Account",
    },
    currency: {
      type: String,
      default: "USD",
    },
    timezone: {
      type: String,
      default: "UTC",
    },
    status: {
      type: String,
      default: "ACTIVE",
    },
    type: {
      type: String,
      default: "SNAP_DIRECT",
    },
    organizationId: {
      type: String,
      default: null,
    },
  },
  { _id: false }
);

const snapchatAccountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    encryptedAccessToken: {
      type: String,
      required: true,
      select: false, // Hidden from queries by default
    },
    encryptedRefreshToken: {
      type: String,
      default: null,
      select: false,
    },
    tokenExpiry: {
      type: Date,
      default: null,
    },
    scope: {
      type: String,
      default: "snapchat-marketing-api",
    },
    snapchatUserId: {
      type: String,
      default: null,
    },
    organizationId: {
      type: String,
      default: null,
    },
    organizationName: {
      type: String,
      default: null,
    },
    connectedEmail: {
      type: String,
      default: null,
    },
    connectedName: {
      type: String,
      default: null,
    },
    accessibleAccounts: {
      type: [accessibleSnapchatAccountSchema],
      default: [],
    },
    selectedAccountIds: {
      type: [String],
      default: [],
    },
    lastSyncAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ["CONNECTED", "DISCONNECTED", "EXPIRED", "ERROR"],
      default: "CONNECTED",
    },
    lastError: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

export const SnapchatAccount = mongoose.model(
  "SnapchatAccount",
  snapchatAccountSchema
);

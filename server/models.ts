import mongoose from "mongoose";
export const User =
  mongoose.models.User ||
  mongoose.model(
    "User",
    new mongoose.Schema(
      {
        name: { type: String, required: true },
        email: { type: String, unique: true, sparse: true },
        password: String,
        firebaseUid: { type: String, unique: true, sparse: true },
        phoneNumber: { type: String, unique: true, sparse: true },
        providers: { type: [String], default: [] },
        progress: mongoose.Schema.Types.Mixed,
        revision: { type: Number, default: 0 },
      },
      { timestamps: true },
    ),
  );
export const Session =
  mongoose.models.Session ||
  mongoose.model(
    "Session",
    new mongoose.Schema({
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        index: true,
      },
      tokenId: { type: String, unique: true, required: true },
      createdAt: { type: Date, default: Date.now },
      expiresAt: { type: Date, required: true, expires: 0 },
    }),
  );

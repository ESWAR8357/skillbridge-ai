import { app } from "./app";
import mongoose from "mongoose";
import express from "express";
if (process.env.MONGODB_URI) await mongoose.connect(process.env.MONGODB_URI);
if (process.env.NODE_ENV === "production") {
  app.use(express.static("dist"));
  app.get("/{*path}", (_req, res) =>
    res.sendFile("index.html", { root: "dist" }),
  );
}
app.listen(
  Number(process.env.PORT) || 3001,
  process.env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1",
  () => console.log("SkillBridge API http://127.0.0.1:3001"),
);

import { app } from "./app.js";
import express from "express";
if (process.env.NODE_ENV === "production") {
  app.use(express.static("dist"));
  app.get("/{*path}", (_req, res) =>
    res.sendFile("index.html", { root: "dist" }),
  );
}
app.listen(
  Number(process.env.PORT) || 3001,
  process.env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1",
  () =>
    console.log(
      "SkillBridge API listening on port " + (Number(process.env.PORT) || 3001),
    ),
);

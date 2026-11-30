import fs from "node:fs";
import { spawnSync } from "node:child_process";
import git from "isomorphic-git";
import http from "isomorphic-git/http/node";
const result = spawnSync("git", ["credential", "fill"], {
  input:
    "protocol=https\nhost=github.com\npath=ESWAR8357/skillbridge-ai.git\n\n",
  encoding: "utf8",
  windowsHide: true,
});
if (result.status !== 0) {
  console.error(
    "GitHub credential helper unavailable. Authentication required.",
  );
  process.exit(2);
}
const fields = Object.fromEntries(
  result.stdout
    .trim()
    .split("\n")
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i), l.slice(i + 1)];
    }),
);
if (!fields.password) {
  console.error("No GitHub credential available.");
  process.exit(2);
}
try {
  const r = await git.push({
    fs,
    http,
    dir: process.cwd(),
    url: "https://github.com/ESWAR8357/skillbridge-ai.git",
    ref: process.argv[2] || "main",
    onAuth: () => ({
      username: fields.username || "x-access-token",
      password: fields.password,
    }),
  });
  console.log(JSON.stringify({ ok: r.ok, refs: r.refs }));
} catch (e) {
  console.error(e.message.replaceAll(fields.password, "[redacted]"));
  process.exit(1);
}

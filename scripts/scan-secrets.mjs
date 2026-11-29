import fs from "node:fs";
import { execFileSync } from "node:child_process";
const patterns = [
  /sk-(?:proj-)?[A-Za-z0-9_-]{24,}/g,
  /gh[pousr]_[A-Za-z0-9]{30,}/g,
  /github_pat_[A-Za-z0-9_]{40,}/g,
  /art_v2_[A-Za-z0-9_]{20,}/g,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g,
  /mongodb(?:\+srv)?:\/\/[^\s:@]+:[^\s@]+@/g,
];
const commits = execFileSync("git", ["rev-list", "--all"], { encoding: "utf8" })
  .trim()
  .split("\n");
let findings = [];
for (const sha of commits) {
  const files = execFileSync("git", ["ls-tree", "-r", "--name-only", sha], {
    encoding: "utf8",
  })
    .trim()
    .split("\n");
  for (const file of files) {
    if (/\.(png|jpg|zip)$/.test(file)) continue;
    const data = execFileSync("git", ["show", `${sha}:${file}`], {
      maxBuffer: 10 * 1024 * 1024,
    }).toString();
    if (
      patterns.some((p) => {
        p.lastIndex = 0;
        return p.test(data);
      })
    )
      findings.push({ commit: sha.slice(0, 7), file });
  }
}
console.log(
  JSON.stringify({ scannedCommits: commits.length, findings }, null, 2),
);
if (findings.length) process.exit(1);

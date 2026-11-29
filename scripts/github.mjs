import { spawnSync } from "node:child_process";
const result = spawnSync("git", ["credential", "fill"], {
  input:
    "protocol=https\nhost=github.com\npath=ESWAR8357/skillbridge-ai.git\n\n",
  encoding: "utf8",
  windowsHide: true,
});
const fields = Object.fromEntries(
  result.stdout
    .trim()
    .split("\n")
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i), l.slice(i + 1)];
    }),
);
if (result.status !== 0 || !fields.password)
  throw new Error("GitHub authentication required");
export async function github(path, method = "GET", body) {
  const r = await fetch(
    "https://api.github.com/repos/ESWAR8357/skillbridge-ai" + path,
    {
      method,
      headers: {
        Authorization: `Bearer ${fields.password}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    },
  );
  if (!r.ok) throw new Error(`GitHub request failed (${r.status})`);
  return r.status === 204 ? null : r.json();
}
const action = process.argv[2];
if (action === "status") {
  const data = await github("/actions/runs?per_page=5");
  console.log(
    JSON.stringify(
      data.workflow_runs.map((r) => ({
        id: r.id,
        status: r.status,
        conclusion: r.conclusion,
        url: r.html_url,
        sha: r.head_sha,
      })),
      null,
      2,
    ),
  );
}
if (action === "release") {
  const release = await github("/releases", "POST", {
    tag_name: "v1.0.0",
    target_commitish: "main",
    name: "SkillBridge AI v1.0.0",
    body: "Initial runnable release. Download source, run npm ci and npm run dev, then choose Explore demo. Optional accounts and live AI require separately configured services. See README and docs/test-report.md for actual validation and limitations.",
    draft: false,
    prerelease: false,
  });
  console.log(JSON.stringify({ url: release.html_url, tag: release.tag_name }));
}
if (action === "dispatch") {
  await github("/actions/workflows/ci.yml/dispatches", "POST", { ref: "main" });
  console.log("Quality workflow dispatched");
}

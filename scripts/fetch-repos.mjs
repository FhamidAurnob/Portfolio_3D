// Runs before every build (npm "prebuild"). Saves a snapshot of the latest
// public GitHub repos to public/github-repos.json so the "Live from GitHub"
// section always has data, even when a visitor's network is rate-limited.
// It never fails the build: on any error the previous snapshot is kept.
import { writeFile, mkdir } from "node:fs/promises";

const USER = "FhamidAurnob";
const out = new URL("../public/github-repos.json", import.meta.url);

try {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-build" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com/users/${USER}/repos?sort=pushed&per_page=12`, {
    headers,
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  const repos = (await res.json())
    .filter((r) => !r.fork)
    .map(({ id, name, html_url, description, language, stargazers_count, pushed_at }) => ({
      id, name, html_url, description, language, stargazers_count, pushed_at,
    }));
  await mkdir(new URL("../public/", import.meta.url), { recursive: true });
  await writeFile(out, JSON.stringify(repos, null, 2));
  console.log(`github-repos.json: saved ${repos.length} repos`);
} catch (err) {
  console.warn(`github-repos.json: kept previous snapshot (${err.message})`);
}

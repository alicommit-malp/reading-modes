// Shared by the background script, popup and reader (ES module).
// Same names and labels as src/modes.ts.

export const ext = globalThis.browser ?? globalThis.chrome;

export const MODES = ["dyslexia", "autism", "adhd"];

export const MODE_LABELS = {
  dyslexia: "Dyslexia: wider spacing, legible font, cream background (reader)",
  autism: "Autism: muted colours, no motion",
  adhd: "ADHD: one paragraph in focus, highlighted key terms",
};

export const parseModes = (v) => (Array.isArray(v) ? MODES.filter((m) => v.includes(m)) : []);

// Synced storage, so the choice follows the browser profile like VS Code's settings sync.
export async function getModes() {
  const { modes } = await ext.storage.sync.get("modes");
  return parseModes(modes);
}

export const setModes = (modes) => ext.storage.sync.set({ modes: parseModes(modes) });

export function onModes(fn) {
  ext.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && changes.modes) fn(parseModes(changes.modes.newValue));
  });
}

// Which sites get the modes. One list whose meaning flips with `apply`:
// "all" = every site except the listed ones, "listed" = only the listed ones.
// content.js has its own copy of parseSites and appliesTo (it cannot import modules).
export const DEFAULT_SITES = { apply: "all", list: [] };

// "https://www.Example.com/a" or "www.example.com." -> "example.com"; "" when there is no host.
export function normalizeHost(input) {
  let host = String(input).trim().toLowerCase();
  if (host.includes("://")) {
    try {
      host = new URL(host).hostname;
    } catch {
      return "";
    }
  }
  return host.replace(/\.$/, "").replace(/^www\./, "");
}

export function parseSites(v) {
  const list = Array.isArray(v?.list) ? v.list.filter((s) => typeof s === "string").map(normalizeHost).filter(Boolean) : [];
  return { apply: v?.apply === "listed" ? "listed" : "all", list: [...new Set(list)] };
}

// An entry matches its own host and every subdomain: "example.com" covers "news.example.com".
export const isListed = (host, sites) => sites.list.some((s) => host === s || host.endsWith(`.${s}`));

export const appliesTo = (host, sites) => isListed(normalizeHost(host), sites) === (sites.apply === "listed");

// Flips the modes on one site: removes every entry that covers it, or adds it.
// Removing a covering entry ("example.com" for "news.example.com") flips its other subdomains too.
export function toggleSite(sites, host) {
  host = normalizeHost(host);
  const covering = sites.list.filter((s) => host === s || host.endsWith(`.${s}`));
  return { ...sites, list: covering.length ? sites.list.filter((s) => !covering.includes(s)) : [...sites.list, host] };
}

// The site of a tab, or "" for browser pages, the reader and tabs the extension may not see.
export const siteOf = (url) => (/^https?:\/\//.test(url ?? "") ? normalizeHost(url) : "");

// Synced storage holds at most 8 KB per item, so roughly 400 sites fit in the list.
// It also limits writes per minute and per hour, which is a different quota.
export function describeSaveError(e) {
  if (/WRITE_OPERATIONS/.test(e.message)) return "Too many changes in a short time. Wait a minute and try again.";
  if (/quota/i.test(e.message)) return "The site list is full (about 400 sites fit). Remove some sites first.";
  return `Cannot save: ${e.message}`;
}

export async function getSites() {
  const { sites } = await ext.storage.sync.get("sites");
  return parseSites(sites);
}

export const setSites = (sites) => ext.storage.sync.set({ sites: parseSites(sites) });

// The On/Off switch: off means no modes on any page; the ticked modes are kept for when it is on again.
export async function getEnabled() {
  const { enabled } = await ext.storage.sync.get("enabled");
  return enabled !== false;
}

export const setEnabled = (enabled) => ext.storage.sync.set({ enabled: !!enabled });

export const wrapperClass = (modes) => ["rm", ...modes.map((m) => `m-${m}`)].join(" ");

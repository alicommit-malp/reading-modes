import { ext, getEnabled, setEnabled, getSites, setSites, toggleSite, siteOf, describeSaveError } from "./modes.js";
import { isReader, openReader } from "./read.js";

function showError(tab, title, e) {
  console.error(`Reading Modes: ${title}`, e);
  ext.action.setBadgeBackgroundColor({ color: "#c0392b" });
  ext.action.setBadgeText({ text: "!", tabId: tab.id });
  ext.action.setTitle({ title: `Reading Modes: ${title}: ${e.message}`, tabId: tab.id });
}

function read(tab, options) {
  if (isReader(tab)) return; // Alt+Shift+R on the reader itself: nothing to do.
  openReader(tab, options).catch((e) => showError(tab, "cannot open the reader", e));
}

async function flipSite(tab) {
  const host = siteOf(tab.url);
  // Browser pages and the reader have no site; without access to the tab its address is unknown.
  if (!host) return showError(tab, "cannot turn the modes on or off here", new Error("this page has no site address"));
  try {
    await setSites(toggleSite(await getSites(), host));
  } catch (e) {
    showError(tab, "cannot change the site list", new Error(describeSaveError(e)));
  }
}

// Web pages only: not the reader tab, which is an extension page.
const PAGES = ["<all_urls>"];

// Firefox for Android has no context menus or commands; the popup still works there.
ext.runtime.onInstalled.addListener(async () => {
  if (!ext.contextMenus) return;
  await ext.contextMenus.removeAll();
  ext.contextMenus.create({ id: "rm-selection", title: "Read selection with Reading Modes", contexts: ["selection"], documentUrlPatterns: PAGES });
  ext.contextMenus.create({ id: "rm-page", title: "Read page with Reading Modes", contexts: ["page"], documentUrlPatterns: PAGES });
});

ext.contextMenus?.onClicked.addListener((info, tab) => {
  read(tab, { frameId: info.frameId, preferSelection: info.menuItemId === "rm-selection" });
});

ext.commands?.onCommand.addListener(async (command, tab) => {
  tab = tab ?? (await ext.tabs.query({ active: true, currentWindow: true }))[0];
  if (command === "toggle") {
    try {
      await setEnabled(!(await getEnabled()));
    } catch (e) {
      showError(tab, "cannot turn Reading Modes on or off", new Error(describeSaveError(e)));
    }
  }
  if (command === "read") read(tab);
  if (command === "toggle-site") await flipSite(tab);
});

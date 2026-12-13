import { ext, MODES, MODE_LABELS, getModes, setModes, getEnabled, setEnabled, getSites, setSites, parseSites, appliesTo, toggleSite, siteOf, describeSaveError } from "./modes.js";
import { isReader, openReader } from "./read.js";

const errorBox = document.getElementById("error");
const box = document.getElementById("modes");
const on = await getModes();

for (const m of MODES) {
  const [name, desc] = MODE_LABELS[m].split(": ");
  const label = document.createElement("label");
  const input = Object.assign(document.createElement("input"), { type: "checkbox", value: m, checked: on.includes(m) });
  const text = document.createElement("div");
  text.append(Object.assign(document.createElement("b"), { textContent: name }), Object.assign(document.createElement("span"), { textContent: desc }));
  label.append(input, text);
  box.append(label);
}

box.addEventListener("change", () => {
  setModes([...box.querySelectorAll("input:checked")].map((i) => i.value));
});

const [tab] = await ext.tabs.query({ active: true, currentWindow: true });
const readButton = document.getElementById("read");
if (isReader(tab)) {
  readButton.disabled = true;
  readButton.textContent = "This tab is the reader";
}
readButton.onclick = async () => {
  try {
    await openReader(tab, { preferSelection: false });
    window.close();
  } catch (e) {
    errorBox.textContent = `Cannot open the reader: ${e.message}`;
  }
};

// On/Off switch and the current site, as in Dark Reader: one list whose meaning
// "Only on listed sites" flips, and a button that flips the current site.
const enabledBox = document.getElementById("enabled");
const siteButton = document.getElementById("site");
const offNote = document.getElementById("off-note");
const onlyListed = document.getElementById("only-listed");
const listMeaning = document.getElementById("list-meaning");
const listBox = document.getElementById("list");
const listStatus = document.getElementById("list-status");
const here = siteOf(tab.url);
let enabled = await getEnabled();
let sites = await getSites();
let listEdited = false; // An unsaved edit in the list box is not overwritten by a change from elsewhere.

function render() {
  enabledBox.checked = enabled;
  offNote.textContent = enabled ? "" : "Reading Modes is off on every site.";
  const on = !!here && appliesTo(here, sites);
  // While the list box has unsaved text, "Save list" would undo a flip made with this button.
  siteButton.disabled = !here || listEdited;
  siteButton.classList.toggle("off", !on);
  document.getElementById("site-host").textContent = here || "This page";
  document.getElementById("site-state").textContent = !here ? "This page has no site address"
    : listEdited ? "Save the site list first."
    : on ? "On for this site. Click to turn off."
    : "Off for this site. Click to turn on.";
  onlyListed.checked = sites.apply === "listed";
  listMeaning.textContent = sites.apply === "listed"
    ? (sites.list.length ? "The modes run only on the sites below." : "No sites yet: the modes are off everywhere.")
    : "Off: the modes run everywhere except on the sites below.";
  if (!listEdited) listBox.value = sites.list.join("\n");
}

async function save(next) {
  errorBox.textContent = "";
  try {
    await setSites(next);
  } catch (e) {
    errorBox.textContent = describeSaveError(e);
    render();
    return false;
  }
  sites = parseSites(next);
  render();
  return true;
}

enabledBox.addEventListener("change", async () => {
  errorBox.textContent = "";
  try {
    await setEnabled(enabledBox.checked);
    enabled = enabledBox.checked;
  } catch (e) {
    errorBox.textContent = describeSaveError(e);
  }
  render();
});
siteButton.onclick = () => save(toggleSite(sites, here));
onlyListed.addEventListener("change", () => save({ ...sites, apply: onlyListed.checked ? "listed" : "all" }));
listBox.addEventListener("input", () => {
  listEdited = true;
  listStatus.textContent = "";
  render();
});
document.getElementById("save-list").onclick = async () => {
  if (!(await save({ ...sites, list: listBox.value.split(/[\s,]+/) }))) return; // The unsaved text stays.
  listEdited = false;
  render();
  listStatus.textContent = `Saved: ${sites.list.length} site${sites.list.length === 1 ? "" : "s"}.`;
};

const show = (list) => {
  document.getElementById("main-view").hidden = list;
  document.getElementById("list-view").hidden = !list;
};
document.getElementById("open-list").onclick = () => show(true);
// Back drops unsaved text in the list box.
document.getElementById("close-list").onclick = () => {
  listEdited = false;
  listStatus.textContent = "";
  render();
  show(false);
};

// Changes from the shortcuts, another window or a synced device.
ext.storage.onChanged.addListener((changes, area) => {
  if (area !== "sync") return;
  if (changes.enabled) enabled = changes.enabled.newValue !== false;
  if (changes.sites) {
    sites = parseSites(changes.sites.newValue);
    if (listEdited) listStatus.textContent = "The list was changed elsewhere. Saving replaces it with the text above.";
  }
  if (changes.enabled || changes.sites) render();
});
render();

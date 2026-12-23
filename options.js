const DEFAULTS = { visible: true, mode: "docked", width: 256, rail: false, badge: true, photos: true, hiddenFolders: {}, collapsed: {}, accounts: {} };
const PALETTE = ["#1a73e8", "#d93025", "#188038", "#e37400", "#9334e6", "#007b83", "#c5221f", "#b06000"];
// Same keys as FOLDERS in content.js. Inbox always shows.
const FOLDERS = { starred: "Starred", imp: "Important", sent: "Sent", drafts: "Drafts", all: "All Mail", spam: "Spam", trash: "Trash" };
let settings = structuredClone(DEFAULTS);
let detected = [];
let photos = {}; // email -> profile picture address, found by content.js

const $ = (id) => document.getElementById(id);

function defaultColor(email) {
  let h = 0;
  for (const c of email) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

// Chrome allows about 120 saves a minute and drops the rest, which typing or
// dragging a slider can exceed. Save the first change at once, then at most
// every SAVE_MS, always ending with the latest settings.
const SAVE_MS = 600;
const RETRY_MS = 5000;
let unsaved = false;
let saveTimer = null;

function save() {
  unsaved = true;
  if (!saveTimer) writeSettings();
}

function writeSettings() {
  clearTimeout(saveTimer);
  saveTimer = null;
  if (!unsaved) return;
  unsaved = false;
  saveTimer = setTimeout(writeSettings, SAVE_MS);
  chrome.storage.sync.set({ gasSettings: settings }, () => {
    if (chrome.runtime.lastError) {
      unsaved = true;
      clearTimeout(saveTimer);
      saveTimer = setTimeout(writeSettings, RETRY_MS);
      return;
    }
    $("saved").style.opacity = 1;
    clearTimeout(save.t);
    save.t = setTimeout(() => ($("saved").style.opacity = 0), 1200);
  });
}

// Don't leave a change waiting when switching to another tab or closing this one.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) writeSettings();
});

const acct = (email) => (settings.accounts[email] = settings.accounts[email] || {});
const ordered = () => [...detected].sort((a, b) => (acct(a.email).order ?? a.index) - (acct(b.email).order ?? b.index));

function move(email, dir) {
  const list = ordered();
  const i = list.findIndex((a) => a.email === email);
  const j = i + dir;
  if (j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  list.forEach((a, k) => (acct(a.email).order = k));
  save();
  renderAccounts();
}

function renderAccounts() {
  const box = $("accounts");
  if (!detected.length) return;
  box.textContent = "";
  box.className = "";
  const list = ordered();
  for (const [i, a] of list.entries()) {
    const s = acct(a.email);
    const card = document.createElement("div");
    card.className = "acct";
    card.innerHTML = `
      <div class="acct-top">
        <span class="avatar"></span>
        <span class="email"></span>
        <button class="icon-btn" data-a="up" title="Move up">↑</button>
        <button class="icon-btn" data-a="down" title="Move down">↓</button>
        <label class="switch" title="Show in sidebar"><input type="checkbox" data-a="shown"><span></span></label>
      </div>
      <div class="fields">
        <span>Display name</span><input type="text" data-a="name">
        <span data-a="colorLabel">Color</span><input type="color" data-a="color">
        <span>Extra labels</span><input type="text" data-a="labels" placeholder="Comma separated, e.g. Clients, Receipts">
      </div>`;
    const q = (k) => card.querySelector(`[data-a="${k}"]`);
    const av = card.querySelector(".avatar");
    const paint = () => {
      av.style.background = s.color || defaultColor(a.email);
      av.textContent = (s.name || a.email).charAt(0);
      if (photo) av.append(photo);
      // The color is only visible behind a letter, so don't offer it for a picture.
      q("color").hidden = q("colorLabel").hidden = !!photo;
    };
    let photo = null;
    if (settings.photos !== false && photos[a.email]) {
      photo = document.createElement("img");
      photo.alt = "";
      photo.referrerPolicy = "no-referrer";
      photo.onerror = () => { photo = null; paint(); };
      photo.src = photos[a.email];
    }
    card.querySelector(".email").textContent = a.email;
    q("name").value = s.name || "";
    q("name").placeholder = a.email;
    q("color").value = s.color || defaultColor(a.email);
    q("labels").value = (s.labels || []).join(", ");
    q("shown").checked = !s.hidden;
    paint();

    q("up").disabled = i === 0;
    q("down").disabled = i === list.length - 1;
    q("up").onclick = () => move(a.email, -1);
    q("down").onclick = () => move(a.email, 1);
    q("name").oninput = (e) => { s.name = e.target.value.trim(); paint(); save(); };
    q("color").oninput = (e) => { s.color = e.target.value; paint(); save(); };
    q("labels").onchange = (e) => {
      s.labels = e.target.value.split(",").map((x) => x.trim()).filter(Boolean);
      save();
    };
    q("shown").onchange = (e) => { s.hidden = !e.target.checked; save(); };
    box.append(card);
  }
}

Promise.all([chrome.storage.sync.get("gasSettings"), chrome.storage.local.get(["gasCache", "gasDetected", "gasPhotos"])]).then(
  ([sync, local]) => {
    settings = Object.assign(structuredClone(DEFAULTS), sync.gasSettings || {});
    if (settings.width < 200) settings.width = 200;
    document.querySelectorAll('input[name="mode"]').forEach((el) => {
      el.checked = el.value === settings.mode;
      el.onchange = () => { settings.mode = el.value; save(); };
    });
    $("width").value = settings.width;
    $("widthVal").textContent = settings.width + " px";
    $("width").oninput = (e) => {
      settings.width = +e.target.value;
      $("widthVal").textContent = settings.width + " px";
      save();
    };
    $("badge").checked = settings.badge !== false;
    $("badge").onchange = (e) => { settings.badge = e.target.checked; save(); };
    $("photos").checked = settings.photos !== false;
    $("photos").onchange = (e) => { settings.photos = e.target.checked; save(); renderAccounts(); };
    for (const [key, name] of Object.entries(FOLDERS)) {
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = !settings.hiddenFolders[key];
      box.onchange = () => {
        if (box.checked) delete settings.hiddenFolders[key];
        else settings.hiddenFolders[key] = true;
        save();
      };
      const label = document.createElement("label");
      label.append(box, name);
      $("folders").append(label);
    }
    photos = local.gasPhotos || {};
    $("reset").onclick = () => {
      if (!confirm("Reset all Inbox Rail settings? This clears your display names, colors, extra labels, account order and hidden accounts.")) return;
      settings = structuredClone(DEFAULTS);
      unsaved = false; // drop any change still waiting to be saved
      clearTimeout(saveTimer);
      chrome.storage.sync.set({ gasSettings: settings }, () => location.reload());
    };
    detected = local.gasCache || local.gasDetected || [];
    renderAccounts();
  }
);

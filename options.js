const DEFAULTS = { visible: true, mode: "docked", width: 256, rail: false, badge: true, photos: true, hiddenFolders: {}, collapsed: {}, accounts: {} };
const PALETTE = ["#1a73e8", "#d93025", "#188038", "#e37400", "#9334e6", "#007b83", "#c5221f", "#b06000"];
// Same keys as FOLDERS in content.js. Inbox always shows.
const FOLDERS = { starred: "Starred", imp: "Important", sent: "Sent", drafts: "Drafts", all: "All Mail", spam: "Spam", trash: "Trash" };
let settings = structuredClone(DEFAULTS);
let detected = [];
let photos = {}; // email -> profile picture address, found by content.js
let labels = {}; // email -> [{ name, color }], found by content.js
let labelEditors = [];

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

const make = (tag, props = {}, ...children) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...children);
  return e;
};

// Same rules as in content.js: "Work/Invoices" is Invoices under Work, and
// older settings may hold a typed form such as "work-invoices".
const labelParts = (name) => name.split(/(?<!\s)\/(?!\s)/);
const simple = (s) => s.toLowerCase().replace(/[/\s]/g, "-");

// Picks an account's extra labels: the chosen ones, and a searchable list of the
// account's own labels. Any other label can be typed in.
function labelEditor(box, email, s) {
  const chosen = make("div", { className: "chips" });
  const search = make("input", { type: "text", placeholder: "Find a label, or type one to add" });
  const list = make("div", { className: "label-list" });
  box.append(chosen, make("details", {}, make("summary", { textContent: "Choose labels" }), search, list));

  const known = () => labels[email] || [];
  const find = (l) => known().find((k) => k.name === l) || known().find((k) => simple(k.name) === simple(l)) || { name: l, color: null };
  const dot = (color) => {
    const d = make("span", { className: "dot" });
    if (color) d.style.background = color;
    return d;
  };
  const set = (names) => {
    s.labels = names;
    save();
    draw();
  };

  function draw() {
    s.labels = [...new Set((s.labels || []).map((l) => find(l).name))];
    chosen.replaceChildren(
      ...s.labels.map((l) => {
        const remove = make("button", { textContent: "×", title: "Remove " + l, onclick: () => set(s.labels.filter((x) => x !== l)) });
        return make("span", { className: "chip" }, dot(find(l).color), make("span", { textContent: labelParts(l).join(" › ") }), remove);
      })
    );

    const text = search.value.trim();
    const key = (l) => labelParts(l.name).join("\u0001").toLowerCase();
    const names = new Set(known().map((l) => l.name));
    const rows = known()
      .filter((l) => l.name.toLowerCase().includes(text.toLowerCase()))
      .sort((a, b) => (key(a) < key(b) ? -1 : 1))
      .map((l) => {
        const parts = labelParts(l.name);
        const nested = !text && parts.length > 1 && names.has(parts.slice(0, -1).join("/"));
        const tick = make("input", { type: "checkbox", checked: s.labels.includes(l.name) });
        tick.onchange = () => set(tick.checked ? [...s.labels, l.name] : s.labels.filter((x) => x !== l.name));
        const row = make("label", { title: l.name }, tick, dot(l.color), nested ? parts[parts.length - 1] : parts.join(" › "));
        if (nested) row.style.paddingLeft = (parts.length - 1) * 20 + "px";
        return row;
      });
    if (text && !known().some((l) => simple(l.name) === simple(text)) && !s.labels.includes(text)) {
      rows.push(make("button", { textContent: `Add “${text}”`, onclick: add }));
    }
    if (!rows.length) rows.push(make("span", { className: "muted", textContent: "Your labels appear here while Gmail is open. You can also type one." }));
    const top = list.scrollTop;
    list.replaceChildren(...rows);
    list.scrollTop = top;
  }

  function add() {
    const text = search.value.trim();
    if (!text) return;
    search.value = "";
    set([...s.labels, text]);
  }
  search.oninput = draw;
  search.onkeydown = (e) => {
    if (e.key === "Enter") add();
  };
  draw();
  return draw;
}

function renderAccounts() {
  const box = $("accounts");
  if (!detected.length) return;
  box.textContent = "";
  box.className = "";
  labelEditors = [];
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
        <span style="align-self: start">Extra labels</span><div data-a="labels"></div>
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
    labelEditors.push(labelEditor(q("labels"), a.email, s));
    q("shown").checked = !s.hidden;
    paint();

    q("up").disabled = i === 0;
    q("down").disabled = i === list.length - 1;
    q("up").onclick = () => move(a.email, -1);
    q("down").onclick = () => move(a.email, 1);
    q("name").oninput = (e) => { s.name = e.target.value.trim(); paint(); save(); };
    q("color").oninput = (e) => { s.color = e.target.value; paint(); save(); };
    q("shown").onchange = (e) => { s.hidden = !e.target.checked; save(); };
    box.append(card);
  }
}

Promise.all([chrome.storage.sync.get("gasSettings"), chrome.storage.local.get(["gasCache", "gasDetected", "gasPhotos", "gasLabels", "gasLabelsWanted"])]).then(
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
    labels = local.gasLabels || {};
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local" || !changes.gasLabels) return;
      labels = changes.gasLabels.newValue || {};
      labelEditors.forEach((draw) => draw());
    });
    // Ask an open Gmail tab for a fresh list of labels, at most every 10 minutes.
    if (Date.now() - (local.gasLabelsWanted || 0) > 10 * 60 * 1000) chrome.storage.local.set({ gasLabelsWanted: Date.now() });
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

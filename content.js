(() => {
  if (window.top !== window || window.__gasLoaded) return;
  window.__gasLoaded = true;

  const POLL_MS = 60 * 1000;
  const RAIL_WIDTH = 72;

  const FOLDERS = [
    { key: "inbox", name: "Inbox", hash: "inbox", icon: "inbox" },
    { key: "starred", name: "Starred", hash: "starred", icon: "star" },
    { key: "imp", name: "Important", hash: "imp", icon: "important" },
    { key: "sent", name: "Sent", hash: "sent", icon: "send" },
    { key: "drafts", name: "Drafts", hash: "drafts", icon: "draft" },
    { key: "all", name: "All Mail", hash: "all", icon: "mail" },
    { key: "spam", name: "Spam", hash: "spam", icon: "spam" },
    { key: "trash", name: "Trash", hash: "trash", icon: "trash" },
  ];

  const ICON_PATHS = {
    inbox: "M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5v-3h3.56c.69 1.19 1.97 2 3.45 2s2.75-.81 3.45-2H19v3zm0-5h-4.99c0 1.1-.9 2-2 2s-2-.9-2-2H5V5h14v9z",
    star: "M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z",
    important: "M15 19H3l4.5-7L3 5h12c.65 0 1.26.31 1.63.84L21 12l-4.37 6.16c-.37.52-.98.84-1.63.84zm-8.5-2H15l3.5-5L15 7H6.5l3.5 5-3.5 5z",
    send: "M4.01 6.03l7.51 3.22-7.52-1 .01-2.22m7.5 8.72L4 17.97v-2.22l7.51-1M2.01 3L2 10l15 2-15 2 .01 7L23 12 2.01 3z",
    draft: "M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zM6 20V4h7v5h5v11H6z",
    mail: "M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V8l8 5 8-5v10zm-8-7L4 6h16l-8 5z",
    spam: "M15.73 3H8.27L3 8.27v7.46L8.27 21h7.46L21 15.73V8.27L15.73 3zM19 14.9L14.9 19H9.1L5 14.9V9.1L9.1 5h5.8L19 9.1v5.8zM11 7h2v6h-2zm0 8h2v2h-2z",
    trash: "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM8 9h8v10H8V9zm7.5-5l-1-1h-5l-1 1H5v2h14V4h-3.5z",
    label: "M17.63 5.84C17.27 5.33 16.67 5 16 5L5 5.01C3.9 5.01 3 5.9 3 7v10c0 1.1.9 1.99 2 1.99L16 19c.67 0 1.27-.33 1.63-.84L22 12l-4.37-6.16zM16 17H5V7h11l3.55 5L16 17z",
    refresh: "M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z",
    visibility: "M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z",
    settings: "M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z",
    chevron: "M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z",
    add: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
    menu: "M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z",
  };

  const DEFAULT_SETTINGS = {
    visible: true,
    mode: "docked", // "docked" gives Gmail the remaining width; "overlay" floats on top
    width: 256,
    rail: false, // collapsed to avatars only
    badge: true, // total unread on the toolbar icon
    photos: true, // profile pictures instead of letters, where known
    hiddenFolders: {}, // folder key -> true (Inbox always shows)
    collapsed: {}, // email -> bool
    accounts: {}, // email -> { name, color, hidden, order, labels: [] }
  };

  let settings = structuredClone(DEFAULT_SETTINGS);
  let accounts = []; // [{ index, email, unread, labels: {} }]
  let photos = {}; // email -> profile picture address
  let labels = {}; // email -> [{ name, color }], the account's own labels
  let host, root, list;
  let manageMode = false;
  let dragEmail = null;
  let lastSignature = "";
  let spinning = false;

  const effWidth = () => (settings.rail ? RAIL_WIDTH : settings.width);

  // ---------- storage ----------
  function mergeSettings(raw) {
    const s = Object.assign(structuredClone(DEFAULT_SETTINGS), raw || {});
    if (s.width < 200) s.width = 200;
    return s;
  }
  const saveSettings = () => chrome.storage.sync.set({ gasSettings: settings });

  async function loadState() {
    const [sync, local] = await Promise.all([
      chrome.storage.sync.get("gasSettings"),
      chrome.storage.local.get(["gasCache", "gasPhotos", "gasLabels"]),
    ]);
    settings = mergeSettings(sync.gasSettings);
    accounts = Array.isArray(local.gasCache) ? local.gasCache : [];
    photos = local.gasPhotos || {};
    labels = local.gasLabels || {};
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && changes.gasSettings) {
      settings = mergeSettings(changes.gasSettings.newValue);
      applyLayout();
      render();
    }
    if (area === "local" && changes.gasCache) {
      accounts = changes.gasCache.newValue || [];
      render();
    }
    if (area === "local" && changes.gasPhotos) {
      photos = changes.gasPhotos.newValue || {};
      render();
    }
    if (area === "local" && changes.gasLabels) {
      labels = changes.gasLabels.newValue || {};
      render();
    }
    if (area === "local" && changes.gasLabelsWanted) {
      detectLabels();
      readAccountPages({ background: true });
    }
  });

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === "gas-toggle") toggle();
    if (msg && msg.type === "gas-poll") poll({ force: false, maxAge: 50 * 1000, background: true });
  });

  function poll(opts) {
    if (document.hidden && !(opts && (opts.force || opts.background))) return Promise.resolve();
    return GAS_FEED.refresh(opts).catch(() => {});
  }

  async function manualRefresh() {
    if (spinning) return;
    spinning = true;
    root.querySelector(".refresh-btn")?.classList.add("spin");
    await poll({ force: true });
    setTimeout(() => {
      spinning = false;
      root.querySelector(".refresh-btn")?.classList.remove("spin");
    }, 400);
  }

  // ---------- helpers ----------
  const accountSettings = (email) => settings.accounts[email] || {};

  function setAccountSetting(email, key, value) {
    settings.accounts[email] = Object.assign({}, settings.accounts[email], { [key]: value });
    saveSettings();
  }

  function currentLocation() {
    const m = location.pathname.match(/\/mail\/u\/(\d+)/);
    const index = m ? parseInt(m[1], 10) : 0;
    const hash = decodeURIComponent((location.hash || "#inbox").slice(1).split("/").slice(0, 2).join("/"));
    const full = decodeURIComponent((location.hash || "#inbox").slice(1).replace(/\+/g, " "));
    return { index, hash, full, base: hash.split("/")[0] };
  }

  function isActive(account, hash) {
    const cur = currentLocation();
    return cur.index === account.index && cur.base === hash;
  }

  // Also while reading a message or a further page in that label, but not in a sublabel.
  function isLabelActive(account, name) {
    const cur = currentLocation();
    if (cur.index !== account.index || !cur.full.startsWith("label/" + name)) return false;
    return /^(\/(p\d+|[A-Za-z0-9]{16,}))*$/.test(cur.full.slice(6 + name.length).split("?")[0]);
  }

  function go(account, hash) {
    if (currentLocation().index === account.index) {
      location.hash = hash;
      return;
    }
    const url = `https://mail.google.com/mail/u/${account.index}/#${hash}`;
    // Leave the page only once: a second attempt while a slow account is still
    // opening can make Gmail show its "Leave site?" warning. So go directly only
    // if the background worker didn't get the message.
    const direct = () => window.location.assign(url);
    GAS_LEAVE.switching(); // see leave.js
    try {
      chrome.runtime.sendMessage({ type: "gas-go", url }, () => {
        if (chrome.runtime.lastError) direct();
      });
    } catch (e) {
      direct();
    }
  }

  const PALETTE = ["#1a73e8", "#d93025", "#188038", "#e37400", "#9334e6", "#007b83", "#c5221f", "#b06000"];
  function defaultColor(email) {
    let h = 0;
    for (const c of email) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return PALETTE[h % PALETTE.length];
  }

  const sortedAll = () =>
    [...accounts].sort((a, b) => (accountSettings(a.email).order ?? a.index) - (accountSettings(b.email).order ?? b.index));
  const orderedAccounts = () => sortedAll().filter((a) => !accountSettings(a.email).hidden);
  const fmt = (n) => (n > 9999 ? "9999+" : String(n));

  function reorder(fromEmail, toEmail, after) {
    if (!fromEmail || fromEmail === toEmail) return;
    const emails = sortedAll().map((a) => a.email);
    emails.splice(emails.indexOf(fromEmail), 1);
    let i = emails.indexOf(toEmail);
    if (i < 0) return;
    if (after) i += 1;
    emails.splice(i, 0, fromEmail);
    emails.forEach((email, k) => {
      settings.accounts[email] = Object.assign({}, settings.accounts[email], { order: k });
    });
    saveSettings();
    render(true);
  }

  function addAccount() {
    const back = encodeURIComponent("https://mail.google.com/mail/");
    window.open(`https://accounts.google.com/AddSession?continue=${back}`, "_blank");
  }

  // ---------- dark mode (follows Gmail's theme) ----------
  function luminance(rgb) {
    const m = rgb && rgb.match(/\d+(\.\d+)?/g);
    if (!m || (m.length === 4 && +m[3] === 0)) return null;
    const [r, g, b] = m.slice(0, 3).map(Number);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }
  // ---------- inbox tabs (Primary / Promotions / Social...) ----------
  // Gmail's Inbox number counts only Primary when tabs are on. Remember, per
  // account, whether its inbox shows tabs so feed.js picks the matching count.
  // Language-independent: the category tabs are tab elements inside the main area.
  async function detectInboxTabs() {
    const cur = currentLocation();
    if (cur.base !== "inbox" || cur.hash.includes("/")) return; // only the inbox list view
    const main = [...document.querySelectorAll('div[role="main"]')].find((d) => d.offsetParent);
    if (!main || !main.querySelector("tr.zA, td.TC")) return; // list not rendered yet
    const acct = accounts.find((a) => a.index === cur.index);
    if (!acct) return;
    const hasTabs = main.querySelectorAll('[role="tab"]').length >= 2;
    const { gasInboxTabs = {} } = await chrome.storage.local.get("gasInboxTabs");
    if (gasInboxTabs[acct.email] === hasTabs) return;
    gasInboxTabs[acct.email] = hasTabs;
    await chrome.storage.local.set({ gasInboxTabs });
    poll({ force: true });
  }

  // ---------- profile pictures ----------
  // Gmail shows an account's picture on its account button (top right). For the
  // open account, read it from the page. For the others, load their Gmail page in
  // the background once and read the same button from its source. The button's
  // label names the account's email address, so a picture is only ever used for
  // the account it belongs to.
  const PAGE_RETRY_MS = 24 * 60 * 60 * 1000;

  // The sharpest Google-hosted picture in a list of { src, srcset }. The button can
  // also hold a decorative ring image from another address, which is skipped.
  function pickPhoto(images) {
    let best = null;
    let bestScale = 0;
    for (const { src, srcset } of images) {
      for (const part of [src, ...(srcset || "").split(/,\s+/)]) {
        const [address, scale] = (part || "").trim().split(/\s+/);
        if (!/^https:\/\/[\w-]+\.googleusercontent\.com\//.test(address)) continue;
        const n = parseFloat(scale) || 1;
        if (n > bestScale) {
          best = address;
          bestScale = n;
        }
      }
    }
    return best;
  }

  async function savePhoto(email, address) {
    const { gasPhotos = {} } = await chrome.storage.local.get("gasPhotos");
    if (gasPhotos[email] === address) return;
    gasPhotos[email] = address;
    await chrome.storage.local.set({ gasPhotos });
  }

  const accountButton = () => document.querySelector('a[href^="https://accounts.google.com/SignOutOptions"]');
  function openEmail() {
    const label = (accountButton() && accountButton().getAttribute("aria-label")) || "";
    return ((label.match(/[^\s()<>'"]+@[^\s()<>'"]+/) || [])[0] || "").toLowerCase();
  }

  async function detectPhoto() {
    const button = accountButton();
    const email = openEmail();
    if (!email) return;
    const address = pickPhoto(
      [...button.querySelectorAll("img")].map((i) => ({ src: i.getAttribute("src"), srcset: i.getAttribute("srcset") }))
    );
    if (address) await savePhoto(email, address);
  }

  // The account button in a Gmail page's source, where it is HTML inside a script
  // string (so quotes and symbols are escaped). Null if it's for another account.
  function buttonFromSource(source, email) {
    const html = source
      .replace(/\\x([0-9a-f]{2})|\\u([0-9a-f]{4})/gi, (_, a, b) => String.fromCharCode(parseInt(a || b, 16)))
      .replace(/\\(["'/])/g, "$1");
    const button = (html.match(/<a\b[^>]*accounts\.google\.com\/SignOutOptions[^>]*>[\s\S]*?<\/a>/) || [])[0] || "";
    const label = (button.match(/aria-label="([^"]*)"/) || [])[1] || "";
    return label.toLowerCase().split(/[\s()]+/).includes(email) ? button : null;
  }

  function photoFromButton(button) {
    const attr = (tag, name) => (tag.match(new RegExp(`\\s${name}="([^"]*)"`)) || [])[1];
    return pickPhoto((button.match(/<img\b[^>]*>/g) || []).map((t) => ({ src: attr(t, "src"), srcset: attr(t, "srcset") })));
  }

  // ---------- labels ----------
  // The account's own labels as [{ name, color }], from a Gmail page's source. Each
  // is [["^x_12","Parent/Child", ...]] there, with [text color, label color] as the
  // 13th value after the name if the label has a color.
  function labelsFromSource(source) {
    const CONTROL = { n: "\n", t: "\t", r: "\r" };
    const text = source.replace(/\\(?:x([0-9a-f]{2})|u([0-9a-f]{4})|([\s\S]))/gi, (_, x, u, c) =>
      x || u ? String.fromCharCode(parseInt(x || u, 16)) : CONTROL[c] || c
    );
    const found = new Map();
    const entry = /\[\["\^x_[^"\\]+",("(?:[^"\\]|\\.)*"),((?:null,|-?\d+,|\[[\d,]*\],|"[^"]*",){13})/g;
    for (const [, quoted, values] of text.matchAll(entry)) {
      try {
        const colors = values.match(/null|-?\d+|\[[\d,]*\]|"[^"]*"/g)[12].match(/^\[(\d+),(\d+)\]$/);
        found.set(JSON.parse(quoted), colors ? "#" + (+colors[2]).toString(16).padStart(6, "0") : null);
      } catch (e) {}
    }
    return [...found].map(([name, color]) => ({ name, color }));
  }

  const labelHash = (name) => "label/" + name.split("/").map((p) => encodeURIComponent(p).replace(/%20/g, "+")).join("/");
  // "Work/Invoices" is Invoices under Work. A slash with spaces around it is part of the name.
  const labelParts = (name) => name.split(/(?<!\s)\/(?!\s)/);

  // Finds a chosen label among the account's real ones. Older settings may hold a
  // typed form such as "work-invoices".
  function findLabel(email, typed) {
    const simple = (s) => s.toLowerCase().replace(/[/\s]/g, "-");
    const known = labels[email] || [];
    return known.find((l) => l.name === typed) || known.find((l) => simple(l.name) === simple(typed)) || { name: typed, color: null };
  }

  // The open account's labels, from Gmail's menu. It doesn't include labels hidden
  // there, so only add to and update what is already known.
  async function detectLabels() {
    const email = openEmail();
    if (!email) return;
    const seen = [...document.querySelectorAll('.aim a[href*="#label/"]')].map((link) => {
      const icon = link.closest(".aim").querySelector(".qj");
      const rgb = ((icon && icon.style.backgroundColor) || "").match(/\d+/g);
      return {
        name: decodeURIComponent(link.getAttribute("href").split("#label/")[1].replace(/\+/g, " ")),
        color: rgb && rgb.length === 3 ? "#" + rgb.map((n) => (+n).toString(16).padStart(2, "0")).join("") : null,
      };
    });
    if (!seen.length) return;
    const { gasLabels = {} } = await chrome.storage.local.get("gasLabels");
    const merged = new Map((gasLabels[email] || []).map((l) => [l.name, l]));
    for (const l of seen) merged.set(l.name, l);
    await saveLabels(email, [...merged.values()]);
  }

  async function saveLabels(email, list) {
    const { gasLabels = {} } = await chrome.storage.local.get("gasLabels");
    if (JSON.stringify(gasLabels[email]) === JSON.stringify(list)) return;
    gasLabels[email] = list;
    await chrome.storage.local.set({ gasLabels });
  }

  // ---------- reading the other accounts' pages ----------
  // Loads an account's Gmail page in the background when its picture is missing, or
  // when its labels are needed (the settings page asks for a fresh list). These
  // pages are big, so tabs take turns and don't repeat each other's work.
  function readAccountPages({ background = false } = {}) {
    if (document.hidden && !background) return;
    return navigator.locks.request("gas-account-pages", async () => {
      for (const a of orderedAccounts()) {
        if (a.index === currentLocation().index) continue; // read from the page itself
        const local = await chrome.storage.local.get(["gasPhotos", "gasLabelsAt", "gasLabelsWanted", "gasPageTried"]);
        const { gasPhotos = {}, gasLabelsAt = {}, gasLabelsWanted = 0, gasPageTried = {} } = local;
        const tried = gasPageTried[a.email] || 0;
        const labelsAt = gasLabelsAt[a.email] || 0;
        const asked = gasLabelsWanted > Math.max(labelsAt, tried);
        const missing = (settings.photos && !gasPhotos[a.email]) || (!labelsAt && (accountSettings(a.email).labels || []).length);
        if (!asked && !(missing && Date.now() - tried > PAGE_RETRY_MS)) continue;
        gasPageTried[a.email] = Date.now();
        await chrome.storage.local.set({ gasPageTried });
        try {
          const r = await fetch(`https://mail.google.com/mail/u/${a.index}/`);
          const source = r.ok ? await r.text() : "";
          const button = buttonFromSource(source, a.email);
          if (!button) continue;
          const address = photoFromButton(button);
          if (address) await savePhoto(a.email, address);
          const list = labelsFromSource(source);
          if (list.length) await saveLabels(a.email, list);
          gasLabelsAt[a.email] = Date.now();
          await chrome.storage.local.set({ gasLabelsAt });
        } catch (e) {} // signed out or offline: keep what we have
      }
    });
  }

  function detectDark() {
    if (!root) return;
    let lum = null;
    for (const node of [document.querySelector('div[role="navigation"]'), document.body, document.documentElement]) {
      if (!node) continue;
      lum = luminance(getComputedStyle(node).backgroundColor);
      if (lum !== null) break;
    }
    root.querySelector(".panel").classList.toggle("dark", lum !== null && lum < 0.35);
  }

  // ---------- layout ----------
  function applyLayout() {
    const docked = settings.visible && settings.mode === "docked";
    const w = effWidth();
    let style = document.getElementById("gas-page-style");
    if (!style) {
      style = document.createElement("style");
      style.id = "gas-page-style";
      document.documentElement.appendChild(style);
    }
    style.textContent = docked
      ? `html { overflow: hidden !important; }
         html > body {
           position: fixed !important; top: 0 !important; bottom: 0 !important;
           left: ${w}px !important; right: 0 !important;
           width: auto !important; height: auto !important; margin: 0 !important;
           overflow: hidden !important;
         }
         html > body > div > div.nH[style*="width"] { width: 100% !important; }
         /* Gmail pins its notification bar ("Conversation archived. Undo") to the
            screen's bottom-left corner, which is under the sidebar. Move it right.
            (In right-to-left languages it's on the right, so leave it there.) */
         html > body div[role="alert"] div.vh:dir(ltr),
         html > body div.b8 div.vh:dir(ltr) { translate: ${w}px 0 !important; }
         /* With Chat and Meet turned off, Gmail's minimized menu is an icon strip
            pinned to the screen's left edge, also under the sidebar. */
         html > body div.aeN.bhZ:dir(ltr) { left: ${w}px !important; }`
      : "";
    if (host) {
      host.style.setProperty("display", settings.visible ? "block" : "none", "important");
      host.style.setProperty("width", w + "px", "important");
    }
    window.dispatchEvent(new Event("resize"));
  }

  // Gmail's attachment and image preview covers the whole screen. Step aside
  // while it's open so its title and close button (top left) aren't hidden
  // behind the sidebar. Gmail adds "projector" to the address while a preview is
  // open, but sometimes leaves it there after it closes, so also check that the
  // full-screen preview panel is actually showing.
  function previewOpen() {
    if (!/[?&]projector=/.test(location.hash)) return false;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    return [...document.querySelectorAll('[role="dialog"]')].some((d) => {
      const r = d.getBoundingClientRect();
      if (r.width < vw * 0.9 || r.height < vh * 0.9) return false;
      const cs = getComputedStyle(d);
      return cs.visibility !== "hidden" && cs.display !== "none" && cs.opacity !== "0";
    });
  }

  function syncPreview() {
    if (!host) return;
    host.style.setProperty("visibility", previewOpen() ? "hidden" : "visible", "important");
  }

  function toggle() {
    settings.visible = !settings.visible;
    saveSettings();
    applyLayout();
  }

  // ---------- DOM helpers ----------
  function el(tag, attrs = {}, ...children) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") e.className = v;
      else if (k === "style") e.setAttribute("style", v);
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    }
    for (const c of children) if (c != null && c !== false) e.append(c);
    return e;
  }

  function icon(name, cls = "icon") {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", cls);
    svg.setAttribute("aria-hidden", "true");
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", ICON_PATHS[name] || ICON_PATHS.label);
    svg.append(p);
    return svg;
  }

  function avatar(a, s) {
    const letter = (s.name || a.email).trim().charAt(0) || "?";
    const node = el("span", { class: "avatar", style: `background:${s.color || defaultColor(a.email)}` }, letter);
    if (settings.photos && photos[a.email]) {
      // Sits on top of the letter, which shows again if the picture can't load.
      const img = el("img", { alt: "", draggable: "false", referrerpolicy: "no-referrer", onerror: () => img.remove() });
      img.src = photos[a.email];
      node.append(img);
    }
    return node;
  }

  function makeDraggable(node, email) {
    node.setAttribute("draggable", "true");
    node.addEventListener("dragstart", (ev) => {
      dragEmail = email;
      ev.dataTransfer.effectAllowed = "move";
      ev.dataTransfer.setData("text/plain", email);
      node.classList.add("dragging");
    });
    node.addEventListener("dragend", () => {
      dragEmail = null;
      node.classList.remove("dragging");
      root.querySelectorAll(".drop-before,.drop-after").forEach((n) => n.classList.remove("drop-before", "drop-after"));
    });
    node.addEventListener("dragover", (ev) => {
      if (!dragEmail || dragEmail === email) return;
      ev.preventDefault();
      ev.dataTransfer.dropEffect = "move";
      const r = node.getBoundingClientRect();
      const after = ev.clientY > r.top + r.height / 2;
      node.classList.toggle("drop-after", after);
      node.classList.toggle("drop-before", !after);
    });
    node.addEventListener("dragleave", () => node.classList.remove("drop-before", "drop-after"));
    node.addEventListener("drop", (ev) => {
      ev.preventDefault();
      const after = node.classList.contains("drop-after");
      node.classList.remove("drop-before", "drop-after");
      reorder(dragEmail, email, after);
    });
  }

  function iconButton(name, title, onclick, cls = "") {
    return el("button", { class: "tool " + cls, title, "aria-label": title, onclick }, icon(name));
  }

  // ---------- rendering ----------
  // Skips work when nothing visible has changed (counts arrive every minute).
  function signature() {
    return JSON.stringify([accounts, photos, labels, settings.photos, settings.hiddenFolders, settings.accounts, settings.collapsed, settings.rail, manageMode, location.pathname, location.hash]);
  }

  function render(forceDraw) {
    if (!root || dragEmail) return;
    const sig = signature();
    if (!forceDraw && sig === lastSignature) return;
    lastSignature = sig;

    const panel = root.querySelector(".panel");
    panel.classList.toggle("rail", !!settings.rail);
    panel.classList.toggle("narrow", !settings.rail && settings.width < 236);
    root.querySelector(".manage-btn").classList.toggle("on", manageMode);

    const frag = document.createDocumentFragment();
    const cur = currentLocation();

    if (settings.rail) renderRail(frag, cur);
    else if (manageMode) renderManage(frag);
    else renderTree(frag, cur);

    list.replaceChildren(frag);
  }

  function renderRail(frag, cur) {
    for (const a of orderedAccounts()) {
      const s = accountSettings(a.email);
      const item = el(
        "div",
        {
          class: "rail-item" + (cur.index === a.index ? " current" : ""),
          title: `${s.name || a.email}${a.unread ? ` · ${a.unread} unread` : ""}`,
          role: "button",
          onclick: () => go(a, "inbox"),
        },
        avatar(a, s),
        a.unread ? el("span", { class: "badge" }, a.unread > 999 ? "999+" : String(a.unread)) : null
      );
      makeDraggable(item, a.email);
      frag.append(item);
    }
  }

  function renderManage(frag) {
    frag.append(el("div", { class: "hint" }, "Tick to show, drag to reorder"));
    for (const a of sortedAll()) {
      const s = accountSettings(a.email);
      const shown = !s.hidden;
      const box = el("input", { type: "checkbox" });
      box.checked = shown;
      const flip = () => setAccountSetting(a.email, "hidden", shown);
      box.addEventListener("click", (ev) => {
        ev.stopPropagation();
        flip();
      });
      const row = el(
        "div",
        { class: "manage-row" + (shown ? "" : " off"), title: a.email, onclick: flip },
        box,
        avatar(a, s),
        el("span", { class: "acct-name" }, s.name || a.email)
      );
      makeDraggable(row, a.email);
      frag.append(row);
    }
    if (!accounts.length) frag.append(el("div", { class: "empty" }, "No accounts found yet."));
  }

  function renderTree(frag, cur) {
    const visible = orderedAccounts();
    if (!visible.length) {
      frag.append(
        el(
          "div",
          { class: "empty" },
          accounts.length
            ? "All accounts are hidden. Click the eye button above to choose which to show."
            : "Looking for your accounts… Use “Add account” below to sign in to more."
        )
      );
      return;
    }
    for (const a of visible) {
      const s = accountSettings(a.email);
      const open = !settings.collapsed[a.email];
      const chev = icon("chevron", "chev" + (open ? "" : " closed"));
      chev.addEventListener("click", (ev) => {
        ev.stopPropagation();
        settings.collapsed[a.email] = open;
        saveSettings();
        render(true);
      });
      const head = el(
        "div",
        {
          class: "acct-head" + (cur.index === a.index ? " current" : ""),
          title: a.email,
          role: "button",
          onclick: () => go(a, "inbox"),
        },
        chev,
        avatar(a, s),
        el("span", { class: "acct-name" }, s.name || a.email),
        !open && a.unread ? el("span", { class: "count" }, fmt(a.unread)) : null
      );
      makeDraggable(head, a.email);
      frag.append(head);
      if (!open) continue;

      const group = el("div", { class: "group" });
      const addItem = (hash, iconName, label, n, { active = isActive(a, hash), color, title = "" } = {}) => {
        const image = icon(iconName);
        if (color) image.style.fill = color;
        group.append(
          el(
            "div",
            {
              class: "item" + (active ? " active" : "") + (n ? " unread" : ""),
              role: "button",
              title,
              onclick: (ev) => {
                ev.stopPropagation();
                go(a, hash);
              },
            },
            image,
            label instanceof Node ? label : el("span", { class: "label-name" }, label),
            n ? el("span", { class: "count" }, fmt(n)) : null
          )
        );
      };
      const folders = FOLDERS.filter((f) => f.key === "inbox" || !settings.hiddenFolders[f.key]);
      for (const f of folders) addItem(f.hash, f.icon, f.name, f.key === "inbox" ? a.unread : 0);
      for (const l of s.labels || []) {
        const { name, color } = findLabel(a.email, l);
        const parts = labelParts(name);
        const leaf = parts.pop();
        const text = parts.length
          ? el("span", { class: "label-name sub" }, el("span", { class: "parent" }, parts.join(" › ") + " ›"), el("span", { class: "leaf" }, leaf))
          : leaf;
        addItem(labelHash(name), "label", text, (a.labels || {})[l] || 0, { active: isLabelActive(a, name), color, title: name });
      }
      frag.append(group);
    }
  }

  const CSS = `
    :host { display: block; }
    * { box-sizing: border-box; }
    .panel {
      --bg: #f6f8fc; --fg: #1f1f1f; --muted: #444746; --hover: rgba(68,71,70,.08);
      --hover-strong: rgba(68,71,70,.14); --active: #d3e3fd; --active-fg: #001d35;
      --accent: #0b57d0; --border: #e3e3e3; --badge: #d93025;
      position: absolute; inset: 0; background: var(--bg); color: var(--fg);
      border-right: 1px solid var(--border);
      font: 14px/20px "Google Sans Text", "Google Sans", Roboto, Arial, sans-serif; letter-spacing: .2px;
      display: flex; flex-direction: column; overflow: hidden; -webkit-font-smoothing: antialiased;
    }
    .panel.dark {
      --bg: #1b1b1b; --fg: #e3e3e3; --muted: #c4c7c5; --hover: rgba(227,227,227,.08);
      --hover-strong: rgba(227,227,227,.14); --active: #004a77; --active-fg: #c2e7ff;
      --accent: #a8c7fa; --border: #333; --badge: #f28b82;
    }
    .header { display: flex; align-items: center; gap: 2px; height: 64px; padding: 0 8px; flex: none; }
    .title { flex: 1; padding-left: 4px; font: 400 18px/24px "Google Sans", Roboto, Arial, sans-serif; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .tool {
      border: 0; background: transparent; cursor: pointer; padding: 0; flex: none;
      width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center;
    }
    .tool:hover { background: var(--hover); }
    .tool:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }
    .tool.on { background: var(--active); }
    .tool .icon { width: 20px; height: 20px; fill: var(--muted); }
    .tool.spin .icon { animation: spin .6s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .list { overflow-y: auto; flex: 1; padding: 0 0 12px; scrollbar-width: thin; }
    .acct-head {
      display: flex; align-items: center; gap: 10px; height: 40px; margin: 4px 12px 0 0;
      padding: 0 12px 0 8px; border-radius: 0 20px 20px 0; cursor: pointer; user-select: none;
      border-top: 2px solid transparent; border-bottom: 2px solid transparent;
    }
    .acct-head:hover { background: var(--hover); }
    .chev { width: 20px; height: 20px; fill: var(--muted); flex: none; border-radius: 50%; transition: transform .15s ease; }
    .chev:hover { background: var(--hover-strong); }
    .chev.closed { transform: rotate(-90deg); }
    .avatar {
      position: relative; overflow: hidden;
      width: 24px; height: 24px; border-radius: 50%; flex: none; display: grid; place-items: center;
      color: #fff; font: 500 12px "Google Sans", Roboto, Arial, sans-serif; text-transform: uppercase;
    }
    .avatar img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
    .acct-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 500 14px/20px "Google Sans", Roboto, Arial, sans-serif; }
    .acct-head.current .acct-name { color: var(--accent); }
    .count { font-size: 12px; letter-spacing: .3px; margin-left: 8px; font-variant-numeric: tabular-nums; }
    .group { padding-bottom: 4px; }
    .item {
      display: flex; align-items: center; height: 32px; margin-right: 12px;
      padding: 0 12px 0 42px; border-radius: 0 16px 16px 0; cursor: pointer; white-space: nowrap;
    }
    .item:hover { background: var(--hover); }
    .item .icon { width: 20px; height: 20px; fill: var(--muted); flex: none; margin-right: 18px; }
    .item.unread, .item.unread .count { font-weight: 700; }
    .item.active { background: var(--active); color: var(--active-fg); font-weight: 700; }
    .item.active .icon { fill: var(--active-fg); }
    .label-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    .label-name.sub { display: flex; gap: 4px; }
    .sub .parent, .sub .leaf { overflow: hidden; text-overflow: ellipsis; }
    .sub .parent { flex: 0 100 auto; color: var(--muted); font-weight: 400; }
    .sub .leaf { flex: 0 1 auto; }
    .hint { padding: 4px 20px 8px; font-size: 12px; color: var(--muted); }
    .manage-row {
      display: flex; align-items: center; gap: 12px; height: 40px; margin-right: 12px;
      padding: 0 12px 0 20px; border-radius: 0 20px 20px 0; cursor: pointer;
      border-top: 2px solid transparent; border-bottom: 2px solid transparent;
    }
    .manage-row:hover { background: var(--hover); }
    .manage-row input { width: 18px; height: 18px; cursor: pointer; margin: 0; accent-color: var(--accent); }
    .manage-row.off .acct-name { opacity: .55; }
    .manage-row.off .avatar { opacity: .35; }
    .rail-item {
      position: relative; width: 48px; height: 48px; margin: 6px auto; border-radius: 50%;
      display: grid; place-items: center; cursor: pointer;
      border-top: 2px solid transparent; border-bottom: 2px solid transparent;
    }
    .rail-item:hover { background: var(--hover); }
    .rail-item .avatar { width: 36px; height: 36px; font-size: 16px; transition: transform .12s ease; }
    .rail-item:hover .avatar { transform: scale(1.06); }
    .rail-item.current .avatar { box-shadow: 0 0 0 2px var(--bg), 0 0 0 4px var(--accent); }
    .badge {
      position: absolute; top: 0; right: -4px; min-width: 18px; height: 18px; padding: 0 5px;
      border-radius: 9px; background: var(--badge); color: #fff; border: 2px solid var(--bg);
      font: 700 10px/14px Roboto, Arial, sans-serif; text-align: center;
    }
    .panel.dark .badge { color: #1b1b1b; }
    .drop-before { border-top-color: var(--accent) !important; }
    .drop-after { border-bottom-color: var(--accent) !important; }
    .dragging { opacity: .4; }
    .footer { padding: 8px 12px 12px 8px; flex: none; }
    .footer button {
      display: flex; align-items: center; gap: 14px; width: 100%; height: 40px; border: 0;
      background: transparent; cursor: pointer; padding: 0 16px; border-radius: 20px;
      font: 500 14px "Google Sans", Roboto, Arial, sans-serif; color: var(--fg);
    }
    .footer button:hover { background: var(--hover); }
    .footer .icon { width: 20px; height: 20px; fill: var(--muted); }
    .empty { padding: 16px 20px; color: var(--muted); font-size: 13px; line-height: 1.5; }
    .panel.rail .header { justify-content: center; padding: 0; }
    .panel.rail .title, .panel.rail .tool:not(.menu-btn), .panel.rail .add-text { display: none; }
    .panel.narrow .title { visibility: hidden; }
    .panel.rail .footer { padding: 8px 0 12px; display: flex; justify-content: center; }
    .panel.rail .footer button { width: 40px; padding: 0; justify-content: center; }
  `;

  function mount() {
    host = document.createElement("div");
    host.id = "gas-host";
    host.style.cssText = `position:fixed !important;top:0 !important;left:0 !important;height:100vh !important;z-index:2147483000 !important;width:${effWidth()}px !important;`;
    root = host.attachShadow({ mode: "open" });
    list = el("div", { class: "list" });
    root.append(
      el("style", {}, CSS),
      el(
        "div",
        { class: "panel" },
        el(
          "div",
          { class: "header" },
          iconButton(
            "menu",
            "Collapse or expand sidebar",
            () => {
              settings.rail = !settings.rail;
              manageMode = false;
              saveSettings();
              applyLayout();
              render(true);
            },
            "menu-btn"
          ),
          el("span", { class: "title" }, "Accounts"),
          iconButton("refresh", "Refresh unread counts", manualRefresh, "refresh-btn"),
          iconButton(
            "visibility",
            "Choose which accounts to show",
            () => {
              manageMode = !manageMode;
              render(true);
            },
            "manage-btn"
          ),
          iconButton("settings", "Settings", () => chrome.runtime.sendMessage({ type: "gas-options" }))
        ),
        list,
        el(
          "div",
          { class: "footer" },
          el("button", { onclick: addAccount, title: "Add account" }, icon("add"), el("span", { class: "add-text" }, "Add account"))
        )
      )
    );
    document.documentElement.appendChild(host);
  }

  // ---------- init ----------
  async function init() {
    await loadState(); // cached accounts: the sidebar appears instantly
    mount();
    applyLayout();
    render(true);
    syncPreview();
    poll({ maxAge: 20 * 1000 });

    window.addEventListener("hashchange", () => {
      syncPreview();
      setTimeout(syncPreview, 600);
      render();
      setTimeout(detectInboxTabs, 1500);
    });
    window.addEventListener("focus", () => poll({ maxAge: 20 * 1000 }));
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) poll({ maxAge: 20 * 1000 });
    });
    setInterval(() => poll(), POLL_MS);

    detectDark();
    setTimeout(detectDark, 1500);
    setTimeout(detectDark, 5000);
    for (const ms of [1500, 5000, 12000]) {
      setTimeout(detectPhoto, ms); // the button and menu can load late
      setTimeout(detectLabels, ms);
    }
    setTimeout(readAccountPages, 4000);
    setInterval(readAccountPages, POLL_MS); // newly added or shown accounts
    setTimeout(detectInboxTabs, 3000);
    setTimeout(detectInboxTabs, 8000);
    setInterval(() => {
      if (/[?&]projector=/.test(location.hash) || host.style.visibility === "hidden") syncPreview();
    }, 700);
    setInterval(() => {
      if (!document.hidden) detectDark();
    }, 15000);
    // Alt+Shift+A is handled by the extension's keyboard command (background.js).
  }

  init();
})();

// Runs inside open Gmail tabs (content script). Reads each signed-in account's
// unread count from Gmail's own Atom feed (https://mail.google.com/mail/u/N/feed/atom).
// Nothing leaves the browser.
(() => {
  const MAX_ACCOUNTS = 10;
  const FRESH_MS = 55 * 1000; // a result younger than this is reused
  const FULL_SCAN_MS = 10 * 60 * 1000; // look for newly added accounts this often
  const LOCK_MS = 20 * 1000;

  function parse(text) {
    const title = (text.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
    const email = (title.match(/[^\s'"]+@[^\s'"]+/) || [])[0];
    if (!email) return null;
    const count = (text.match(/<fullcount>(\d+)<\/fullcount>/) || [])[1];
    return { email: email.toLowerCase(), unread: count ? parseInt(count, 10) : 0 };
  }

  const TIMEOUT_MS = 8000;
  const PRIMARY_LABEL = "^sq_ig_i_personal"; // Gmail's internal label for the Primary inbox tab
  const NONE = { none: true };

  // Returns { email, unread } for an account, NONE when that slot definitely has
  // no account (Gmail sent us to the sign-in page), or undefined when the check
  // failed (expired sign-in, timeout, rate limit, network error).
  //
  // Uses XMLHttpRequest with placeholder credentials on purpose: for an account
  // whose sign-in has expired, Gmail's feed answers 401 with a Basic-auth
  // challenge, and a plain fetch() makes Chrome pop up its own sign-in dialog.
  // Giving XHR credentials up front makes Chrome return the 401 quietly instead.
  // (Gmail still authenticates with the normal sign-in cookies.)
  function fetchFeed(index, label) {
    const url =
      `https://mail.google.com/mail/u/${index}/feed/atom` +
      (label ? `/${encodeURIComponent(label)}` : "");
    return new Promise((resolve) => {
      const x = new XMLHttpRequest();
      x.open("GET", url, true, "inboxrail", "x");
      x.timeout = TIMEOUT_MS;
      x.setRequestHeader("Cache-Control", "no-cache");
      x.onload = () => {
        let u;
        try {
          u = new URL(x.responseURL);
        } catch (e) {
          return resolve(undefined);
        }
        if (u.hostname !== "mail.google.com" || !u.pathname.startsWith("/mail/")) return resolve(NONE);
        if (x.status !== 200) return resolve(undefined); // 401 = expired sign-in for this slot
        resolve(parse(x.responseText) || undefined);
      };
      x.onerror = x.ontimeout = x.onabort = () => resolve(undefined);
      x.send();
    });
  }

  // Runs fn over items with at most `limit` requests in flight, so a full scan
  // doesn't hit Gmail with ten requests at once.
  async function mapLimited(items, limit, fn) {
    const out = new Array(items.length);
    let next = 0;
    const worker = async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    };
    await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
    return out;
  }

  async function collect(prev, settings, fullScan) {
    const slots = fullScan || !prev.length ? MAX_ACCOUNTS : Math.min(MAX_ACCOUNTS, prev.length + 1);
    const results = await mapLimited(Array.from({ length: slots }, (_, i) => i), 4, (i) => fetchFeed(i));
    if (results.every((r) => r === undefined)) return null; // offline: keep what we have

    const found = [];
    const seen = new Set();
    let failed = false;
    for (let i = 0; i < results.length; i++) {
      const r = results[i];
      if (r === undefined) {
        // This slot didn't answer. Keep what we knew about it and keep looking.
        failed = true;
        const old = prev.find((a) => a.index === i && !seen.has(a.email));
        if (old) {
          seen.add(old.email);
          found.push(Object.assign({}, old));
        }
        continue;
      }
      if (r.none || seen.has(r.email)) break; // past the last signed-in account
      seen.add(r.email);
      const old = prev.find((a) => a.email === r.email);
      found.push({ index: i, email: r.email, unread: r.unread, labels: (old && old.labels) || {} });
    }
    // If anything failed, never drop an account we already knew about.
    if (failed) for (const old of prev) if (!seen.has(old.email)) found.push(Object.assign({}, old));
    // Every slot we checked was filled: there may be more accounts.
    if (!fullScan && !failed && found.length === slots && slots < MAX_ACCOUNTS) return collect(prev, settings, true);
    // Never wipe a known list because one check came back empty.
    if (!found.length && prev.length) return null;

    await Promise.all(
      found.map(async (a) => {
        // With inbox tabs (Primary, Promotions, Social...) turned on, Gmail's own
        // Inbox number counts only Primary, but the default feed counts every tab.
        // Use the Primary-only feed for those accounts. Until the user has opened
        // an account's inbox once (which is when content.js detects its tabs),
        // show the whole-inbox count: the Primary count is wrong without tabs.
        const tabs = (settings._inboxTabs || {})[a.email];
        if (tabs === true) {
          const p = await fetchFeed(a.index, PRIMARY_LABEL);
          if (p && p.email === a.email) a.unread = p.unread;
        }
        const labels = (settings.accounts && settings.accounts[a.email] && settings.accounts[a.email].labels) || [];
        await Promise.all(
          labels.map(async (l) => {
            const r = await fetchFeed(a.index, l.replace(/\//g, "-")); // the feed's form of a sublabel
            if (r && r.email === a.email) a.labels[l] = r.unread;
            else if (!(l in a.labels)) a.labels[l] = 0;
          })
        );
      })
    );
    return found;
  }

  // Refreshes the shared cache in chrome.storage.local, at most once per FRESH_MS
  // across all Gmail tabs and the background worker together.
  async function refresh({ force = false, maxAge = FRESH_MS } = {}) {
    const local = await chrome.storage.local.get(["gasCache", "gasUpdated", "gasFullScan", "gasLock", "gasInboxTabs"]);
    const sync = await chrome.storage.sync.get("gasSettings");
    const prev = Array.isArray(local.gasCache) ? local.gasCache : [];
    const now = Date.now();
    if (!force && now - (local.gasUpdated || 0) < maxAge) return prev;
    if (!force && now - (local.gasLock || 0) < LOCK_MS) return prev;
    await chrome.storage.local.set({ gasLock: now });

    const fullScan = force || now - (local.gasFullScan || 0) > FULL_SCAN_MS;
    const settings = Object.assign({}, sync.gasSettings || {}, { _inboxTabs: local.gasInboxTabs || {} });
    const accounts = await collect(prev, settings, fullScan);
    if (!accounts) {
      await chrome.storage.local.set({ gasLock: 0 });
      return prev;
    }
    const update = { gasUpdated: Date.now(), gasLock: 0 };
    if (fullScan) update.gasFullScan = Date.now();
    if (JSON.stringify(accounts) !== JSON.stringify(prev)) update.gasCache = accounts;
    await chrome.storage.local.set(update);
    return accounts;
  }

  globalThis.GAS_FEED = { refresh, parse };
})();

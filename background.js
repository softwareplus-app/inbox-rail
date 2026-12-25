// The background worker never contacts Gmail itself: unread counts are checked
// from inside an open Gmail tab (see feed.js for why). It keeps the toolbar
// badge up to date and asks an open Gmail tab to refresh once a minute.

const ALARM = "gas-poll";

function setup() {
  chrome.alarms.create(ALARM, { periodInMinutes: 1 });
  updateBadge();
}
chrome.runtime.onInstalled.addListener(setup);
chrome.runtime.onStartup.addListener(setup);

chrome.alarms.onAlarm.addListener(async (a) => {
  if (a.name !== ALARM) return;
  const tabs = await chrome.tabs.query({ url: "https://mail.google.com/mail/*" });
  // Ask one Gmail tab; the shared cache means the others pick the result up.
  const tab = tabs.find((t) => t.active) || tabs[0];
  if (tab) chrome.tabs.sendMessage(tab.id, { type: "gas-poll" }).catch(() => {});
});

// Total unread across visible accounts on the toolbar icon.
async function updateBadge() {
  const { gasCache = [] } = await chrome.storage.local.get("gasCache");
  const { gasSettings = {} } = await chrome.storage.sync.get("gasSettings");
  if (gasSettings.badge === false) {
    chrome.action.setBadgeText({ text: "" });
    return;
  }
  const acc = gasSettings.accounts || {};
  const total = gasCache.filter((a) => !(acc[a.email] && acc[a.email].hidden)).reduce((n, a) => n + (a.unread || 0), 0);
  chrome.action.setBadgeBackgroundColor({ color: "#d93025" });
  if (chrome.action.setBadgeTextColor) chrome.action.setBadgeTextColor({ color: "#ffffff" });
  chrome.action.setBadgeText({ text: total ? (total > 999 ? "999+" : String(total)) : "" });
}

chrome.storage.onChanged.addListener((changes) => {
  if (changes.gasCache || changes.gasSettings) updateBadge();
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg) return;
  if (msg.type === "gas-options") chrome.runtime.openOptionsPage();
  if (msg.type === "gas-go" && sender.tab && /^https:\/\/mail\.google\.com\/mail\/u\/\d+\//.test(msg.url)) {
    sendResponse(true); // tells content.js not to open the page itself
    chrome.tabs.update(sender.tab.id, { url: msg.url });
  }
});

async function toggleOn(tab) {
  if (tab && tab.url && tab.url.startsWith("https://mail.google.com/mail/")) {
    try {
      await chrome.tabs.sendMessage(tab.id, { type: "gas-toggle" });
    } catch (e) {
      chrome.tabs.reload(tab.id);
    }
  } else {
    chrome.tabs.create({ url: "https://mail.google.com/mail/u/0/" });
  }
}

chrome.action.onClicked.addListener(toggleOn);

chrome.commands.onCommand.addListener(async (cmd) => {
  if (cmd !== "toggle-sidebar") return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  toggleOn(tab);
});

// Gmail can show its "Leave site?" warning when you switch accounts while it is
// still loading, even though there is nothing to lose. Skip the warning only when
// the sidebar is switching accounts and nobody has clicked or typed in this Gmail
// page yet. In every other case Gmail's own protection for unsent mail stays.
//
// Runs before Gmail's scripts so that this listener is the first to be called.
(() => {
  if (window.top !== window || globalThis.GAS_LEAVE) return;
  const SWITCH_MS = 5000;
  let touched = false;
  let switchingUntil = 0;

  for (const type of ["pointerdown", "keydown", "drop"]) {
    window.addEventListener(
      type,
      (ev) => {
        if (!ev.target || ev.target.id !== "gas-host") touched = true; // the sidebar itself doesn't count
      },
      true
    );
  }
  window.addEventListener(
    "beforeunload",
    (ev) => {
      if (!touched && Date.now() < switchingUntil) ev.stopImmediatePropagation();
    },
    true
  );

  globalThis.GAS_LEAVE = { switching: () => (switchingUntil = Date.now() + SWITCH_MS) };
})();

/* Apply theme before stylesheets and first paint. No sensitive data stored. */
(() => {
  let preference = "system";
  try {
    const stored = JSON.parse(localStorage.getItem("study-settings-v1") || "{}");
    if (["system", "light", "dark"].includes(stored?.theme)) preference = stored.theme;
  } catch { /* Storage may be unavailable. Follow system. */ }
  const dark = preference === "dark" || (preference === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#11151b" : "#f8fafc");
})();

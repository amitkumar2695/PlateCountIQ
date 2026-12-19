(() => {
  "use strict";
  let deferredPrompt = null;
  let installed = false;
  const standalone = matchMedia("(display-mode: standalone)");
  const nativeMode = () => window.Capacitor?.isNativePlatform?.() === true;
  const updateStandalone = () => document.documentElement.classList.toggle("cc-standalone", standalone.matches || navigator.standalone === true || nativeMode() || installed);
  const init = () => {
    const dialog = document.getElementById("install-dialog");
    const install = document.getElementById("cc-install-now");
    const status = document.getElementById("cc-install-status");
    const select = document.getElementById("cc-install-platform");
    if (!dialog || !install || !status || !select) return;
    const showPlatform = () => { for (const section of dialog.querySelectorAll("[data-platform]")) section.hidden = section.dataset.platform !== select.value; };
    const ua = navigator.userAgent;
    select.value = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "ios" : /Android/.test(ua) ? "android" : /Mac/.test(ua) ? "mac" : "windows";
    select.addEventListener("change", showPlatform); showPlatform();
    const updatePrompt = () => { install.hidden = !deferredPrompt || installed; };
    const open = () => { if (!dialog.open) { updatePrompt(); status.textContent = ""; dialog.showModal(); } };
    window.addEventListener("colonycounter:install", open);
    window.addEventListener("beforeinstallprompt", event => { event.preventDefault(); deferredPrompt = event; updatePrompt(); });
    window.addEventListener("appinstalled", () => { installed = true; deferredPrompt = null; updatePrompt(); updateStandalone(); status.textContent = "Installation complete."; if (dialog.open) dialog.close(); });
    install.addEventListener("click", async () => {
      const prompt = deferredPrompt;
      if (!prompt) return;
      deferredPrompt = null;
      install.disabled = true;
      try {
        await prompt.prompt();
        const result = await prompt.userChoice;
        status.textContent = result.outcome === "accepted" ? "Install accepted. Look for ColonyCounter in your app launcher." : "Installation cancelled. You can use the manual instructions below.";
      } catch {
        status.textContent = "Use the browser installation instructions below.";
      } finally { install.disabled = false; updatePrompt(); }
    });
    dialog.querySelector(".cc-install-close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", e => { if (e.target === dialog) { const b=dialog.getBoundingClientRect(); if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close(); } });
    standalone.addEventListener?.("change", updateStandalone);
    updateStandalone(); updatePrompt();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, {once:true}); else init();
})();

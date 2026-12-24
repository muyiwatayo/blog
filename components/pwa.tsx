"use client";

import { useEffect, useState } from "react";

/**
 * The event Chrome hands to the page when it is willing to install the site.
 * `prompt()` is only valid once, and only until the browser withdraws it.
 */
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/**
 * Registers Quire's service worker.
 *
 * The worker is not an optimisation here — it is what makes the site an
 * installable app at all. Without it Chrome never offers "Install Quire", and
 * the offline page in public/offline.html can never be reached. Registration
 * failures stay silent: a private window or an unsupported browser must not
 * surface an error on the page.
 *
 * Skipped in development, where the worker would cache Turbopack's dev chunks
 * and serve them stale after every rebuild.
 */
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, []);

  return null;
}

/**
 * True for iOS and iPadOS, which never fire `beforeinstallprompt` — Safari
 * has no programmatic install. iPadOS 13+ masquerades as a Mac, so the
 * touchscreen check is what actually catches it.
 */
function isAppleTouchDevice() {
  const navigator_ = navigator as Navigator & { standalone?: boolean };
  const iPhoneOrPad = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const iPadOsDesktopMode =
    navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  const alreadyInstalled = navigator_.standalone === true;
  return (iPhoneOrPad || iPadOsDesktopMode) && !alreadyInstalled;
}

/**
 * The menu entry that installs Quire.
 *
 * Always visible so the entry is where the reader expects it, on every
 * browser. What changes is what a tap does:
 *  - Chrome has handed over a prompt → it opens the native install dialog.
 *  - iOS/iPadOS → Safari's Share → Add to Home Screen instructions.
 *  - Anything else (the prompt can arrive before React hydrates, or never)
 *    → the browser-menu instructions, so the entry is never a dead end.
 * Hidden once the site is already running as an installed app.
 */
export function InstallAppButton() {
  const [deferred, setDeferred] = useState<InstallPromptEvent | null>(null);
  const [appleTouch, setAppleTouch] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    function onBeforeInstallPrompt(event: Event) {
      // Without this the browser swallows the event and only offers its own
      // address-bar affordance, which is easy to miss.
      event.preventDefault();
      setDeferred(event as InstallPromptEvent);
    }
    function onInstalled() {
      setDeferred(null);
      setAppleTouch(false);
      setShowHint(false);
      setInstalled(true);
    }
    // The entry exists to be tapped when there is something to install, and
    // must vanish the moment there is not. Two signals cover every platform:
    //  - `display-mode: standalone` for Chrome/Android/desktop installs;
    //  - `navigator.standalone` for iOS/iPadOS, which never reports a
    //    display mode but does flip this flag when added to the home screen.
    // The media query is also watched, so opening the app from its icon
    // during a session hides the entry without a reload.
    function syncInstalled() {
      const displayModeStandalone = window.matchMedia(
        "(display-mode: standalone)",
      ).matches;
      const iosStandalone =
        (navigator as Navigator & { standalone?: boolean }).standalone === true;
      setInstalled(displayModeStandalone || iosStandalone);
    }

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);
    if (isAppleTouchDevice()) setAppleTouch(true);
    syncInstalled();
    const standaloneQuery = window.matchMedia("(display-mode: standalone)");
    standaloneQuery.addEventListener("change", syncInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      standaloneQuery.removeEventListener("change", syncInstalled);
    };
  }, []);

  if (installed) return null;

  async function install() {
    if (deferred) {
      await deferred.prompt();
      const { outcome } = await deferred.userChoice;
      // Whatever the answer, the prompt is spent — Chrome only allows one.
      setDeferred(null);
      if (outcome === "dismissed") setAppleTouch(isAppleTouchDevice());
      return;
    }
    setShowHint(true);
  }

  return (
    <>
      <button className="site-menu-install" type="button" onClick={install}>
        <span>
          {deferred || !appleTouch ? "Install Quire" : "Install Quire on your iPhone"}
        </span>
        <span aria-hidden="true">↓</span>
      </button>
      {showHint && !deferred ? (
        <p className="site-menu-install-hint" role="status">
          {appleTouch ? (
            <>
              In Safari, tap <strong>Share</strong> then{" "}
              <strong>Add to Home Screen</strong>.
            </>
          ) : (
            <>
              Open your browser&apos;s menu and choose{" "}
              <strong>Install app</strong> or <strong>Add to Home screen</strong>.
            </>
          )}
        </p>
      ) : null}
    </>
  );
}

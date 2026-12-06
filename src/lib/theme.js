"use client";

import { useSyncExternalStore } from "react";

// Theme lives as a class on <html>. An inline script in the root layout sets
// it before first paint (see THEME_SCRIPT), so there's no flash.

export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');if(!t){var m=document.cookie.match(/(?:^|; )theme=(dark|light)/);t=m?m[1]:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');}if(t==='dark')document.documentElement.classList.add('dark');}catch(e){}})();`;

function subscribe(callback) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

export function useTheme() {
  const theme = useSyncExternalStore(
    subscribe,
    () => (document.documentElement.classList.contains("dark") ? "dark" : "light"),
    () => "light"
  );
  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("theme", next);
    } catch {
      // ignore
    }
  };
  return { theme, toggle };
}

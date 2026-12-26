import { useState } from "react";
import Icon from "./Icon";

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "light",
  );
  const nextTheme = theme === "dark" ? "light" : "dark";

  function toggleTheme() {
    document.documentElement.dataset.theme = nextTheme;
    setTheme(nextTheme);
    try {
      localStorage.setItem("splitit-theme", nextTheme);
    } catch {
      // The current theme still works when storage is unavailable.
    }
  }

  return (
    <button type="button" className="secondary theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${nextTheme} theme`}>
      <Icon name={nextTheme === "dark" ? "moon" : "sun"}/>
      <span>{nextTheme === "dark" ? "Dark mode" : "Light mode"}</span>
    </button>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { useTheme } from "@/hooks/useTheme";
import { setTheme } from "./theme";

export function SiteLogo({ isHidden = false }: { isHidden?: boolean }) {
  return (
    <Link
      href="/"
      className={`c-logo${isHidden ? " is--hidden" : ""}`}
      aria-label="Ian Buosi, home"
      aria-hidden={isHidden || undefined}
      tabIndex={isHidden ? -1 : undefined}
    >
      IB
    </Link>
  );
}

function ThemeToggle() {
  const theme = useTheme();
  const nextTheme = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      className="c-nav__theme"
      aria-label={`Switch to ${nextTheme} mode`}
      onClick={() => setTheme(nextTheme)}
    >
      {nextTheme === "dark" ? "Dark" : "Light"}
    </button>
  );
}

export function SiteNav() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <nav className={`c-nav${isOpen ? " is--open" : ""}`}>
      <button
        type="button"
        className="c-nav__opener"
        aria-label="Menu"
        onClick={() => setIsOpen((open) => !open)}
      >
        <span className="c-nav__icon">+</span>
      </button>
      <ul className="c-nav__links">
        <li>
          <Link href="/">Grid</Link>
        </li>
        <li>
          <Link href="/list">List</Link>
        </li>
        <li>
          <Link href="/about">About</Link>
        </li>
        <li>
          <ThemeToggle />
        </li>
      </ul>
    </nav>
  );
}

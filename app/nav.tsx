"use client";

import Link from "next/link";
import { useState } from "react";

export function SiteLogo() {
  return (
    <Link href="/" className="c-logo">
      Ian Buosi
    </Link>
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
      </ul>
    </nav>
  );
}

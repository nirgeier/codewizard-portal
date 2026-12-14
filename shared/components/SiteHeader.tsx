import Link from "next/link";
import type { ReactNode } from "react";
import type { NavLink } from "../lib/types";
import LogoButton, { type Logo } from "./LogoButton";

export function SiteHeader({
  title,
  subtitle,
  badge = "⌘",
  homeHref = "/",
  nav = [],
  logos,
  children,
}: {
  title: string;
  subtitle?: string;
  badge?: string;
  homeHref?: string;
  nav?: NavLink[];
  logos?: Logo[];
  children?: ReactNode;
}) {
  return (
    <header className="topbar">
      <div className="wrap">
        <Link href={homeHref} className="brand">
          <span className="brand-badge">{badge}</span>
          <span>
            {title}
            {subtitle ? <small>{subtitle}</small> : null}
          </span>
        </Link>
        <LogoButton logos={logos} />
        {(nav.length > 0 || children) && (
          <div className="nav-row">
            {nav.length > 0 && (
              <nav className="nav" aria-label="Main">
                {nav.map((item) =>
                  item.external ? (
                    <a key={item.href} href={item.href} target="_blank" rel="noopener">
                      {item.label}
                    </a>
                  ) : (
                    <Link key={item.href} href={item.href}>
                      {item.label}
                    </Link>
                  )
                )}
              </nav>
            )}
            {children}
          </div>
        )}
      </div>
    </header>
  );
}

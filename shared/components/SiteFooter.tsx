import type { ReactNode } from "react";
import LogoButton, { type Logo } from "./LogoButton";

export function SiteFooter({
  title,
  tagline,
  logos,
  children,
}: {
  title: string;
  tagline?: string;
  logos?: Logo[];
  children?: ReactNode;
}) {
  return (
    <footer className="footer">
      <div className="wrap">
        <div>
          <strong>{title}</strong>
          {tagline ? <div className="small">{tagline}</div> : null}
          {children}
        </div>
        <LogoButton logos={logos} />
      </div>
    </footer>
  );
}

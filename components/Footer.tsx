const SOCIALS: { label: string; href: string }[] = [
  { label: "GitHub", href: "https://github.com/nirgeier" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/nirgeier/" },
  { label: "Discord", href: "https://discord.gg/U6xW23Ss" },
  {
    label: "Stack Overflow",
    href: "https://stackoverflow.com/users/1755598/codewizard",
  },
  { label: "WhatsApp", href: "https://wa.me/972548122310" },
  { label: "nirgeier@gmail.com", href: "mailto:nirgeier@gmail.com" },
  { label: "nirg@codewizard.co.il", href: "mailto:nirg@codewizard.co.il" },
];

/**
 * Visitor counter badge: the visitor-badge.laobii.icu badge used on the
 * CodeWizard GitHub profile (page_id=nirgeier), served via GitHub's camo
 * proxy exactly as embedded in the profile README.
 */
export function VisitorBadge() {
  return (
    <span className="visitor-badge">
      <a
        href="https://visitor-badge.laobii.icu"
        target="_blank"
        rel="noopener"
        title="Page visitors"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://camo.githubusercontent.com/6d176e0655c21c8fb06e7e02191e8b9ddfab58806f8c02ae8b37f2d0c467213c/68747470733a2f2f76697369746f722d62616467652e6c616f62692e6963752f62616467653f706167655f69643d6e69726765696572"
          alt="Visitor count"
          loading="lazy"
        />
      </a>
    </span>
  );
}

/**
 * MkDocs-style footer: icon links in a row, visitor badge and copyright.
 */
export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="social">
          {SOCIALS.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target={s.href.startsWith("http") ? "_blank" : undefined}
              rel="noopener"
              title={s.label}
              aria-label={s.label}
            >
              {s.label}
            </a>
          ))}
        </div>
        <VisitorBadge />
        <div className="copyright">©2021-2026 Nir Geier</div>
      </div>
    </footer>
  );
}
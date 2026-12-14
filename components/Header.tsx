import Image from "next/image";
import Link from "next/link";

const K8S_LOGO = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 89 89" aria-hidden="true">
    <path d="M3.136,17.387l0,42.932l42.932,21.467l-42.932,-64.399Z" />
    <path
      d="M21.91,8l42.933,64.398l-18.775,9.388l-42.932,-64.399l18.774,-9.387Z"
      style={{ fillOpacity: 0.5 }}
    />
    <path
      d="M67.535,17.387l-27.262,18.156l21.878,32.818l5.384,2.691l0,-53.665Z"
    />
    <path
      d="M67.535,17.387l0,53.666l18.774,-9.388l0,-53.665l18.774,9.387Z"
      style={{ fillOpacity: 0.25 }}
    />
  </svg>
);

const ICONS = {
  github: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-1.94c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 015.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.77 1.05.77 2.12v3.14c0 .31.21.67.8.55A11.51 11.51 0 0023.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  ),
  linkedin: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.22 8.16h4.56V23H.22V8.16zM8.34 8.16h4.37v2.02h.06c.61-1.16 2.1-2.38 4.32-2.38 4.62 0 5.47 3.04 5.47 7v8.2h-4.55v-7.27c0-1.73-.03-3.96-2.41-3.96-2.42 0-2.79 1.89-2.79 3.84V23H8.34V8.16z" />
    </svg>
  ),
  stackoverflow: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.36 20.2v-5.38h1.79V22H3v-7.18h1.8v5.38h12.56zM6.77 14.32l.37-1.76 8.79 1.85-.37 1.76-8.79-1.85zm1.16-4.21.76-1.62 8.14 3.78-.76 1.62-8.14-3.78zm2.26-3.99 1.15-1.38 6.9 5.76-1.15 1.38-6.9-5.76zM14.65 2l5.35 4.51-1.15 1.38L13.5 3.38 14.65 2zM6.42 18.41v-1.8h9.05v1.8H6.42z" />
    </svg>
  ),
  discord: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.32 4.37a19.8 19.8 0 00-4.89-1.52.07.07 0 00-.08.04c-.21.38-.44.87-.6 1.25-1.84-.27-3.67-.27-5.47 0-.16-.39-.4-.87-.61-1.25a.08.08 0 00-.08-.04c-1.71.3-3.35.81-4.89 1.52a.07.07 0 00-.03.03C.53 9.05-.32 13.58.1 18.06c0 .02.01.04.03.06a19.9 19.9 0 006 3.03.08.08 0 00.08-.03c.46-.63.87-1.3 1.22-2a.08.08 0 00-.04-.11 13.1 13.1 0 01-1.87-.89.08.08 0 01-.01-.13c.13-.09.25-.19.37-.29a.07.07 0 01.08-.01c3.93 1.8 8.18 1.8 12.06 0a.07.07 0 01.08.01c.12.1.24.2.37.29a.08.08 0 01-.01.13c-.6.35-1.22.64-1.87.88a.08.08 0 00-.04.12c.36.7.77 1.36 1.22 2a.08.08 0 00.08.02 19.84 19.84 0 006.03-3.03.08.08 0 00.03-.06c.5-5.18-.84-9.68-3.55-13.66a.06.06 0 00-.03-.03zM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42zm7.97 0c-1.18 0-2.15-1.08-2.15-2.42 0-1.33.95-2.42 2.15-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42z" />
    </svg>
  ),
  whatsapp: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.11 3.22 5.12 4.52.71.3 1.27.49 1.71.63.72.23 1.37.2 1.89.12.58-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35zM12.05 21.79h-.01a9.87 9.87 0 01-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 01-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.83 9.83 0 016.99 2.9 9.82 9.82 0 012.9 6.99c0 5.45-4.45 9.88-9.9 9.88zm8.42-18.3A11.8 11.8 0 0012.04 0C5.5 0 .16 5.33.16 11.89c0 2.1.55 4.14 1.59 5.94L.06 24l6.3-1.65a11.9 11.9 0 005.68 1.45h.01c6.55 0 11.89-5.33 11.89-11.89 0-3.18-1.24-6.16-3.47-8.42z" />
    </svg>
  ),
  email: (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="3"
        y="5"
        width="18"
        height="14"
        rx="2"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M3.5 6.5L12 13l8.5-6.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
};

const EXTERNALS: { icon: keyof typeof ICONS; href: string; label: string }[] = [
  { icon: "github", href: "https://github.com/nirgeier", label: "GitHub" },
  {
    icon: "linkedin",
    href: "https://www.linkedin.com/in/nirgeier/",
    label: "LinkedIn",
  },
  {
    icon: "stackoverflow",
    href: "https://stackoverflow.com/users/1755598/codewizard",
    label: "Stack Overflow",
  },
  { icon: "discord", href: "https://discord.gg/U6xW23Ss", label: "Discord" },
  { icon: "whatsapp", href: "https://wa.me/972548122310", label: "WhatsApp" },
  {
    icon: "email",
    href: "mailto:nirgeier@gmail.com",
    label: "Email nirgeier@gmail.com",
  },
];

/**
 * MkDocs-style top bar: colored CodeWizard logo + site name on the left,
 * the portal link and all social icons on the right. Course links live only
 * on the portal page, not in the header.
 */
export function Header() {
  return (
    <header className="topbar">
      <div className="wrap">
        <Link href="/" className="brand" aria-label="CodeWizard Academy portal">
          <span>
            CodeWizard Academy
            <small>by Nir Geier</small>
          </span>
        </Link>
        <Link
          href="/"
          className="brand-center"
          aria-label="CodeWizard Academy portal"
        >
          <Image
            src="/assets/images/codeWizard.png"
            alt="CodeWizard"
            width={175}
            height={48}
            className="brand-logo"
            unoptimized
            priority
          />
        </Link>
        <nav className="nav-icons" aria-label="Main">
          <Link href="/" className="portal-link">
            Portal
          </Link>
          {EXTERNALS.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target={s.href.startsWith("http") ? "_blank" : undefined}
              rel="noopener"
              className="icon-link"
              aria-label={s.label}
              title={s.label}
            >
              {ICONS[s.icon]}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
import Link from "next/link";

export default function LangSwitch({
  href,
  flag,
  label,
}: {
  href: string;
  flag: string;
  label: string;
}) {
  return (
    <Link className="lang-switch" href={href} aria-label={label}>
      <span className="flag" aria-hidden="true">
        {flag}
      </span>
      <span>{label}</span>
    </Link>
  );
}
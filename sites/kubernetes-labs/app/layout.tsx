import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@cw/shared/components/SiteHeader";
import { SiteFooter } from "@cw/shared/components/SiteFooter";

export const metadata: Metadata = {
  title: {
    default: "KubernetesLabs",
    template: "%s - KubernetesLabs",
  },
  description:
    "A collection of Kubernetes Labs for learning and practicing Kubernetes skills.",
  icons: { icon: "/assets/images/favicon.png" },
};

const NAV = [
  { label: "Home", href: "/" },
  { label: "Lessons", href: "/lessons" },
  { label: "Tasks", href: "/tasks" },
  { label: "GitHub", href: "https://github.com/nirgeier/KubernetesLabs", external: true },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" dir="ltr">
      <body>
        <SiteHeader
          badge="⎈"
          title="KubernetesLabs"
          subtitle="Hands-on Kubernetes labs"
          nav={NAV}
        />
        {children}
        <SiteFooter
          title="KubernetesLabs"
          tagline="A collection of Kubernetes Labs by Nir Geier - ©2021-2026"
        >
          <div className="footer-social">
            <a href="https://github.com/nirgeier" target="_blank" rel="noopener">GitHub</a> ·{" "}
            <a href="https://www.linkedin.com/in/nirgeier/" target="_blank" rel="noopener">LinkedIn</a> ·{" "}
            <a href="https://discord.gg/U6xW23Ss" target="_blank" rel="noopener">Discord</a> ·{" "}
            <a href="https://stackoverflow.com/users/1755598/codewizard" target="_blank" rel="noopener">Stack Overflow</a> ·{" "}
            <a href="https://wa.me/972548122310" target="_blank" rel="noopener">WhatsApp</a> ·{" "}
            <a href="mailto:nirgeier@gmail.com">nirgeier@gmail.com</a>
          </div>
        </SiteFooter>
      </body>
    </html>
  );
}

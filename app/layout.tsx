import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { asset } from "@/lib/asset";

export const metadata: Metadata = {
  title: {
    default: "CodeWizard Academy",
    template: "%s - CodeWizard Academy",
  },
  description:
    "Hands-on course sites by Nir Geier: Kubernetes Labs, Terraform Labs, AI/MCP on Kubernetes, Advanced GitHub Copilot, and Copilot Agent Enablement.",
  icons: { icon: asset("/assets/images/favicon.png") },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.gstatic.com" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css?family=Mulish:300,400,700,800|JetBrains+Mono:400,700&display=fallback"
        />
      </head>
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
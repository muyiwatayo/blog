import type { Metadata } from "next";
import type { ReactNode } from "react";
import { RevealInit } from "@/components/reveal";
import { ServiceWorkerRegistration } from "@/components/pwa";
import { NewNoteToast } from "@/components/new-note-toast";
import { PageTransition } from "@/components/page-transition";
import "../styles.css";
import "../design-refresh.css";
import "../substack.css";
import "../retro.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://quire-note.vercel.app"),
  title: {
    default: "Quire — Essays, poems and letters worth keeping",
    template: "%s · Quire",
  },
  description:
    "A reader-supported publication for essays, poems, stories, letters and birthday specials.",
  openGraph: {
    type: "website",
    siteName: "Quire",
    title: "Quire — Essays, poems and letters worth keeping",
    description:
      "A reader-supported publication for essays, poems, stories, letters and birthday specials.",
    images: ["/social-card.svg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Quire — Essays, poems and letters worth keeping",
    description:
      "A reader-supported publication for essays, poems, stories, letters and birthday specials.",
    images: ["/social-card.svg"],
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.webmanifest",
  other: {
    // Matches the status bar colour the native app uses, so the installed
    // PWA and the Android/iOS build open with the same indigo bar.
    "theme-color": "#4f46e5",
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "default",
    "apple-mobile-web-app-title": "Quire",
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..700&family=Inter:wght@400;500;600;700;800&family=Lora:ital,wght@0,400..700;1,400..700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <PageTransition>{children}</PageTransition>
        <RevealInit />
        <ServiceWorkerRegistration />
        <NewNoteToast />
      </body>
    </html>
  );
}

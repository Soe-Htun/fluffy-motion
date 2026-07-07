import type { Metadata, Viewport } from "next";
import SmoothScroll from "@/components/shared/SmoothScroll";
import "./globals.scss";

export const metadata: Metadata = {
  title: "Fluffy Friends — Adopt a Fluffy Friend",
  description:
    "An animation-heavy landing page clone. A cuddly on-chain collection of hand-crafted fluffy companions.",
};

export const viewport: Viewport = {
  themeColor: "#fdf1e5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}

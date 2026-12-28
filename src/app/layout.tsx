import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import localFont from "next/font/local";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { site } from "@/content/site";
import { preIntroScript } from "@/lib/intro";
import "@/styles/index.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-montserrat",
});

const montserratArabic = localFont({
  src: [
    { path: "../fonts/montserrat-arabic-300.woff2", weight: "300" },
    { path: "../fonts/montserrat-arabic-400.woff2", weight: "400" },
  ],
  variable: "--font-arabic",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: "%s · ATHAR" },
  description: site.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // the head script adds a class before React starts, hence suppressHydrationWarning
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${montserrat.variable} ${montserratArabic.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: preIntroScript }} />
      </head>
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}

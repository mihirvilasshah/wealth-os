import type { Metadata } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "WEALTHOS | Your wealth, in focus", template: "%s | WEALTHOS" },
  description: "Private, evidence-led personal wealth management.",
  robots: { index: false, follow: false }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body className="min-h-screen antialiased"><ThemeProvider>{children}</ThemeProvider></body></html>;
}

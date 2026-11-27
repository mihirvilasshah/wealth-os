"use client";

import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>{children}</NextThemesProvider>;
}

export function ThemeControls() {
  const { setTheme } = useTheme();
  return <div className="flex items-center gap-1" role="group" aria-label="Appearance">
    <Button variant="ghost" size="icon" aria-label="Use light theme" onClick={() => setTheme("light")}><Sun aria-hidden="true" /></Button>
    <Button variant="ghost" size="icon" aria-label="Use dark theme" onClick={() => setTheme("dark")}><Moon aria-hidden="true" /></Button>
    <Button variant="ghost" size="icon" aria-label="Use system theme" onClick={() => setTheme("system")}><Monitor aria-hidden="true" /></Button>
  </div>;
}

"use client"

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Palette, Sun, Moon, RotateCcw } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

function hexToHslValues(hex: string): string {
  hex = hex.replace(/^#/, '');
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

export function ThemeCustomizer() {
  const [isDark, setIsDark] = useState(false);
  const [primaryColor, setPrimaryColor] = useState("#4F46E5");
  const [bgColor, setBgColor] = useState("#F3F3FA");

  useEffect(() => {
    const theme = localStorage.getItem("theme");
    const savedPrimary = localStorage.getItem("primary-color");
    const savedBg = localStorage.getItem("bg-color");

    if (theme === "dark") {
      setIsDark(true);
      document.documentElement.classList.add("dark");
    }

    if (savedPrimary) {
      setPrimaryColor(savedPrimary);
      document.documentElement.style.setProperty("--primary", hexToHslValues(savedPrimary));
    }

    if (savedBg) {
      setBgColor(savedBg);
      document.documentElement.style.setProperty("--background", hexToHslValues(savedBg));
    }
  }, []);

  const toggleTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    if (newIsDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  const handleReset = () => {
    setPrimaryColor("#4F46E5");
    setBgColor("#F3F3FA");
    localStorage.removeItem("primary-color");
    localStorage.removeItem("bg-color");
    document.documentElement.style.removeProperty("--primary");
    document.documentElement.style.removeProperty("--background");
  };

  const updatePrimary = (hex: string) => {
    setPrimaryColor(hex);
    localStorage.setItem("primary-color", hex);
    document.documentElement.style.setProperty("--primary", hexToHslValues(hex));
  };

  const updateBg = (hex: string) => {
    setBgColor(hex);
    localStorage.setItem("bg-color", hex);
    document.documentElement.style.setProperty("--background", hexToHslValues(hex));
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full">
          <Palette className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline text-xl">Personalize Workspace</DialogTitle>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="flex items-center justify-between">
            <Label className="text-base">Appearance</Label>
            <Button variant="outline" size="sm" onClick={toggleTheme} className="gap-2">
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {isDark ? "Light Mode" : "Dark Mode"}
            </Button>
          </div>
          
          <div className="space-y-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="primary">Primary Color</Label>
              <div className="flex gap-3 items-center">
                <Input
                  id="primary"
                  type="color"
                  value={primaryColor}
                  onChange={(e) => updatePrimary(e.target.value)}
                  className="h-10 w-20 p-1 cursor-pointer"
                />
                <span className="text-xs font-mono uppercase text-muted-foreground">{primaryColor}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="bg">Background Color</Label>
              <div className="flex gap-3 items-center">
                <Input
                  id="bg"
                  type="color"
                  value={bgColor}
                  onChange={(e) => updateBg(e.target.value)}
                  className="h-10 w-20 p-1 cursor-pointer"
                />
                <span className="text-xs font-mono uppercase text-muted-foreground">{bgColor}</span>
              </div>
            </div>
          </div>
          
          <Button variant="secondary" onClick={handleReset} className="w-full gap-2">
            <RotateCcw className="h-4 w-4" /> Reset to Defaults
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

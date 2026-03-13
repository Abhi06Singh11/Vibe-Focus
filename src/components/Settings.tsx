
"use client"

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Settings as SettingsIcon, Moon, Sun, RotateCcw, Palette, Check } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";

export interface Preferences {
  soundAtEnd: boolean;
  soundLast10: boolean;
  countUp: boolean;
  showNotifications: boolean;
  // Theme Colors (Hex values)
  primaryColor: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
}

const DEFAULT_PREFS: Preferences = {
  soundAtEnd: true,
  soundLast10: false,
  countUp: false,
  showNotifications: true,
  primaryColor: "#3b82f6",
  bgColor: "#f9fafb",
  textColor: "#111827",
  accentColor: "#f3f4f6",
};

const PRESET_THEMES = [
  {
    name: "Default",
    colors: { primaryColor: "#3b82f6", bgColor: "#f9fafb", textColor: "#111827", accentColor: "#f3f4f6" }
  },
  {
    name: "Midnight",
    colors: { primaryColor: "#818cf8", bgColor: "#0f172a", textColor: "#f8fafc", accentColor: "#1e293b" }
  },
  {
    name: "Forest",
    colors: { primaryColor: "#10b981", bgColor: "#064e3b", textColor: "#ecfdf5", accentColor: "#065f46" }
  },
  {
    name: "Sunset",
    colors: { primaryColor: "#f43f5e", bgColor: "#fff1f2", textColor: "#4c0519", accentColor: "#ffe4e6" }
  },
  {
    name: "Space",
    colors: { primaryColor: "#c084fc", bgColor: "#1e1b4b", textColor: "#fafafa", accentColor: "#312e81" }
  }
];

// Helper to convert hex to HSL for ShadCN
function hexToHSL(hex: string): string {
  let r = 0, g = 0, b = 0;
  if (hex.length === 4) {
    r = parseInt(hex[1] + hex[1], 16);
    g = parseInt(hex[2] + hex[2], 16);
    b = parseInt(hex[3] + hex[3], 16);
  } else if (hex.length === 7) {
    r = parseInt(hex.substring(1, 3), 16);
    g = parseInt(hex.substring(3, 5), 16);
    b = parseInt(hex.substring(5, 7), 16);
  }
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s, l = (max + min) / 2;
  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return `${(h * 360).toFixed(1)} ${(s * 100).toFixed(1)}% ${(l * 100).toFixed(1)}%`;
}

export function Settings() {
  const [open, setOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFS);

  const applyTheme = useCallback((p: Preferences) => {
    const root = document.documentElement;
    root.style.setProperty("--primary", hexToHSL(p.primaryColor));
    root.style.setProperty("--background", hexToHSL(p.bgColor));
    root.style.setProperty("--foreground", hexToHSL(p.textColor));
    root.style.setProperty("--accent", hexToHSL(p.accentColor));
    root.style.setProperty("--card", hexToHSL(p.bgColor));
    root.style.setProperty("--card-foreground", hexToHSL(p.textColor));
    root.style.setProperty("--popover", hexToHSL(p.bgColor));
    root.style.setProperty("--popover-foreground", hexToHSL(p.textColor));
    root.style.setProperty("--secondary", hexToHSL(p.accentColor));
    root.style.setProperty("--secondary-foreground", hexToHSL(p.textColor));
    root.style.setProperty("--muted", hexToHSL(p.accentColor));
    root.style.setProperty("--muted-foreground", hexToHSL(p.textColor));
    root.style.setProperty("--border", hexToHSL(p.accentColor));
    root.style.setProperty("--input", hexToHSL(p.accentColor));
    root.style.setProperty("--ring", hexToHSL(p.primaryColor));
  }, []);

  useEffect(() => {
    const savedPrefs = localStorage.getItem("vibeFocusPrefs");
    if (savedPrefs) {
      const parsed = JSON.parse(savedPrefs);
      setPrefs(parsed);
      applyTheme(parsed);
    }

    const theme = localStorage.getItem('theme');
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    }
  }, [applyTheme]);

  const updatePref = (key: keyof Preferences, value: any) => {
    const newPrefs = { ...prefs, [key]: value };
    setPrefs(newPrefs);
    localStorage.setItem("vibeFocusPrefs", JSON.stringify(newPrefs));

    if (key === 'showNotifications' && value === true) {
      if ("Notification" in window && Notification.permission !== "granted") {
        Notification.requestPermission();
      }
    }

    // If it's a color property, apply it instantly
    if (['primaryColor', 'bgColor', 'textColor', 'accentColor'].includes(key)) {
      applyTheme(newPrefs);
    }
  };

  const applyPreset = (colors: Partial<Preferences>) => {
    const newPrefs = { ...prefs, ...colors };
    setPrefs(newPrefs);
    localStorage.setItem("vibeFocusPrefs", JSON.stringify(newPrefs));
    applyTheme(newPrefs);
  };

  const toggleTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    if (newIsDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const resetDefaults = () => {
    setPrefs(DEFAULT_PREFS);
    localStorage.setItem("vibeFocusPrefs", JSON.stringify(DEFAULT_PREFS));
    applyTheme(DEFAULT_PREFS);
    document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', 'light');
    setIsDark(false);
  };

  return (
    <div className="flex items-center gap-2">
      <Button variant="ghost" size="icon" onClick={toggleTheme} className="rounded-full h-10 w-10 hover:bg-primary/5">
        {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      </Button>
      
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 hover:bg-primary/5">
            <SettingsIcon className="h-5 w-5" />
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[480px] rounded-[2.5rem] p-0 overflow-hidden border-none shadow-3xl">
          <Tabs defaultValue="general" className="w-full">
            <div className="px-8 pt-8 pb-4">
              <DialogHeader>
                <DialogTitle className="font-headline text-3xl font-black mb-4">Settings</DialogTitle>
              </DialogHeader>
              <TabsList className="grid w-full grid-cols-2 rounded-xl bg-muted/50 p-1">
                <TabsTrigger value="general" className="rounded-lg font-black text-[10px] uppercase tracking-widest">General</TabsTrigger>
                <TabsTrigger value="theme" className="rounded-lg font-black text-[10px] uppercase tracking-widest">Appearance</TabsTrigger>
              </TabsList>
            </div>

            <ScrollArea className="max-h-[60vh] px-8 pb-8">
              <TabsContent value="general" className="mt-0 space-y-8 pb-4">
                <div className="space-y-4">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Audio Alerts</h3>
                  <Separator className="opacity-50" />
                  <div className="flex items-center justify-between">
                    <Label htmlFor="sound-end" className="text-sm font-bold">Session Complete Beep</Label>
                    <Switch 
                      id="sound-end" 
                      checked={prefs.soundAtEnd} 
                      onCheckedChange={(val) => updatePref('soundAtEnd', val)} 
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="sound-10" className="text-sm font-bold">Final 10 Seconds Tick</Label>
                    <Switch 
                      id="sound-10" 
                      checked={prefs.soundLast10} 
                      onCheckedChange={(val) => updatePref('soundLast10', val)} 
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Behavior</h3>
                  <Separator className="opacity-50" />
                  <div className="flex items-center justify-between">
                    <Label htmlFor="count-up" className="text-sm font-bold">Automatic Count-Up</Label>
                    <Switch 
                      id="count-up" 
                      checked={prefs.countUp} 
                      onCheckedChange={(val) => updatePref('countUp', val)} 
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="notify" className="text-sm font-bold">Desktop Notifications</Label>
                      <Switch 
                        id="notify" 
                        checked={prefs.showNotifications} 
                        onCheckedChange={(val) => updatePref('showNotifications', val)} 
                      />
                    </div>
                    <p className="text-[10px] text-muted-foreground font-medium leading-relaxed uppercase tracking-wider">
                      Alerts you when the timer ends in a background tab.
                    </p>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="theme" className="mt-0 space-y-8 pb-4">
                <div className="space-y-6">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Preset Themes</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {PRESET_THEMES.map((theme) => (
                      <Button
                        key={theme.name}
                        variant="outline"
                        onClick={() => applyPreset(theme.colors)}
                        className="h-auto py-3 px-2 flex flex-col gap-2 rounded-xl border-2 hover:bg-primary/5 transition-all"
                      >
                        <div className="flex gap-1">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: theme.colors.primaryColor }} />
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: theme.colors.bgColor }} />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-tighter">{theme.name}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Custom Colors</h3>
                  <Separator className="opacity-50" />
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Primary</Label>
                      <div className="flex gap-2">
                        <Input 
                          type="color" 
                          value={prefs.primaryColor} 
                          onChange={(e) => updatePref('primaryColor', e.target.value)}
                          className="w-10 h-10 p-1 rounded-lg bg-muted border-none cursor-pointer"
                        />
                        <Input 
                          value={prefs.primaryColor} 
                          onChange={(e) => updatePref('primaryColor', e.target.value)}
                          className="flex-1 font-mono text-xs font-bold uppercase"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Background</Label>
                      <div className="flex gap-2">
                        <Input 
                          type="color" 
                          value={prefs.bgColor} 
                          onChange={(e) => updatePref('bgColor', e.target.value)}
                          className="w-10 h-10 p-1 rounded-lg bg-muted border-none cursor-pointer"
                        />
                        <Input 
                          value={prefs.bgColor} 
                          onChange={(e) => updatePref('bgColor', e.target.value)}
                          className="flex-1 font-mono text-xs font-bold uppercase"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Text</Label>
                      <div className="flex gap-2">
                        <Input 
                          type="color" 
                          value={prefs.textColor} 
                          onChange={(e) => updatePref('textColor', e.target.value)}
                          className="w-10 h-10 p-1 rounded-lg bg-muted border-none cursor-pointer"
                        />
                        <Input 
                          value={prefs.textColor} 
                          onChange={(e) => updatePref('textColor', e.target.value)}
                          className="flex-1 font-mono text-xs font-bold uppercase"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Accent</Label>
                      <div className="flex gap-2">
                        <Input 
                          type="color" 
                          value={prefs.accentColor} 
                          onChange={(e) => updatePref('accentColor', e.target.value)}
                          className="w-10 h-10 p-1 rounded-lg bg-muted border-none cursor-pointer"
                        />
                        <Input 
                          value={prefs.accentColor} 
                          onChange={(e) => updatePref('accentColor', e.target.value)}
                          className="flex-1 font-mono text-xs font-bold uppercase"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </ScrollArea>

            <div className="p-8 bg-muted/20 border-t">
              <Button 
                variant="outline" 
                className="w-full rounded-2xl border-dashed border-2 hover:bg-destructive/5 hover:text-destructive hover:border-destructive/30 transition-all font-black uppercase tracking-[0.2em] text-[10px] h-14"
                onClick={resetDefaults}
              >
                <RotateCcw className="mr-2 h-4 w-4" /> Reset Workspace
              </Button>
            </div>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ScrollArea({ children, className }: { children: React.ReactNode, className?: string }) {
  return <div className={`overflow-y-auto ${className}`}>{children}</div>;
}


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
import { Settings as SettingsIcon, Moon, Sun, RotateCcw, Volume2, Music, Clock as ClockIcon } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export interface Preferences {
  soundAtEnd: boolean;
  soundLast10: boolean;
  notificationVolume: number;
  notificationTone: 'sine' | 'square' | 'triangle' | 'sawtooth';
  countUp: boolean;
  showNotifications: boolean;
  primaryColor: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
  fontFamily: string;
  fontSize: number;
  clockDisplay: 'time' | 'date' | 'dateTime';
}

const DEFAULT_PREFS: Preferences = {
  soundAtEnd: true,
  soundLast10: false,
  notificationVolume: 50,
  notificationTone: 'sine',
  countUp: false,
  showNotifications: true,
  primaryColor: "#3b82f6",
  bgColor: "#f9fafb",
  textColor: "#111827",
  accentColor: "#f3f4f6",
  fontFamily: "Inter",
  fontSize: 100,
  clockDisplay: 'time',
};

const FONT_OPTIONS = [
  { name: "Inter", value: "'Inter', sans-serif" },
  { name: "Space Grotesk", value: "'Space Grotesk', sans-serif" },
  { name: "Roboto", value: "'Roboto', sans-serif" },
  { name: "Montserrat", value: "'Montserrat', sans-serif" },
  { name: "System", value: "system-ui, sans-serif" },
];

const TONE_OPTIONS = [
  { name: "Classic (Sine)", value: "sine" },
  { name: "Retro (Square)", value: "square" },
  { name: "Soft (Triangle)", value: "triangle" },
  { name: "Sharp (Sawtooth)", value: "sawtooth" },
];

const CLOCK_OPTIONS = [
  { name: "Time Only", value: "time" },
  { name: "Date Only", value: "date" },
  { name: "Date + Time", value: "dateTime" },
];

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
  },
  {
    name: "Rose",
    colors: { primaryColor: "#e11d48", bgColor: "#fff1f2", textColor: "#881337", accentColor: "#fecdd3" }
  }
];

function hexToHSL(hex: string): string {
  if (!hex || typeof hex !== 'string' || !hex.startsWith('#')) return "0 0% 0%";
  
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

  const applyTheme = useCallback((p: Preferences, dark: boolean) => {
    const root = document.documentElement;
    
    // Check if we are using defaults or a custom theme
    const isDefaultColors = 
      p.primaryColor === DEFAULT_PREFS.primaryColor &&
      p.bgColor === DEFAULT_PREFS.bgColor &&
      p.textColor === DEFAULT_PREFS.textColor &&
      p.accentColor === DEFAULT_PREFS.accentColor;

    if (isDefaultColors) {
      // Clear inline style overrides to allow .dark class in globals.css to work correctly
      const propsToClear = [
        "--primary", "--background", "--foreground", "--accent", 
        "--card", "--popover", "--card-foreground", "--popover-foreground",
        "--secondary-foreground", "--muted-foreground", "--secondary",
        "--muted", "--border", "--input", "--ring"
      ];
      propsToClear.forEach(prop => root.style.removeProperty(prop));
    } else {
      // Apply custom styles as inline overrides
      if (p.primaryColor) root.style.setProperty("--primary", hexToHSL(p.primaryColor));
      if (p.bgColor) root.style.setProperty("--background", hexToHSL(p.bgColor));
      if (p.textColor) root.style.setProperty("--foreground", hexToHSL(p.textColor));
      if (p.accentColor) root.style.setProperty("--accent", hexToHSL(p.accentColor));
      
      if (p.bgColor) {
        root.style.setProperty("--card", hexToHSL(p.bgColor));
        root.style.setProperty("--popover", hexToHSL(p.bgColor));
      }
      if (p.textColor) {
        root.style.setProperty("--card-foreground", hexToHSL(p.textColor));
        root.style.setProperty("--popover-foreground", hexToHSL(p.textColor));
        root.style.setProperty("--secondary-foreground", hexToHSL(p.textColor));
        root.style.setProperty("--muted-foreground", hexToHSL(p.textColor));
      }
      if (p.accentColor) {
        root.style.setProperty("--secondary", hexToHSL(p.accentColor));
        root.style.setProperty("--muted", hexToHSL(p.accentColor));
        root.style.setProperty("--border", hexToHSL(p.accentColor));
        root.style.setProperty("--input", hexToHSL(p.accentColor));
      }
      if (p.primaryColor) {
        root.style.setProperty("--ring", hexToHSL(p.primaryColor));
      }
    }

    const selectedFont = FONT_OPTIONS.find(f => f.name === p.fontFamily)?.value || DEFAULT_PREFS.fontFamily;
    root.style.setProperty("--font-body", selectedFont);
    root.style.fontSize = `${p.fontSize}%`;
  }, []);

  useEffect(() => {
    const savedPrefs = localStorage.getItem("vibeFocusPrefs");
    let currentPrefs = DEFAULT_PREFS;
    if (savedPrefs) {
      try {
        const parsed = JSON.parse(savedPrefs);
        currentPrefs = { ...DEFAULT_PREFS, ...parsed };
        setPrefs(currentPrefs);
      } catch (e) {
        console.error("Failed to parse prefs", e);
      }
    }

    const savedTheme = localStorage.getItem('theme');
    const darkModeActive = savedTheme === 'dark';
    setIsDark(darkModeActive);
    
    if (darkModeActive) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    applyTheme(currentPrefs, darkModeActive);
  }, [applyTheme]);

  const updatePref = (key: keyof Preferences, value: any) => {
    const newPrefs = { ...prefs, [key]: value };
    setPrefs(newPrefs);
    localStorage.setItem("vibeFocusPrefs", JSON.stringify(newPrefs));
    window.dispatchEvent(new Event('storage')); 

    if (key === 'showNotifications' && value === true) {
      if ("Notification" in window && Notification.permission !== "granted") {
        Notification.requestPermission();
      }
    }

    applyTheme(newPrefs, isDark);
  };

  const applyPreset = (colors: Partial<Preferences>) => {
    const newPrefs = { ...prefs, ...colors };
    setPrefs(newPrefs);
    localStorage.setItem("vibeFocusPrefs", JSON.stringify(newPrefs));
    applyTheme(newPrefs, isDark);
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
    // Re-apply current prefs to ensure variables match theme state
    applyTheme(prefs, newIsDark);
  };

  const resetDefaults = () => {
    setPrefs(DEFAULT_PREFS);
    localStorage.setItem("vibeFocusPrefs", JSON.stringify(DEFAULT_PREFS));
    applyTheme(DEFAULT_PREFS, false);
    document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', 'light');
    setIsDark(false);
    window.dispatchEvent(new Event('storage'));
  };

  return (
    <div className="flex items-center gap-3">
      <Button 
        variant="outline" 
        size="icon" 
        onClick={toggleTheme} 
        className="rounded-xl h-10 w-12 border-2 border-primary/20 bg-card hover:bg-primary/5 hover:border-primary/50 transition-all shadow-sm group active:scale-95"
        title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      >
        {isDark ? (
          <Sun className="h-5 w-5 text-yellow-500 animate-in zoom-in-50 duration-300" />
        ) : (
          <Moon className="h-5 w-5 text-primary animate-in zoom-in-50 duration-300" />
        )}
      </Button>
      
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 border-2 border-transparent hover:border-primary/20 hover:bg-primary/5 transition-all">
            <SettingsIcon className="h-5 w-5" />
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[520px] rounded-[2.5rem] p-0 overflow-hidden border-2 shadow-3xl bg-background">
          <Tabs defaultValue="general" className="w-full h-full flex flex-col">
            <div className="px-8 pt-8 pb-4 bg-muted/40 border-b-2">
              <DialogHeader>
                <DialogTitle className="font-headline text-3xl font-black mb-4">Settings</DialogTitle>
              </DialogHeader>
              <TabsList className="grid w-full grid-cols-2 rounded-xl bg-muted/60 p-1.5 shadow-inner border-2">
                <TabsTrigger value="general" className="rounded-lg font-black text-[10px] uppercase tracking-widest data-[state=active]:shadow-md data-[state=active]:bg-background">General</TabsTrigger>
                <TabsTrigger value="theme" className="rounded-lg font-black text-[10px] uppercase tracking-widest data-[state=active]:shadow-md data-[state=active]:bg-background">Appearance</TabsTrigger>
              </TabsList>
            </div>

            <ScrollArea className="flex-1 max-h-[65vh]">
              <div className="px-8 py-6 space-y-0">
                <TabsContent value="general" className="mt-0 space-y-8 animate-in fade-in duration-300">
                  <section className="space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-1.5 h-4 bg-primary rounded-full" />
                      <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-foreground/80">Display Options</h3>
                    </div>
                    <Card className="border-2 bg-muted/20 shadow-none border-dashed">
                      <CardContent className="p-5 space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 mb-1">
                            <ClockIcon className="h-4 w-4 text-muted-foreground" />
                            <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Clock Display Mode</Label>
                          </div>
                          <Select value={prefs.clockDisplay} onValueChange={(val: any) => updatePref('clockDisplay', val)}>
                            <SelectTrigger className="h-12 rounded-xl bg-background border-2 shadow-sm font-bold">
                              <SelectValue placeholder="Select Display Mode" />
                            </SelectTrigger>
                            <SelectContent className="border-2 shadow-xl">
                              {CLOCK_OPTIONS.map(opt => (
                                <SelectItem key={opt.value} value={opt.value} className="font-bold">
                                  {opt.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </CardContent>
                    </Card>
                  </section>

                  <section className="space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-1.5 h-4 bg-primary rounded-full" />
                      <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-foreground/80">Sound Notifications</h3>
                    </div>
                    <Card className="border-2 bg-muted/20 shadow-none border-dashed">
                      <CardContent className="p-5 space-y-6">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="sound-end" className="text-sm font-bold">Enable Alert Sounds</Label>
                          <Switch 
                            id="sound-end" 
                            checked={prefs.soundAtEnd} 
                            onCheckedChange={(val) => updatePref('soundAtEnd', val)} 
                          />
                        </div>
                        
                        <Separator className="bg-border/50" />
                        
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Volume2 className="h-4 w-4 text-muted-foreground" />
                              <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Volume</Label>
                            </div>
                            <span className="text-xs font-black text-primary">{prefs.notificationVolume}%</span>
                          </div>
                          <Slider 
                            value={[prefs.notificationVolume]} 
                            onValueChange={([val]) => updatePref('notificationVolume', val)} 
                            min={0} 
                            max={100} 
                            step={5}
                            className="py-2"
                          />
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-2 mb-1">
                            <Music className="h-4 w-4 text-muted-foreground" />
                            <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Notification Tone</Label>
                          </div>
                          <Select value={prefs.notificationTone} onValueChange={(val: any) => updatePref('notificationTone', val)}>
                            <SelectTrigger className="h-12 rounded-xl bg-background border-2 shadow-sm font-bold">
                              <SelectValue placeholder="Select Tone" />
                            </SelectTrigger>
                            <SelectContent className="border-2 shadow-xl">
                              {TONE_OPTIONS.map(tone => (
                                <SelectItem key={tone.value} value={tone.value} className="font-bold">
                                  {tone.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </CardContent>
                    </Card>
                  </section>

                  <section className="space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-1.5 h-4 bg-primary rounded-full" />
                      <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-foreground/80">Behavior</h3>
                    </div>
                    <Card className="border-2 bg-muted/20 shadow-none border-dashed">
                      <CardContent className="p-5 space-y-4">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="count-up" className="text-sm font-bold">Automatic Count-Up</Label>
                          <Switch 
                            id="count-up" 
                            checked={prefs.countUp} 
                            onCheckedChange={(val) => updatePref('countUp', val)} 
                          />
                        </div>
                        <Separator className="bg-border/50" />
                        <div className="flex items-center justify-between">
                          <Label htmlFor="notify" className="text-sm font-bold">Desktop Notifications</Label>
                          <Switch 
                            id="notify" 
                            checked={prefs.showNotifications} 
                            onCheckedChange={(val) => updatePref('showNotifications', val)} 
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </section>
                </TabsContent>

                <TabsContent value="theme" className="mt-0 space-y-8 animate-in fade-in duration-300">
                  <section className="space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-1.5 h-4 bg-primary rounded-full" />
                      <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-foreground/80">Typography</h3>
                    </div>
                    <Card className="border-2 bg-muted/20 shadow-none border-dashed">
                      <CardContent className="p-5 space-y-6">
                        <div className="space-y-2">
                          <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Font Family</Label>
                          <Select value={prefs.fontFamily} onValueChange={(val) => updatePref('fontFamily', val)}>
                            <SelectTrigger className="h-12 rounded-xl bg-background border-2 shadow-sm font-bold">
                              <SelectValue placeholder="Select Font" />
                            </SelectTrigger>
                            <SelectContent className="border-2 shadow-xl">
                              {FONT_OPTIONS.map(font => (
                                <SelectItem key={font.name} value={font.name} style={{ fontFamily: font.value }} className="font-bold">
                                  {font.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Text Size</Label>
                            <span className="text-xs font-black text-primary">{prefs.fontSize}%</span>
                          </div>
                          <Slider 
                            value={[prefs.fontSize]} 
                            onValueChange={([val]) => updatePref('fontSize', val)} 
                            min={80} 
                            max={120} 
                            step={5}
                            className="py-2"
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </section>

                  <section className="space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-1.5 h-4 bg-primary rounded-full" />
                      <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-foreground/80">Preset Themes</h3>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {PRESET_THEMES.map((theme) => (
                        <Button
                          key={theme.name}
                          variant="outline"
                          onClick={() => applyPreset(theme.colors)}
                          className={`h-auto py-4 px-2 flex flex-col gap-2 rounded-xl border-2 hover:border-primary/50 hover:bg-primary/10 transition-all shadow-md group ${prefs.primaryColor === theme.colors.primaryColor ? 'border-primary ring-2 ring-primary/20' : 'border-muted'}`}
                        >
                          <div className="flex gap-1.5">
                            <div className="w-5 h-5 rounded-full border-2 shadow-sm" style={{ backgroundColor: theme.colors.primaryColor }} />
                            <div className="w-5 h-5 rounded-full border-2 shadow-sm" style={{ backgroundColor: theme.colors.bgColor }} />
                          </div>
                          <span className="text-[10px] font-black uppercase tracking-tighter">{theme.name}</span>
                        </Button>
                      ))}
                    </div>
                  </section>

                  <section className="space-y-4 pb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-1.5 h-4 bg-primary rounded-full" />
                      <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-foreground/80">Custom Colors</h3>
                    </div>
                    <Card className="border-2 bg-muted/20 shadow-none border-dashed">
                      <CardContent className="p-5">
                        <div className="grid grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Primary</Label>
                            <div className="flex gap-2">
                              <Input 
                                type="color" 
                                value={prefs.primaryColor || DEFAULT_PREFS.primaryColor} 
                                onChange={(e) => updatePref('primaryColor', e.target.value)}
                                className="w-11 h-11 p-1 rounded-lg bg-background border-2 cursor-pointer shadow-sm"
                              />
                              <Input 
                                value={prefs.primaryColor || DEFAULT_PREFS.primaryColor} 
                                onChange={(e) => updatePref('primaryColor', e.target.value)}
                                className="flex-1 font-mono text-xs font-bold uppercase h-11 border-2"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Background</Label>
                            <div className="flex gap-2">
                              <Input 
                                type="color" 
                                value={prefs.bgColor || DEFAULT_PREFS.bgColor} 
                                onChange={(e) => updatePref('bgColor', e.target.value)}
                                className="w-11 h-11 p-1 rounded-lg bg-background border-2 cursor-pointer shadow-sm"
                              />
                              <Input 
                                value={prefs.bgColor || DEFAULT_PREFS.bgColor} 
                                onChange={(e) => updatePref('bgColor', e.target.value)}
                                className="flex-1 font-mono text-xs font-bold uppercase h-11 border-2"
                              />
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </section>
                </TabsContent>
              </div>
            </ScrollArea>

            <div className="p-8 bg-muted/50 border-t-2 flex gap-4 mt-auto">
              <Button 
                variant="outline" 
                className="flex-1 rounded-2xl border-dashed border-2 hover:bg-destructive/10 hover:text-destructive hover:border-destructive transition-all font-black uppercase tracking-[0.2em] text-[10px] h-14 shadow-md"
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

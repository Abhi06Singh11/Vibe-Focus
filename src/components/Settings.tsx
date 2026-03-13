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
import { Settings as SettingsIcon, Moon, Sun, RotateCcw } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

export interface Preferences {
  soundAtEnd: boolean;
  soundLast10: boolean;
  countUp: boolean;
  showNotifications: boolean;
  primaryColor: string;
  bgColor: string;
}

const DEFAULT_PREFS: Preferences = {
  soundAtEnd: true,
  soundLast10: false,
  countUp: false,
  showNotifications: true,
  primaryColor: "221.2 83.2% 53.3%", // HSL for default blue
  bgColor: "0 0% 98%", // HSL for default light
};

export function Settings() {
  const [open, setOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFS);

  useEffect(() => {
    const savedPrefs = localStorage.getItem("vibeFocusPrefs");
    if (savedPrefs) {
      setPrefs(JSON.parse(savedPrefs));
    }

    const theme = localStorage.getItem('theme');
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    }
  }, []);

  const updatePref = (key: keyof Preferences, value: any) => {
    const newPrefs = { ...prefs, [key]: value };
    setPrefs(newPrefs);
    localStorage.setItem("vibeFocusPrefs", JSON.stringify(newPrefs));

    if (key === 'showNotifications' && value === true) {
      if ("Notification" in window && Notification.permission !== "granted") {
        Notification.requestPermission();
      }
    }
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
    // Reset theme to light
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
        <DialogContent className="sm:max-w-[425px] rounded-[2rem] p-8">
          <DialogHeader>
            <DialogTitle className="font-headline text-4xl font-black mb-6">Preferences</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-8">
            <div className="space-y-4">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Play Sounds</h3>
              <Separator className="opacity-50" />
              <div className="flex items-center justify-between">
                <Label htmlFor="sound-end" className="text-sm font-medium">When the timer ends</Label>
                <Switch 
                  id="sound-end" 
                  checked={prefs.soundAtEnd} 
                  onCheckedChange={(val) => updatePref('soundAtEnd', val)} 
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="sound-10" className="text-sm font-medium">At each of the 10 last seconds</Label>
                <Switch 
                  id="sound-10" 
                  checked={prefs.soundLast10} 
                  onCheckedChange={(val) => updatePref('soundLast10', val)} 
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">When Time is Up</h3>
              <Separator className="opacity-50" />
              <div className="flex items-center justify-between">
                <Label htmlFor="count-up" className="text-sm font-medium">Count up</Label>
                <Switch 
                  id="count-up" 
                  checked={prefs.countUp} 
                  onCheckedChange={(val) => updatePref('countUp', val)} 
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="notify" className="text-sm font-medium">Show notifications</Label>
                  <Switch 
                    id="notify" 
                    checked={prefs.showNotifications} 
                    onCheckedChange={(val) => updatePref('showNotifications', val)} 
                  />
                </div>
                <p className="text-[10px] text-muted-foreground font-medium leading-relaxed">
                  Show a notification when the timer ends in an inactive browser tab.
                </p>
              </div>
            </div>

            <Button 
              variant="outline" 
              className="w-full rounded-xl border-dashed border-2 hover:bg-destructive/5 hover:text-destructive hover:border-destructive/30 transition-all font-black uppercase tracking-widest text-[10px] h-12"
              onClick={resetDefaults}
            >
              <RotateCcw className="mr-2 h-4 w-4" /> Reset to Default
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

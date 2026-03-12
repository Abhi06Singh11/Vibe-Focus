"use client"

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Play, Pause, RotateCcw, Monitor, MonitorOff, Maximize, Brain, Coffee, ChevronUp, ChevronDown, Timer, Coffee as CoffeeIcon } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

interface FocusTimerProps {
  isFocusMode: boolean;
  onToggleFocusMode: (reason?: string) => void;
}

type TimerMode = 'work' | 'break';

export function FocusTimer({ isFocusMode, onToggleFocusMode }: FocusTimerProps) {
  const [workMinutes, setWorkMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [mode, setMode] = useState<TimerMode>('work');
  const [remaining, setRemaining] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [isWakeLocked, setIsWakeLocked] = useState(false);
  const [focusReason, setFocusReason] = useState("");
  const [activeReason, setActiveReason] = useState<string | null>(null);
  
  const wakeLockRef = useRef<any>(null);

  const currentTotal = (mode === 'work' ? workMinutes : breakMinutes) * 60;
  const progress = currentTotal > 0 ? (remaining / currentTotal) * 100 : 0;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  useEffect(() => {
    const saved = localStorage.getItem("vibeFocusSessions");
    if (saved) setSessions(parseInt(saved));
  }, []);

  const toggleWakeLock = async () => {
    if (typeof window === 'undefined' || !('wakeLock' in navigator)) {
      toast({
        title: "Not Supported",
        description: "Wake Lock is not supported in this browser.",
        variant: "destructive"
      });
      return;
    }

    try {
      if (!isWakeLocked) {
        wakeLockRef.current = await (navigator as any).wakeLock.request('screen');
        setIsWakeLocked(true);
        toast({ title: "Wake Lock Enabled", description: "Screen will stay awake." });
      } else {
        if (wakeLockRef.current) {
          await wakeLockRef.current.release();
          wakeLockRef.current = null;
        }
        setIsWakeLocked(false);
        toast({ title: "Wake Lock Disabled" });
      }
    } catch (err: any) {
      console.warn("WakeLock Error:", err.message);
      setIsWakeLocked(false);
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && remaining > 0) {
      interval = setInterval(() => {
        setRemaining((prev) => prev - 1);
      }, 1000);
    } else if (remaining === 0 && isActive) {
      setIsActive(false);
      
      const audio = new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg");
      audio.play().catch(() => {});

      if (mode === 'work') {
        const newSessionsCount = sessions + 1;
        setSessions(newSessionsCount);
        localStorage.setItem("vibeFocusSessions", newSessionsCount.toString());
        
        toast({ title: "Session Complete!", description: "Starting break session." });
        setMode('break');
        setRemaining(breakMinutes * 60);
        setIsActive(true);
      } else {
        toast({ title: "Break Finished!", description: "Ready to focus again?" });
        setMode('work');
        setRemaining(workMinutes * 60);
      }
    }
    return () => clearInterval(interval);
  }, [isActive, remaining, sessions, mode, workMinutes, breakMinutes]);

  const handleStart = () => {
    if (remaining <= 0) setRemaining(currentTotal);
    setIsActive(true);
  };

  const handlePause = () => setIsActive(false);

  const handleReset = () => {
    setIsActive(false);
    setRemaining(currentTotal);
  };

  const handleSwitchMode = (newMode: TimerMode) => {
    setIsActive(false);
    setMode(newMode);
    setRemaining((newMode === 'work' ? workMinutes : breakMinutes) * 60);
  };

  const adjustMinutes = (amount: number) => {
    const target = mode === 'work' ? workMinutes : breakMinutes;
    const newVal = Math.max(1, target + amount);
    if (mode === 'work') setWorkMinutes(newVal); else setBreakMinutes(newVal);
    if (!isActive) setRemaining(newVal * 60);
    else setRemaining(prev => Math.max(0, prev + (amount * 60)));
  };

  const handleEnterFocus = () => {
    setActiveReason(focusReason || "Focused Work");
    onToggleFocusMode(focusReason);
    if (!isActive) handleStart();
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <Card className={`overflow-hidden transition-all duration-700 ${isFocusMode ? 'border-none shadow-none bg-transparent h-full' : 'border shadow-2xl bg-card rounded-[3.5rem]'}`}>
      <CardContent className={`flex flex-col items-center transition-all duration-700 ${isFocusMode ? 'p-0 h-full justify-center gap-16' : 'p-12 md:p-20 gap-16'}`}>
        
        {isFocusMode && (
          <div className="flex flex-col items-center gap-6 animate-in fade-in slide-in-from-top-6 duration-1000">
            <div className="flex items-center gap-3 px-10 py-4 rounded-full bg-primary/10 border border-primary/20 backdrop-blur-sm">
              {mode === 'work' ? <Brain className="h-6 w-6 text-primary" /> : <CoffeeIcon className="h-6 w-6 text-secondary" />}
              <span className="font-black uppercase tracking-[0.4em] text-[10px] text-primary">
                {mode === 'work' ? 'Deep Focus Session' : 'Scheduled Break'}
              </span>
            </div>
            {mode === 'work' && activeReason && (
              <h2 className="text-4xl font-black text-foreground tracking-tighter text-center px-8 opacity-90">
                {activeReason}
              </h2>
            )}
          </div>
        )}

        {!isFocusMode && (
          <div className="text-center space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="font-headline text-6xl font-black tracking-tighter text-primary">Vibe Focus</h1>
            <p className="text-muted-foreground text-xs font-bold opacity-60 uppercase tracking-[0.4em]">
              Precision Productivity Workspace
            </p>
          </div>
        )}

        <div className="relative flex items-center justify-center">
          <svg className={`${isFocusMode ? 'w-[32rem] h-[32rem]' : 'w-80 h-80'} -rotate-90 transition-all duration-1000`}>
            <circle
              cx={isFocusMode ? "256" : "160"}
              cy={isFocusMode ? "256" : "160"}
              r={isFocusMode ? radius * 4 : radius * 2.5}
              stroke="currentColor"
              strokeWidth={isFocusMode ? "2" : "8"}
              fill="transparent"
              className="text-muted/10"
            />
            <circle
              cx={isFocusMode ? "256" : "160"}
              cy={isFocusMode ? "256" : "160"}
              r={isFocusMode ? radius * 4 : radius * 2.5}
              stroke="currentColor"
              strokeWidth={isFocusMode ? "2" : "8"}
              fill="transparent"
              strokeDasharray={circumference * (isFocusMode ? 4 : 2.5)}
              style={{ strokeDashoffset: strokeDashoffset * (isFocusMode ? 4 : 2.5) }}
              className={`${mode === 'work' ? 'text-primary' : 'text-secondary'} transition-all duration-300 ease-linear`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`font-headline ${isFocusMode ? 'text-9xl' : 'text-7xl'} font-black tabular-nums tracking-tighter transition-all`}>
              {formatTime(remaining)}
            </span>
            {isFocusMode && (
               <div className="flex items-center gap-10 mt-8 animate-in fade-in">
                  <Button variant="ghost" size="icon" onClick={() => adjustMinutes(-1)} className="rounded-full h-12 w-12 hover:bg-primary/5">
                    <ChevronDown className="h-6 w-6" />
                  </Button>
                  <span className="text-[9px] font-black text-muted-foreground/40 uppercase tracking-[0.3em]">Adjust Session</span>
                  <Button variant="ghost" size="icon" onClick={() => adjustMinutes(1)} className="rounded-full h-12 w-12 hover:bg-primary/5">
                    <ChevronUp className="h-6 w-6" />
                  </Button>
               </div>
            )}
          </div>
        </div>

        <div className="flex flex-col items-center gap-10 w-full max-w-2xl">
          {!isFocusMode && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 w-full animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-100">
              <div className="space-y-4">
                <Label className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-1">
                  <Timer className="h-3 w-3" /> Focus Duration
                </Label>
                <div className="flex items-center gap-3 bg-muted/30 p-2 rounded-3xl border border-border/50">
                  <Button variant="ghost" size="icon" onClick={() => { setWorkMinutes(m => Math.max(1, m - 1)); if(mode==='work') setRemaining(Math.max(1, workMinutes - 1) * 60); }} className="rounded-2xl h-12 w-12">
                    <ChevronDown className="h-5 w-5" />
                  </Button>
                  <Input 
                    type="number" 
                    value={workMinutes} 
                    onChange={(e) => { const v = parseInt(e.target.value) || 1; setWorkMinutes(v); if(mode==='work') setRemaining(v*60); }}
                    className="border-none bg-transparent text-center font-black text-xl h-12 shadow-none focus-visible:ring-0"
                  />
                  <Button variant="ghost" size="icon" onClick={() => { setWorkMinutes(m => m + 1); if(mode==='work') setRemaining((workMinutes + 1) * 60); }} className="rounded-2xl h-12 w-12">
                    <ChevronUp className="h-5 w-5" />
                  </Button>
                </div>
              </div>
              <div className="space-y-4">
                <Label className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-1">
                  <CoffeeIcon className="h-3 w-3" /> Break Duration
                </Label>
                <div className="flex items-center gap-3 bg-muted/30 p-2 rounded-3xl border border-border/50">
                  <Button variant="ghost" size="icon" onClick={() => { setBreakMinutes(m => Math.max(1, m - 1)); if(mode==='break') setRemaining(Math.max(1, breakMinutes - 1) * 60); }} className="rounded-2xl h-12 w-12">
                    <ChevronDown className="h-5 w-5" />
                  </Button>
                  <Input 
                    type="number" 
                    value={breakMinutes} 
                    onChange={(e) => { const v = parseInt(e.target.value) || 1; setBreakMinutes(v); if(mode==='break') setRemaining(v*60); }}
                    className="border-none bg-transparent text-center font-black text-xl h-12 shadow-none focus-visible:ring-0"
                  />
                  <Button variant="ghost" size="icon" onClick={() => { setBreakMinutes(m => m + 1); if(mode==='break') setRemaining((breakMinutes + 1) * 60); }} className="rounded-2xl h-12 w-12">
                    <ChevronUp className="h-5 w-5" />
                  </Button>
                </div>
              </div>
              <div className="sm:col-span-2 space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-1">Current Objective (Optional)</Label>
                <Input 
                  placeholder="e.g. Completing Project Dashboard" 
                  value={focusReason} 
                  onChange={(e) => setFocusReason(e.target.value)} 
                  className="h-16 text-sm font-bold rounded-3xl bg-muted/30 border-none px-8"
                />
              </div>
            </div>
          )}

          <div className="flex flex-col items-center gap-8 w-full">
            <div className="flex items-center gap-4 w-full">
              {!isActive ? (
                <Button onClick={handleStart} className="flex-1 h-20 text-xl font-black rounded-[2rem] shadow-xl hover:scale-[1.02] transition-all" variant="default">
                  <Play className="mr-4 h-8 w-8 fill-current" /> START SESSION
                </Button>
              ) : (
                <Button onClick={handlePause} className="flex-1 h-20 text-xl font-black rounded-[2rem] shadow-xl hover:scale-[1.02] transition-all" variant="secondary">
                  <Pause className="mr-4 h-8 w-8 fill-current" /> PAUSE
                </Button>
              )}
              <Button onClick={handleReset} variant="outline" size="icon" className="h-20 w-20 shrink-0 rounded-[2rem] border-2 hover:bg-muted/30">
                <RotateCcw className="h-8 w-8" />
              </Button>
            </div>

            {isFocusMode && (
               <div className="flex gap-4 w-full animate-in fade-in slide-in-from-bottom-4 duration-700">
                  <Button variant={mode === 'work' ? 'default' : 'outline'} onClick={() => handleSwitchMode('work')} className="flex-1 rounded-2xl h-16 font-black tracking-[0.2em] text-[10px]">WORK MODE</Button>
                  <Button variant={mode === 'break' ? 'default' : 'outline'} onClick={() => handleSwitchMode('break')} className="flex-1 rounded-2xl h-16 font-black tracking-[0.2em] text-[10px]">BREAK MODE</Button>
               </div>
            )}

            {!isFocusMode ? (
              <Button onClick={handleEnterFocus} variant="outline" className="w-full h-16 rounded-[2rem] border-primary/20 hover:bg-primary/5 font-black uppercase tracking-[0.3em] text-[10px]">
                <Maximize className="mr-4 h-5 w-5 text-primary" /> ENTER DEEP FOCUS
              </Button>
            ) : (
              <Button onClick={() => onToggleFocusMode()} variant="ghost" className="w-full text-muted-foreground/60 hover:text-foreground font-black uppercase tracking-[0.4em] text-[9px] transition-all">
                EXIT FOCUS MODE
              </Button>
            )}
          </div>

          <div className="flex items-center gap-8 text-[10px] font-black text-muted-foreground/40 bg-muted/20 px-10 py-4 rounded-full uppercase tracking-[0.3em] animate-in fade-in">
            SESSIONS COMPLETED: <span className="text-primary">{sessions}</span>
            <div className="h-4 w-px bg-muted-foreground/10" />
            <button onClick={toggleWakeLock} className="flex items-center gap-3 hover:text-primary transition-colors">
              {isWakeLocked ? <Monitor className="h-4 w-4" /> : <MonitorOff className="h-4 w-4" />}
              WAKE LOCK: {isWakeLocked ? "ON" : "OFF"}
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

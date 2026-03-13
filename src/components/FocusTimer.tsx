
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
  onToggleFocusMode: () => void;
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
        toast({ title: "Wake ON", description: "Screen will stay awake." });
      } else {
        if (wakeLockRef.current) {
          await wakeLockRef.current.release();
          wakeLockRef.current = null;
        }
        setIsWakeLocked(false);
        toast({ title: "Wake OFF" });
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
        
        toast({ title: "Focus Complete!", description: "Starting break." });
        setMode('break');
        setRemaining(breakMinutes * 60);
        setIsActive(true);
      } else {
        toast({ title: "Break Finished!", description: "Ready to focus?" });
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

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <Card className={`overflow-hidden transition-all duration-700 ${isFocusMode ? 'border-none shadow-none bg-transparent h-full' : 'border shadow-2xl bg-card rounded-[2.5rem]'}`}>
      <CardContent className={`flex flex-col items-center transition-all duration-700 ${isFocusMode ? 'p-0 h-full justify-center gap-12' : 'p-10 gap-8'}`}>
        
        {!isFocusMode && (
          <Button 
            onClick={toggleWakeLock} 
            variant={isWakeLocked ? "default" : "outline"}
            className={`w-40 h-40 rounded-full border-4 font-black transition-all hover:scale-105 active:scale-95 shadow-xl ${isWakeLocked ? 'bg-primary border-primary' : 'border-primary text-primary'}`}
          >
            {isWakeLocked ? "WAKE ON" : "WAKE SCREEN"}
          </Button>
        )}

        {isFocusMode && (
          <div className="flex flex-col items-center gap-4 animate-in fade-in slide-in-from-top-6 duration-1000">
            <div className="flex items-center gap-2 px-6 py-2 rounded-full bg-primary/10 border border-primary/20 backdrop-blur-md">
              {mode === 'work' ? <Brain className="h-4 w-4 text-primary" /> : <CoffeeIcon className="h-4 w-4 text-secondary" />}
              <span className="font-black uppercase tracking-[0.3em] text-[10px] text-primary">
                {mode === 'work' ? 'Deep Work' : 'Break Time'}
              </span>
            </div>
          </div>
        )}

        <div className="relative flex items-center justify-center">
          <svg className={`${isFocusMode ? 'w-[24rem] h-[24rem]' : 'w-64 h-64'} -rotate-90 transition-all duration-1000`}>
            <circle
              cx={isFocusMode ? "192" : "128"}
              cy={isFocusMode ? "192" : "128"}
              r={isFocusMode ? radius * 3.2 : radius * 2.1}
              stroke="currentColor"
              strokeWidth={isFocusMode ? "4" : "8"}
              fill="transparent"
              className="text-muted/10"
            />
            <circle
              cx={isFocusMode ? "192" : "128"}
              cy={isFocusMode ? "192" : "128"}
              r={isFocusMode ? radius * 3.2 : radius * 2.1}
              stroke="currentColor"
              strokeWidth={isFocusMode ? "4" : "8"}
              fill="transparent"
              strokeDasharray={circumference * (isFocusMode ? 3.2 : 2.1)}
              style={{ strokeDashoffset: strokeDashoffset * (isFocusMode ? 3.2 : 2.1) }}
              className={`${mode === 'work' ? 'text-primary' : 'text-secondary'} transition-all duration-300 ease-linear`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`font-headline ${isFocusMode ? 'text-9xl' : 'text-6xl'} font-black tabular-nums tracking-tighter transition-all`}>
              {formatTime(remaining)}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-6 w-full max-w-sm">
          {!isFocusMode && (
            <div className="grid grid-cols-2 gap-4 w-full animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Work (Min)</Label>
                <Input 
                  type="number" 
                  value={workMinutes} 
                  onChange={(e) => { const v = Math.max(1, parseInt(e.target.value) || 1); setWorkMinutes(v); if(mode==='work') setRemaining(v*60); }}
                  className="bg-muted/30 border-none font-black text-center h-12 rounded-xl text-lg"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Break (Min)</Label>
                <Input 
                  type="number" 
                  value={breakMinutes} 
                  onChange={(e) => { const v = Math.max(1, parseInt(e.target.value) || 1); setBreakMinutes(v); if(mode==='break') setRemaining(v*60); }}
                  className="bg-muted/30 border-none font-black text-center h-12 rounded-xl text-lg"
                />
              </div>
            </div>
          )}

          <div className="flex flex-col items-center gap-4 w-full">
            <div className="flex items-center gap-2 w-full">
              {!isActive ? (
                <Button onClick={handleStart} className="flex-1 h-14 text-sm font-black rounded-xl shadow-lg hover:scale-[1.02] transition-all bg-primary" variant="default">
                  <Play className="mr-2 h-5 w-5 fill-current" /> START
                </Button>
              ) : (
                <Button onClick={handlePause} className="flex-1 h-14 text-sm font-black rounded-xl shadow-lg hover:scale-[1.02] transition-all bg-secondary text-secondary-foreground" variant="secondary">
                  <Pause className="mr-2 h-5 w-5 fill-current" /> PAUSE
                </Button>
              )}
              <Button onClick={handleReset} variant="outline" size="icon" className="h-14 w-14 shrink-0 rounded-xl border-2 hover:bg-muted/40 transition-all">
                <RotateCcw className="h-5 w-5" />
              </Button>
            </div>

            {!isFocusMode ? (
              <Button onClick={onToggleFocusMode} variant="ghost" className="w-full h-12 rounded-xl border-2 border-dashed border-primary/30 hover:bg-primary/5 font-black uppercase tracking-widest text-[10px]">
                <Maximize className="mr-2 h-4 w-4" /> Focus Mode
              </Button>
            ) : (
              <div className="flex flex-col items-center gap-4 w-full">
                <div className="flex gap-2 w-full">
                  <Button variant={mode === 'work' ? 'default' : 'outline'} onClick={() => handleSwitchMode('work')} className="flex-1 rounded-xl h-10 font-black text-[10px] tracking-widest">WORK</Button>
                  <Button variant={mode === 'break' ? 'default' : 'outline'} onClick={() => handleSwitchMode('break')} className="flex-1 rounded-xl h-10 font-black text-[10px] tracking-widest">BREAK</Button>
                </div>
                <Button onClick={onToggleFocusMode} variant="ghost" className="text-muted-foreground hover:text-foreground font-black uppercase tracking-[0.3em] text-[10px] py-4">
                  Exit Session
                </Button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 text-[10px] font-black text-muted-foreground/60 bg-muted/20 px-6 py-3 rounded-full uppercase tracking-widest animate-in fade-in">
            SESSIONS: <span className="text-primary">{sessions}</span>
            <div className="h-3 w-px bg-muted-foreground/20" />
            <div className="flex items-center gap-1.5">
              {isWakeLocked ? <Monitor className="h-3 w-3 text-primary" /> : <MonitorOff className="h-3 w-3" />}
              {isWakeLocked ? "WAKE ON" : "WAKE OFF"}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

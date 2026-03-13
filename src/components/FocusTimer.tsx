"use client"

import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Play, Pause, RotateCcw, Monitor, MonitorOff, Maximize, Brain, Coffee as CoffeeIcon, Repeat } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Preferences } from "./Settings";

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
  const [isCountingUp, setIsCountingUp] = useState(false);
  
  // Loop Mode States
  const [isLoopMode, setIsLoopMode] = useState(false);
  const [totalGoalMinutes, setTotalGoalMinutes] = useState(60);
  const [totalElapsedFocus, setTotalElapsedFocus] = useState(0); // in seconds
  
  const wakeLockRef = useRef<any>(null);
  const prefsRef = useRef<Preferences | null>(null);

  const currentTotal = (mode === 'work' ? workMinutes : breakMinutes) * 60;
  
  const progress = isCountingUp ? 100 : (currentTotal > 0 ? (remaining / currentTotal) * 100 : 0);
  
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  useEffect(() => {
    const saved = localStorage.getItem("vibeFocusSessions");
    if (saved) setSessions(parseInt(saved));
    
    const savedPrefs = localStorage.getItem("vibeFocusPrefs");
    if (savedPrefs) prefsRef.current = JSON.parse(savedPrefs);
  }, []);

  const playNotificationSound = useCallback((freq = 440) => {
    try {
      const prefs = prefsRef.current;
      if (!prefs || !prefs.soundAtEnd) return;

      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = freq;
      oscillator.type = prefs.notificationTone || "sine";

      const volume = (prefs.notificationVolume || 50) / 100;

      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.1 * volume, audioContext.currentTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.5);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (e) {
      console.warn("Audio Context error", e);
    }
  }, []);

  const showNotification = useCallback((msg: string) => {
    if (document.hidden && prefsRef.current?.showNotifications && Notification.permission === "granted") {
      new Notification("Focus Session Update", {
        body: msg,
        icon: "https://picsum.photos/seed/focus/128/128"
      });
    }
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
        toast({ title: "Wake Locked", description: "Screen will stay awake." });
      } else {
        if (wakeLockRef.current) {
          await wakeLockRef.current.release();
          wakeLockRef.current = null;
        }
        setIsWakeLocked(false);
        toast({ title: "Wake Released" });
      }
    } catch (err: any) {
      console.warn("WakeLock Error:", err.message);
      setIsWakeLocked(false);
    }
  };

  const handleSessionComplete = useCallback(() => {
    if (mode === 'work') {
      const newSessionsCount = sessions + 1;
      setSessions(newSessionsCount);
      localStorage.setItem("vibeFocusSessions", newSessionsCount.toString());
      
      if (isLoopMode) {
        setTotalElapsedFocus(prev => prev + (workMinutes * 60));
      }

      if (isLoopMode && (totalElapsedFocus + (workMinutes * 60)) >= (totalGoalMinutes * 60)) {
        setIsActive(false);
        toast({ title: "Goal Achieved!", description: "Total focus duration completed." });
        playNotificationSound(1046.50); 
        return;
      }

      toast({ title: "Focus Complete!", description: "Take a break." });
      showNotification("Time to take a break.");
      setMode('break');
      setRemaining(breakMinutes * 60);
      playNotificationSound(880); 
    } else {
      toast({ title: "Break Finished!", description: "Ready to work?" });
      showNotification("Break finished! Ready to focus?");
      setMode('work');
      setRemaining(workMinutes * 60);
      playNotificationSound(1318.51); 
    }
  }, [mode, sessions, isLoopMode, workMinutes, breakMinutes, totalElapsedFocus, totalGoalMinutes, playNotificationSound, showNotification]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive) {
      interval = setInterval(() => {
        if (isCountingUp) {
          setRemaining(prev => prev + 1);
        } else {
          if (remaining > 0) {
            setRemaining(prev => prev - 1);
            if (remaining <= 10 && remaining > 1 && prefsRef.current?.soundLast10) {
              playNotificationSound(330);
            }
          } else {
            if (prefsRef.current?.countUp && !isLoopMode) {
              setIsCountingUp(true);
              setRemaining(1);
              toast({ title: "Time's up!", description: "Counting up now." });
              playNotificationSound(440);
            } else {
              handleSessionComplete();
            }
          }
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, remaining, isCountingUp, handleSessionComplete, isLoopMode, playNotificationSound]);

  const handleStart = () => setIsActive(true);
  const handlePause = () => setIsActive(false);
  const handleReset = () => {
    setIsActive(false);
    setIsCountingUp(false);
    setRemaining(currentTotal);
    setTotalElapsedFocus(0);
  };

  const handleSwitchMode = (newMode: TimerMode) => {
    setIsActive(false);
    setIsCountingUp(false);
    setMode(newMode);
    setRemaining((newMode === 'work' ? workMinutes : breakMinutes) * 60);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <Card className={`relative overflow-hidden transition-all duration-700 ${isFocusMode ? 'border-none shadow-none bg-transparent h-full' : 'border-2 shadow-xl bg-card rounded-[2rem] w-full max-w-[420px]'}`}>
      
      {!isFocusMode && (
        <div className="absolute top-4 right-4 z-10">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border-2 shadow-sm transition-all duration-300 ${isWakeLocked ? 'bg-primary border-primary text-primary-foreground' : 'bg-muted/50 border-muted text-muted-foreground'}`}>
            <Label htmlFor="wake-toggle" className="text-[9px] font-black uppercase tracking-widest cursor-pointer">Wake Lock</Label>
            <Switch 
              id="wake-toggle"
              checked={isWakeLocked}
              onCheckedChange={toggleWakeLock}
              className="scale-[0.7]"
            />
          </div>
        </div>
      )}

      <CardContent className={`flex flex-col items-center transition-all duration-700 ${isFocusMode ? 'p-0 h-full justify-center gap-12' : 'p-8 pt-12 gap-6'}`}>
        
        <div className="flex flex-col items-center gap-3 animate-in fade-in duration-1000">
          <div className={`flex items-center gap-2 px-5 py-1.5 rounded-full border-2 backdrop-blur-md transition-colors ${mode === 'work' ? 'bg-primary/10 border-primary/30 text-primary' : 'bg-secondary/20 border-secondary/40 text-secondary-foreground'}`}>
            {mode === 'work' ? <Brain className="h-3.5 w-3.5" /> : <CoffeeIcon className="h-3.5 w-3.5" />}
            <span className="font-black uppercase tracking-[0.2em] text-[9px]">
              {mode === 'work' ? (isCountingUp ? 'Overtime' : 'Deep Work') : 'Break Time'}
            </span>
          </div>
          
          {isLoopMode && (
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-accent/30 border-2 border-accent/50 text-accent-foreground shadow-sm">
              <Repeat className="h-3 w-3" />
              <span className="text-[8px] font-black uppercase tracking-widest">
                Loop: {Math.floor(totalElapsedFocus / 60)} / {totalGoalMinutes}m
              </span>
            </div>
          )}
        </div>

        <div className="relative flex items-center justify-center">
          <svg className={`${isFocusMode ? 'w-[20rem] h-[20rem]' : 'w-48 h-48'} -rotate-90 transition-all duration-1000`}>
            <circle
              cx={isFocusMode ? "160" : "96"}
              cy={isFocusMode ? "160" : "96"}
              r={isFocusMode ? radius * 2.8 : radius * 1.6}
              stroke="currentColor"
              strokeWidth={isFocusMode ? "4" : "8"}
              fill="transparent"
              className="text-muted/20"
            />
            <circle
              cx={isFocusMode ? "160" : "96"}
              cy={isFocusMode ? "160" : "96"}
              r={isFocusMode ? radius * 2.8 : radius * 1.6}
              stroke="currentColor"
              strokeWidth={isFocusMode ? "4" : "8"}
              fill="transparent"
              strokeDasharray={circumference * (isFocusMode ? 2.8 : 1.6)}
              style={{ 
                strokeDashoffset: strokeDashoffset * (isFocusMode ? 2.8 : 1.6),
                transition: isActive ? 'stroke-dashoffset 1s linear' : 'stroke-dashoffset 0.5s ease-out'
              }}
              className={`${mode === 'work' ? (isCountingUp ? 'text-destructive' : 'text-primary') : 'text-secondary'} transition-all`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`font-headline ${isFocusMode ? 'text-8xl' : 'text-5xl'} font-black tabular-nums tracking-tighter transition-all ${isCountingUp ? 'text-destructive animate-pulse' : ''}`}>
              {formatTime(remaining)}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4 w-full max-w-[280px]">
          {!isFocusMode && (
            <div className="flex flex-col gap-4 w-full animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="flex items-center justify-between bg-muted/30 p-3 rounded-xl border-2 border-dashed border-primary/20 shadow-inner">
                <div className="space-y-0.5">
                  <Label htmlFor="loop-toggle" className="text-xs font-black flex items-center gap-1.5">
                    <Repeat className="h-3.5 w-3.5" /> LOOP MODE
                  </Label>
                  <p className="text-[8px] text-muted-foreground uppercase font-bold tracking-widest">Auto-repeat cycles</p>
                </div>
                <Switch id="loop-toggle" checked={isLoopMode} onCheckedChange={setIsLoopMode} className="scale-[0.8]" />
              </div>

              <div className={`grid ${isLoopMode ? 'grid-cols-3' : 'grid-cols-2'} gap-3 transition-all duration-500`}>
                <div className="space-y-1">
                  <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Focus</Label>
                  <Input 
                    type="number" 
                    value={workMinutes} 
                    onChange={(e) => { const v = Math.max(1, parseInt(e.target.value) || 1); setWorkMinutes(v); if(mode==='work') setRemaining(v*60); }}
                    className="bg-muted/40 border-2 font-black text-center h-10 rounded-lg text-sm focus-visible:ring-1 focus-visible:ring-primary shadow-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Break</Label>
                  <Input 
                    type="number" 
                    value={breakMinutes} 
                    onChange={(e) => { const v = Math.max(1, parseInt(e.target.value) || 1); setBreakMinutes(v); if(mode==='break') setRemaining(v*60); }}
                    className="bg-muted/40 border-2 font-black text-center h-10 rounded-lg text-sm focus-visible:ring-1 focus-visible:ring-primary shadow-sm"
                  />
                </div>
                {isLoopMode && (
                  <div className="space-y-1 animate-in slide-in-from-right-2 fade-in">
                    <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Goal</Label>
                    <Input 
                      type="number" 
                      value={totalGoalMinutes} 
                      onChange={(e) => setTotalGoalMinutes(Math.max(1, parseInt(e.target.value) || 1))}
                      className="bg-primary/5 border-2 border-primary/20 text-primary font-black text-center h-10 rounded-lg text-sm focus-visible:ring-1 focus-visible:ring-primary shadow-sm"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-col items-center gap-3 w-full">
            <div className="flex items-center gap-2 w-full">
              {!isActive ? (
                <Button onClick={handleStart} className="flex-1 h-12 text-xs font-black rounded-xl shadow-lg hover:scale-[1.02] transition-all bg-primary border-2 border-primary/50" variant="default">
                  <Play className="mr-2 h-4 w-4 fill-current" /> START
                </Button>
              ) : (
                <Button onClick={handlePause} className="flex-1 h-12 text-xs font-black rounded-xl shadow-lg hover:scale-[1.02] transition-all bg-secondary text-secondary-foreground border-2" variant="secondary">
                  <Pause className="mr-2 h-4 w-4 fill-current" /> PAUSE
                </Button>
              )}
              <Button onClick={handleReset} variant="outline" size="icon" className="h-12 w-12 shrink-0 rounded-xl border-2 hover:bg-muted/60 transition-all shadow-md">
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>

            {!isFocusMode ? (
              <Button onClick={onToggleFocusMode} variant="ghost" className="w-full h-10 rounded-lg border-2 border-dashed border-primary/40 hover:bg-primary/5 font-black uppercase tracking-widest text-[9px] shadow-sm">
                <Maximize className="mr-2 h-3.5 w-3.5" /> Focus Mode
              </Button>
            ) : (
              <Button onClick={onToggleFocusMode} variant="ghost" className="text-muted-foreground hover:text-foreground font-black uppercase tracking-[0.3em] text-[9px] py-2">
                Exit Session
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

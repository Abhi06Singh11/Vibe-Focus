"use client"

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Play, Pause, RotateCcw, Monitor, MonitorOff, Maximize, Brain, Coffee, ChevronUp, ChevronDown } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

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
  const [isDialogOpen, setIsDialogOpen] = useState(false);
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
        description: "Wake Lock API is not supported in this browser.",
        variant: "destructive"
      });
      return;
    }

    try {
      if (!isWakeLocked) {
        wakeLockRef.current = await (navigator as any).wakeLock.request('screen');
        setIsWakeLocked(true);
        toast({
          title: "Wake Lock ON",
          description: "Screen will stay awake during focus session."
        });
      } else {
        if (wakeLockRef.current) {
          await wakeLockRef.current.release();
          wakeLockRef.current = null;
        }
        setIsWakeLocked(false);
        toast({
          title: "Wake Lock OFF",
          description: "Screen will sleep normally."
        });
      }
    } catch (err: any) {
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
      
      if (mode === 'work') {
        const newSessions = sessions + 1;
        setSessions(newSessions);
        localStorage.setItem("vibeFocusSessions", newSessions.toString());
        toast({ title: "Work Session Over!", description: "Time for a scheduled break." });
        setMode('break');
        setRemaining(breakMinutes * 60);
      } else {
        toast({ title: "Break Over!", description: "Ready to focus again?" });
        setMode('work');
        setRemaining(workMinutes * 60);
      }
    }
    return () => clearInterval(interval);
  }, [isActive, remaining, sessions, mode, workMinutes, breakMinutes]);

  const handleStart = () => {
    if (remaining === 0) setRemaining(currentTotal);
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
    if (mode === 'work') {
      const newVal = Math.max(1, workMinutes + amount);
      setWorkMinutes(newVal);
      if (!isActive) setRemaining(newVal * 60);
      else setRemaining(prev => Math.max(0, prev + (amount * 60)));
    } else {
      const newVal = Math.max(1, breakMinutes + amount);
      setBreakMinutes(newVal);
      if (!isActive) setRemaining(newVal * 60);
      else setRemaining(prev => Math.max(0, prev + (amount * 60)));
    }
  };

  const handleEnterFocus = () => {
    setActiveReason(focusReason || "Deep Work Session");
    onToggleFocusMode(focusReason);
    setIsDialogOpen(false);
    setFocusReason("");
    if (!isActive) handleStart();
  };

  const handleExitFocus = () => {
    onToggleFocusMode();
    setActiveReason(null);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className={`flex flex-col items-center gap-8 w-full ${isFocusMode ? 'py-12 h-full justify-center' : ''}`}>
      
      {isFocusMode && (
        <div className="flex flex-col items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="flex items-center gap-3 px-6 py-2 rounded-full bg-primary/10 border border-primary/20">
            {mode === 'work' ? <Brain className="h-5 w-5 text-primary" /> : <Coffee className="h-5 w-5 text-secondary" />}
            <span className="font-bold uppercase tracking-widest text-xs text-primary">
              {mode === 'work' ? 'Focus Session' : 'Break Time'}
            </span>
          </div>
          {mode === 'work' && activeReason && (
            <h2 className="text-xl font-bold text-foreground/80 tracking-tight text-center max-w-md">
              "{activeReason}"
            </h2>
          )}
        </div>
      )}

      <div className="relative flex items-center justify-center">
        <svg className={`${isFocusMode ? 'w-96 h-96' : 'w-64 h-64'} -rotate-90 transition-all duration-700`}>
          <circle
            cx={isFocusMode ? "192" : "128"}
            cy={isFocusMode ? "192" : "128"}
            r={isFocusMode ? radius * 3 : radius * 2}
            stroke="currentColor"
            strokeWidth={isFocusMode ? "6" : "8"}
            fill="transparent"
            className="text-muted/30"
          />
          <circle
            cx={isFocusMode ? "192" : "128"}
            cy={isFocusMode ? "192" : "128"}
            r={isFocusMode ? radius * 3 : radius * 2}
            stroke="currentColor"
            strokeWidth={isFocusMode ? "6" : "8"}
            fill="transparent"
            strokeDasharray={circumference * (isFocusMode ? 3 : 2)}
            style={{ strokeDashoffset: strokeDashoffset * (isFocusMode ? 3 : 2) }}
            className={`${mode === 'work' ? 'text-primary' : 'text-secondary'} transition-all duration-300 ease-linear`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
          <span className={`font-headline ${isFocusMode ? 'text-8xl' : 'text-5xl'} font-bold tabular-nums transition-all`}>
            {formatTime(remaining)}
          </span>
          {isFocusMode && (
             <div className="flex items-center gap-4 mt-4 animate-in fade-in slide-in-from-bottom-2">
                <Button variant="ghost" size="icon" onClick={() => adjustMinutes(-1)} className="rounded-full h-8 w-8 hover:bg-primary/10">
                  <ChevronDown className="h-4 w-4" />
                </Button>
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-tighter">Adjust Time</span>
                <Button variant="ghost" size="icon" onClick={() => adjustMinutes(1)} className="rounded-full h-8 w-8 hover:bg-primary/10">
                  <ChevronUp className="h-4 w-4" />
                </Button>
             </div>
          )}
          {!isFocusMode && (
            <span className="text-sm text-muted-foreground uppercase tracking-widest font-bold opacity-50">
              Remaining
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col items-center gap-6 w-full max-sm:px-4">
        {!isFocusMode && (
          <div className="flex items-center gap-4 w-full max-w-sm">
            <div className="flex-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Focus Minutes</label>
              <Input
                type="number"
                value={workMinutes}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  if (isNaN(val)) return;
                  setWorkMinutes(val);
                  if (!isActive && mode === 'work') setRemaining(val * 60);
                }}
                min={1}
                max={180}
                className="mt-1 h-12 text-lg font-bold"
              />
            </div>
            <Button
              variant={isWakeLocked ? "secondary" : "outline"}
              size="icon"
              className="mt-5 shrink-0 h-12 w-12 rounded-xl"
              onClick={toggleWakeLock}
              title="Keep screen awake"
            >
              {isWakeLocked ? <Monitor className="h-5 w-5" /> : <MonitorOff className="h-5 w-5" />}
            </Button>
          </div>
        )}

        <div className="flex items-center gap-2 w-full max-w-sm">
          {!isActive ? (
            <Button onClick={handleStart} className="flex-1 py-7 text-lg rounded-2xl shadow-lg hover:shadow-xl transition-all" variant="default">
              <Play className="mr-2 h-6 w-6" /> Start
            </Button>
          ) : (
            <Button onClick={handlePause} className="flex-1 py-7 text-lg rounded-2xl shadow-lg hover:shadow-xl transition-all" variant="secondary">
              <Pause className="mr-2 h-6 w-6" /> Pause
            </Button>
          )}
          <Button onClick={handleReset} variant="outline" size="icon" className="h-14 w-14 shrink-0 rounded-2xl">
            <RotateCcw className="h-6 w-6" />
          </Button>
        </div>

        {isFocusMode && (
           <div className="flex gap-2 w-full max-w-sm">
              <Button 
                variant={mode === 'work' ? 'default' : 'outline'} 
                onClick={() => handleSwitchMode('work')}
                className="flex-1 rounded-xl h-12"
              >
                Focus
              </Button>
              <Button 
                variant={mode === 'break' ? 'default' : 'outline'} 
                onClick={() => handleSwitchMode('break')}
                className="flex-1 rounded-xl h-12"
              >
                Break
              </Button>
           </div>
        )}

        <div className="flex flex-col gap-3 w-full max-w-sm">
          {!isFocusMode ? (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full py-6 rounded-2xl border-primary/20 hover:bg-primary/5 group">
                  <Maximize className="mr-2 h-5 w-5 text-primary group-hover:scale-110 transition-transform" /> Enter Focus Mode
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle className="font-headline text-2xl">Configure Session</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="reason" className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Focus Goal (Optional)</Label>
                    <Input 
                      id="reason" 
                      placeholder="e.g., Finishing the design system" 
                      value={focusReason}
                      onChange={(e) => setFocusReason(e.target.value)}
                      className="h-12"
                      onKeyDown={(e) => e.key === 'Enter' && handleEnterFocus()}
                    />
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-1 space-y-2">
                      <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Work (Min)</Label>
                      <Input 
                        type="number" 
                        value={workMinutes} 
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 1;
                          setWorkMinutes(val);
                          if (mode === 'work') setRemaining(val * 60);
                        }}
                        className="h-10 font-bold"
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Break (Min)</Label>
                      <Input 
                        type="number" 
                        value={breakMinutes} 
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 1;
                          setBreakMinutes(val);
                          if (mode === 'break') setRemaining(val * 60);
                        }}
                        className="h-10 font-bold"
                      />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Focus Mode enters full-screen. You can adjust time on the fly using the +/- buttons.
                  </p>
                </div>
                <DialogFooter>
                  <Button onClick={handleEnterFocus} className="w-full py-6 text-lg rounded-xl">
                    Start Focused Session
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          ) : (
            <Button onClick={handleExitFocus} variant="ghost" className="w-full text-muted-foreground hover:text-foreground">
              Exit Focus Mode
            </Button>
          )}
        </div>

        <div className="text-[10px] font-bold text-muted-foreground mt-2 bg-muted/50 px-6 py-2 rounded-full uppercase tracking-widest">
          Sessions Completed: <span className="text-primary">{sessions}</span>
        </div>
      </div>
    </div>
  );
}

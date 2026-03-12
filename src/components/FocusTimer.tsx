"use client"

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Play, Pause, RotateCcw, Monitor, MonitorOff } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export function FocusTimer() {
  const [minutesInput, setMinutesInput] = useState(25);
  const [remaining, setRemaining] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [isWakeLocked, setIsWakeLocked] = useState(false);
  const wakeLockRef = useRef<any>(null);

  const total = minutesInput * 60;
  const progress = total > 0 ? (remaining / total) * 100 : 0;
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
      if (err.name === 'NotAllowedError') {
        toast({
          title: "Permission Disallowed",
          description: "Wake Lock is disabled by your browser's security policy or environment.",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Wake Lock Error",
          description: "Could not activate Screen Wake Lock.",
          variant: "destructive"
        });
      }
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
      const newSessions = sessions + 1;
      setSessions(newSessions);
      localStorage.setItem("vibeFocusSessions", newSessions.toString());
      toast({ title: "Time Up!", description: "Session complete! Take a break." });
      
      if (wakeLockRef.current) {
        wakeLockRef.current.release().then(() => {
          wakeLockRef.current = null;
          setIsWakeLocked(false);
        }).catch(() => {
          setIsWakeLocked(false);
        });
      }
    }
    return () => clearInterval(interval);
  }, [isActive, remaining, sessions]);

  const handleStart = () => {
    if (remaining === 0) setRemaining(minutesInput * 60);
    setIsActive(true);
  };

  const handlePause = () => setIsActive(false);

  const handleReset = () => {
    setIsActive(false);
    setRemaining(minutesInput * 60);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center gap-8 w-full">
      <div className="relative flex items-center justify-center">
        <svg className="w-64 h-64 -rotate-90">
          <circle
            cx="128"
            cy="128"
            r={radius * 2}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-muted"
          />
          <circle
            cx="128"
            cy="128"
            r={radius * 2}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference * 2}
            style={{ strokeDashoffset: strokeDashoffset * 2 }}
            className="text-primary transition-all duration-300 ease-linear"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
          <span className="font-headline text-5xl font-bold tabular-nums">
            {formatTime(remaining)}
          </span>
          <span className="text-sm text-muted-foreground uppercase tracking-wider font-medium">
            Remaining
          </span>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 w-full max-sm:px-4">
        <div className="flex items-center gap-4 w-full max-w-sm">
          <div className="flex-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase ml-1">Focus Minutes</label>
            <Input
              type="number"
              value={minutesInput}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                if (isNaN(val)) return;
                setMinutesInput(val);
                if (!isActive) setRemaining(val * 60);
              }}
              min={1}
              max={180}
              className="mt-1"
            />
          </div>
          <Button
            variant={isWakeLocked ? "secondary" : "outline"}
            size="icon"
            className="mt-5 shrink-0"
            onClick={toggleWakeLock}
            title="Keep screen awake"
          >
            {isWakeLocked ? <Monitor className="h-4 w-4" /> : <MonitorOff className="h-4 w-4" />}
          </Button>
        </div>

        <div className="flex items-center gap-2 w-full max-w-sm">
          {!isActive ? (
            <Button onClick={handleStart} className="flex-1 py-6 text-lg" variant="default">
              <Play className="mr-2 h-5 w-5" /> Start
            </Button>
          ) : (
            <Button onClick={handlePause} className="flex-1 py-6 text-lg" variant="secondary">
              <Pause className="mr-2 h-5 w-5" /> Pause
            </Button>
          )}
          <Button onClick={handleReset} variant="outline" size="icon" className="h-12 w-12 shrink-0">
            <RotateCcw className="h-5 w-5" />
          </Button>
        </div>

        <div className="text-sm font-medium text-muted-foreground mt-2 bg-muted/50 px-4 py-2 rounded-full">
          Completed Today: <span className="text-primary font-bold">{sessions}</span>
        </div>
      </div>
    </div>
  );
}

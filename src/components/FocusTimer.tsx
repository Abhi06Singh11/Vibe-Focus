"use client"

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Play, Pause, RotateCcw, Monitor, MonitorOff, Maximize, Brain, Coffee, ChevronUp, ChevronDown, CheckCircle2, Plus, Trash2, Timer, Coffee as CoffeeIcon } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";

interface FocusTimerProps {
  isFocusMode: boolean;
  onToggleFocusMode: (reason?: string) => void;
}

type TimerMode = 'work' | 'break';

interface Task {
  id: string;
  text: string;
  completed: boolean;
}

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
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskText, setNewTaskText] = useState("");
  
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
        toast({ title: "Wake Lock ON", description: "Screen will stay awake during focus session." });
      } else {
        if (wakeLockRef.current) {
          await wakeLockRef.current.release();
          wakeLockRef.current = null;
        }
        setIsWakeLocked(false);
        toast({ title: "Wake Lock OFF", description: "Screen will sleep normally." });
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
      
      const audio = new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg");
      audio.play().catch(() => {});

      if (mode === 'work') {
        const newSessionsCount = sessions + 1;
        setSessions(newSessionsCount);
        localStorage.setItem("vibeFocusSessions", newSessionsCount.toString());
        
        // Log to history
        const history = JSON.parse(localStorage.getItem("vibeFocusSessionHistory") || "[]");
        history.push({
          timestamp: Date.now(),
          duration: workMinutes,
          reason: activeReason || "Focused Work"
        });
        localStorage.setItem("vibeFocusSessionHistory", JSON.stringify(history));

        toast({ title: "Session Complete!", description: "Taking a scheduled break now." });
        setMode('break');
        setRemaining(breakMinutes * 60);
        setIsActive(true); // Auto start break
      } else {
        toast({ title: "Break Over!", description: "Back to the grind?" });
        setMode('work');
        setRemaining(workMinutes * 60);
      }
    }
    return () => clearInterval(interval);
  }, [isActive, remaining, sessions, mode, workMinutes, breakMinutes, activeReason]);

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
    setActiveReason(focusReason || "Deep Work Session");
    onToggleFocusMode(focusReason);
    if (!isActive) handleStart();
  };

  const addTask = () => {
    if (!newTaskText.trim()) return;
    setTasks([...tasks, { id: Date.now().toString(), text: newTaskText, completed: false }]);
    setNewTaskText("");
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const removeTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <Card className={`overflow-hidden transition-all duration-700 ${isFocusMode ? 'border-none shadow-none bg-transparent h-full' : 'border shadow-2xl bg-card rounded-[3.5rem]'}`}>
      <CardContent className={`flex flex-col items-center transition-all duration-700 ${isFocusMode ? 'p-0 h-full justify-center gap-12' : 'p-10 md:p-16 gap-12'}`}>
        
        {isFocusMode && (
          <div className="flex flex-col items-center gap-6 animate-in fade-in slide-in-from-top-6 duration-1000">
            <div className="flex items-center gap-3 px-8 py-3 rounded-full bg-primary/10 border border-primary/20 backdrop-blur-sm">
              {mode === 'work' ? <Brain className="h-6 w-6 text-primary" /> : <CoffeeIcon className="h-6 w-6 text-secondary" />}
              <span className="font-black uppercase tracking-[0.3em] text-xs text-primary">
                {mode === 'work' ? 'Deep Work' : 'Break Time'}
              </span>
            </div>
            {mode === 'work' && activeReason && (
              <h2 className="text-3xl font-bold text-foreground tracking-tight text-center px-6 drop-shadow-sm">
                "{activeReason}"
              </h2>
            )}
          </div>
        )}

        {!isFocusMode && (
          <div className="text-center space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="font-headline text-5xl font-black tracking-tighter text-primary">Vibe Focus</h1>
            <p className="text-muted-foreground text-sm max-w-sm mx-auto font-medium opacity-80 uppercase tracking-widest leading-relaxed">
              Design your focus. Master your time.
            </p>
          </div>
        )}

        <div className={`flex items-center transition-all duration-700 ${isFocusMode ? 'flex-row gap-20 w-full max-w-5xl justify-center' : 'flex-col gap-12 w-full'}`}>
          <div className="relative flex items-center justify-center shrink-0">
            <svg className={`${isFocusMode ? 'w-96 h-96' : 'w-72 h-72'} -rotate-90 transition-all duration-1000`}>
              <circle
                cx={isFocusMode ? "192" : "144"}
                cy={isFocusMode ? "192" : "144"}
                r={isFocusMode ? radius * 3 : radius * 2.2}
                stroke="currentColor"
                strokeWidth={isFocusMode ? "4" : "10"}
                fill="transparent"
                className="text-muted/20"
              />
              <circle
                cx={isFocusMode ? "192" : "144"}
                cy={isFocusMode ? "192" : "144"}
                r={isFocusMode ? radius * 3 : radius * 2.2}
                stroke="currentColor"
                strokeWidth={isFocusMode ? "4" : "10"}
                fill="transparent"
                strokeDasharray={circumference * (isFocusMode ? 3 : 2.2)}
                style={{ strokeDashoffset: strokeDashoffset * (isFocusMode ? 3 : 2.2) }}
                className={`${mode === 'work' ? 'text-primary' : 'text-secondary'} transition-all duration-300 ease-linear drop-shadow-[0_0_8px_rgba(var(--primary),0.3)]`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
              <span className={`font-headline ${isFocusMode ? 'text-8xl' : 'text-6xl'} font-black tabular-nums tracking-tighter transition-all`}>
                {formatTime(remaining)}
              </span>
              {isFocusMode && (
                 <div className="flex items-center gap-6 mt-4 animate-in fade-in slide-in-from-bottom-2">
                    <Button variant="ghost" size="icon" onClick={() => adjustMinutes(-1)} className="rounded-full h-10 w-10 hover:bg-primary/10">
                      <ChevronDown className="h-5 w-5" />
                    </Button>
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">Adjust</span>
                    <Button variant="ghost" size="icon" onClick={() => adjustMinutes(1)} className="rounded-full h-10 w-10 hover:bg-primary/10">
                      <ChevronUp className="h-5 w-5" />
                    </Button>
                 </div>
              )}
            </div>
          </div>

          {isFocusMode && mode === 'work' && (
            <div className="w-full max-w-md bg-card/40 backdrop-blur-2xl p-8 rounded-[2.5rem] border shadow-2xl animate-in slide-in-from-right-12 duration-1000 flex flex-col gap-6 min-h-[350px]">
              <div className="flex items-center justify-between border-b border-border/50 pb-5">
                <h3 className="font-black uppercase tracking-[0.2em] text-[10px] text-muted-foreground/70 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" /> Active Benchmarks
                </h3>
                <span className="text-[10px] font-black px-3 py-1 bg-primary/10 text-primary rounded-full">
                  {tasks.filter(t => t.completed).length}/{tasks.length}
                </span>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                {tasks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center py-10 opacity-50">
                    <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">No active tasks</p>
                  </div>
                ) : (
                  tasks.map(task => (
                    <div key={task.id} className="flex items-center gap-4 group animate-in fade-in slide-in-from-left-4">
                      <Checkbox 
                        checked={task.completed} 
                        onCheckedChange={() => toggleTask(task.id)} 
                        className="rounded-full h-6 w-6 border-2"
                      />
                      <span className={`flex-1 text-sm font-bold transition-all ${task.completed ? 'text-muted-foreground line-through opacity-50' : 'text-foreground'}`}>
                        {task.text}
                      </span>
                      <Button variant="ghost" size="icon" onClick={() => removeTask(task.id)} className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <Input 
                  placeholder="Define next win..." 
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addTask()}
                  className="h-12 text-xs bg-muted/30 border-none rounded-2xl px-5 font-bold"
                />
                <Button onClick={addTask} size="icon" className="h-12 w-12 shrink-0 rounded-2xl shadow-lg">
                  <Plus className="h-5 w-5" />
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col items-center gap-8 w-full">
          {!isFocusMode && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 w-full max-w-xl animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-100">
              <div className="space-y-3">
                <Label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">
                  <Timer className="h-3 w-3" /> Focus Length
                </Label>
                <div className="flex items-center gap-2 bg-muted/40 p-1 rounded-2xl border">
                  <Button variant="ghost" size="icon" onClick={() => { setWorkMinutes(m => Math.max(1, m - 1)); if(mode==='work') setRemaining(Math.max(1, workMinutes - 1) * 60); }} className="rounded-xl h-10 w-10">
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                  <Input 
                    type="number" 
                    value={workMinutes} 
                    onChange={(e) => { const v = parseInt(e.target.value) || 1; setWorkMinutes(v); if(mode==='work') setRemaining(v*60); }}
                    className="border-none bg-transparent text-center font-black text-lg h-10 shadow-none focus-visible:ring-0"
                  />
                  <Button variant="ghost" size="icon" onClick={() => { setWorkMinutes(m => m + 1); if(mode==='work') setRemaining((workMinutes + 1) * 60); }} className="rounded-xl h-10 w-10">
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="space-y-3">
                <Label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">
                  <CoffeeIcon className="h-3 w-3" /> Break Length
                </Label>
                <div className="flex items-center gap-2 bg-muted/40 p-1 rounded-2xl border">
                  <Button variant="ghost" size="icon" onClick={() => { setBreakMinutes(m => Math.max(1, m - 1)); if(mode==='break') setRemaining(Math.max(1, breakMinutes - 1) * 60); }} className="rounded-xl h-10 w-10">
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                  <Input 
                    type="number" 
                    value={breakMinutes} 
                    onChange={(e) => { const v = parseInt(e.target.value) || 1; setBreakMinutes(v); if(mode==='break') setRemaining(v*60); }}
                    className="border-none bg-transparent text-center font-black text-lg h-10 shadow-none focus-visible:ring-0"
                  />
                  <Button variant="ghost" size="icon" onClick={() => { setBreakMinutes(m => m + 1); if(mode==='break') setRemaining((breakMinutes + 1) * 60); }} className="rounded-xl h-10 w-10">
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="sm:col-span-2 space-y-3">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Current Goal (Optional)</Label>
                <Input 
                  placeholder="What are you building today?" 
                  value={focusReason} 
                  onChange={(e) => setFocusReason(e.target.value)} 
                  className="h-14 text-sm font-bold rounded-2xl bg-muted/40 border-none px-6"
                />
              </div>
            </div>
          )}

          <div className="flex flex-col items-center gap-6 w-full max-w-xl">
            <div className="flex items-center gap-3 w-full">
              {!isActive ? (
                <Button onClick={handleStart} className="flex-1 py-8 text-xl font-black rounded-3xl shadow-xl hover:shadow-primary/20 hover:scale-[1.02] transition-all" variant="default">
                  <Play className="mr-3 h-7 w-7 fill-current" /> START SESSION
                </Button>
              ) : (
                <Button onClick={handlePause} className="flex-1 py-8 text-xl font-black rounded-3xl shadow-xl hover:scale-[1.02] transition-all" variant="secondary">
                  <Pause className="mr-3 h-7 w-7 fill-current" /> PAUSE
                </Button>
              )}
              <Button onClick={handleReset} variant="outline" size="icon" className="h-16 w-16 shrink-0 rounded-3xl border-2 hover:bg-muted/50 transition-all">
                <RotateCcw className="h-7 w-7" />
              </Button>
            </div>

            {isFocusMode && (
               <div className="flex gap-3 w-full animate-in fade-in slide-in-from-bottom-4 duration-700">
                  <Button variant={mode === 'work' ? 'default' : 'outline'} onClick={() => handleSwitchMode('work')} className="flex-1 rounded-2xl h-14 font-black tracking-widest text-xs">WORK</Button>
                  <Button variant={mode === 'break' ? 'default' : 'outline'} onClick={() => handleSwitchMode('break')} className="flex-1 rounded-2xl h-14 font-black tracking-widest text-xs">BREAK</Button>
               </div>
            )}

            {!isFocusMode ? (
              <Button onClick={handleEnterFocus} variant="outline" className="w-full py-7 rounded-3xl border-primary/20 hover:bg-primary/5 group transition-all font-black uppercase tracking-widest text-xs">
                <Maximize className="mr-3 h-5 w-5 text-primary group-hover:scale-125 transition-transform" /> ENTER DEEP FOCUS
              </Button>
            ) : (
              <Button onClick={() => onToggleFocusMode()} variant="ghost" className="w-full text-muted-foreground hover:text-foreground hover:bg-transparent font-black uppercase tracking-[0.3em] text-[10px] opacity-40 hover:opacity-100 transition-all">
                EXIT FOCUS MODE
              </Button>
            )}
          </div>

          <div className="flex items-center gap-6 text-[11px] font-black text-muted-foreground/50 bg-muted/30 px-8 py-3 rounded-full uppercase tracking-[0.2em] animate-in fade-in duration-1000">
            COMPLETED: <span className="text-primary">{sessions}</span>
            <div className="h-4 w-px bg-muted-foreground/20" />
            <button onClick={toggleWakeLock} className="flex items-center gap-2 hover:text-primary transition-colors">
              {isWakeLocked ? <Monitor className="h-4 w-4" /> : <MonitorOff className="h-4 w-4" />}
              WAKE LOCK: {isWakeLocked ? "ON" : "OFF"}
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

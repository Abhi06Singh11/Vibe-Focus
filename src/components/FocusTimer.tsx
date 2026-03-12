
"use client"

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Play, Pause, RotateCcw, Monitor, MonitorOff, Maximize, Brain, Coffee, ChevronUp, ChevronDown, CheckCircle2, Circle, Plus, Trash2 } from "lucide-react";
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
import { Checkbox } from "@/components/ui/checkbox";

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
  const [isDialogOpen, setIsDialogOpen] = useState(false);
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
  }, [isActive, remaining, sessions, mode, workMinutes, breakMinutes, activeReason]);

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
    const target = mode === 'work' ? workMinutes : breakMinutes;
    const newVal = Math.max(1, target + amount);
    if (mode === 'work') setWorkMinutes(newVal); else setBreakMinutes(newVal);
    if (!isActive) setRemaining(newVal * 60);
    else setRemaining(prev => Math.max(0, prev + (amount * 60)));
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
    <div className={`flex flex-col items-center gap-8 w-full ${isFocusMode ? 'py-8 h-full justify-start' : ''}`}>
      
      {isFocusMode && (
        <div className="flex flex-col items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-700 w-full max-w-lg">
          <div className="flex items-center gap-3 px-6 py-2 rounded-full bg-primary/10 border border-primary/20">
            {mode === 'work' ? <Brain className="h-5 w-5 text-primary" /> : <Coffee className="h-5 w-5 text-secondary" />}
            <span className="font-bold uppercase tracking-widest text-xs text-primary">
              {mode === 'work' ? 'Focus Session' : 'Break Time'}
            </span>
          </div>
          {mode === 'work' && activeReason && (
            <h2 className="text-2xl font-bold text-foreground tracking-tight text-center px-4">
              "{activeReason}"
            </h2>
          )}
        </div>
      )}

      <div className={`flex ${isFocusMode ? 'flex-row items-center justify-center gap-12 w-full max-w-4xl px-8' : 'flex-col items-center gap-8 w-full'}`}>
        <div className="relative flex items-center justify-center shrink-0">
          <svg className={`${isFocusMode ? 'w-80 h-80' : 'w-64 h-64'} -rotate-90 transition-all duration-700`}>
            <circle
              cx={isFocusMode ? "160" : "128"}
              cy={isFocusMode ? "160" : "128"}
              r={isFocusMode ? radius * 2.5 : radius * 2}
              stroke="currentColor"
              strokeWidth={isFocusMode ? "5" : "8"}
              fill="transparent"
              className="text-muted/30"
            />
            <circle
              cx={isFocusMode ? "160" : "128"}
              cy={isFocusMode ? "160" : "128"}
              r={isFocusMode ? radius * 2.5 : radius * 2}
              stroke="currentColor"
              strokeWidth={isFocusMode ? "5" : "8"}
              fill="transparent"
              strokeDasharray={circumference * (isFocusMode ? 2.5 : 2)}
              style={{ strokeDashoffset: strokeDashoffset * (isFocusMode ? 2.5 : 2) }}
              className={`${mode === 'work' ? 'text-primary' : 'text-secondary'} transition-all duration-300 ease-linear`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
            <span className={`font-headline ${isFocusMode ? 'text-7xl' : 'text-5xl'} font-bold tabular-nums transition-all`}>
              {formatTime(remaining)}
            </span>
            {isFocusMode && (
               <div className="flex items-center gap-4 mt-2 animate-in fade-in slide-in-from-bottom-2">
                  <Button variant="ghost" size="icon" onClick={() => adjustMinutes(-1)} className="rounded-full h-8 w-8 hover:bg-primary/10">
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">Adjust</span>
                  <Button variant="ghost" size="icon" onClick={() => adjustMinutes(1)} className="rounded-full h-8 w-8 hover:bg-primary/10">
                    <ChevronUp className="h-4 w-4" />
                  </Button>
               </div>
            )}
            {!isFocusMode && (
              <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold opacity-50">
                Remaining
              </span>
            )}
          </div>
        </div>

        {isFocusMode && mode === 'work' && (
          <div className="flex-1 flex flex-col gap-4 bg-card/50 backdrop-blur-md p-6 rounded-3xl border shadow-xl animate-in slide-in-from-right-8 duration-700 min-h-[320px] max-w-md">
            <div className="flex items-center justify-between border-b pb-3 mb-2">
              <h3 className="font-bold uppercase tracking-widest text-xs text-muted-foreground flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary" /> Active Tasks
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-primary/10 text-primary rounded-full">
                {tasks.filter(t => t.completed).length}/{tasks.length}
              </span>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
              {tasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-8">
                  <p className="text-xs text-muted-foreground font-medium">Break your goal into small wins.</p>
                </div>
              ) : (
                tasks.map(task => (
                  <div key={task.id} className="flex items-center gap-3 group animate-in fade-in slide-in-from-left-2">
                    <Checkbox 
                      checked={task.completed} 
                      onCheckedChange={() => toggleTask(task.id)} 
                      className="rounded-full h-5 w-5"
                    />
                    <span className={`flex-1 text-sm font-medium transition-all ${task.completed ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                      {task.text}
                    </span>
                    <Button variant="ghost" size="icon" onClick={() => removeTask(task.id)} className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  </div>
                ))
              )}
            </div>

            <div className="flex gap-2 pt-4">
              <Input 
                placeholder="Next micro-task..." 
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addTask()}
                className="h-10 text-xs bg-muted/50 border-none"
              />
              <Button onClick={addTask} size="icon" className="h-10 w-10 shrink-0 rounded-xl">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col items-center gap-6 w-full max-sm:px-4">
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
           <div className="flex gap-2 w-full max-w-sm animate-in fade-in slide-in-from-bottom-2 duration-500">
              <Button variant={mode === 'work' ? 'default' : 'outline'} onClick={() => handleSwitchMode('work')} className="flex-1 rounded-xl h-12">Focus</Button>
              <Button variant={mode === 'break' ? 'default' : 'outline'} onClick={() => handleSwitchMode('break')} className="flex-1 rounded-xl h-12">Break</Button>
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
              <DialogContent className="sm:max-w-[425px] rounded-[2rem]">
                <DialogHeader>
                  <DialogTitle className="font-headline text-2xl">Session Settings</DialogTitle>
                </DialogHeader>
                <div className="grid gap-6 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="reason" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Main Focus Goal</Label>
                    <Input id="reason" placeholder="e.g., Code Review or Design Draft" value={focusReason} onChange={(e) => setFocusReason(e.target.value)} className="h-12 text-base font-medium rounded-xl" onKeyDown={(e) => e.key === 'Enter' && handleEnterFocus()} />
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-1 space-y-2">
                      <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Work (Min)</Label>
                      <Input type="number" value={workMinutes} onChange={(e) => { const val = parseInt(e.target.value) || 1; setWorkMinutes(val); if (mode === 'work') setRemaining(val * 60); }} className="h-12 font-bold rounded-xl" />
                    </div>
                    <div className="flex-1 space-y-2">
                      <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Break (Min)</Label>
                      <Input type="number" value={breakMinutes} onChange={(e) => { const val = parseInt(e.target.value) || 1; setBreakMinutes(val); if (mode === 'break') setRemaining(val * 60); }} className="h-12 font-bold rounded-xl" />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleEnterFocus} className="w-full py-7 text-lg rounded-2xl shadow-xl">Start Focused Session</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          ) : (
            <Button onClick={handleExitFocus} variant="ghost" className="w-full text-muted-foreground hover:text-foreground hover:bg-transparent">Exit Focus Mode</Button>
          )}
        </div>

        <div className="flex items-center gap-4 text-[10px] font-bold text-muted-foreground mt-2 bg-muted/50 px-6 py-2 rounded-full uppercase tracking-widest">
          Sessions Completed: <span className="text-primary">{sessions}</span>
          <div className="h-3 w-px bg-muted-foreground/30" />
          <button onClick={toggleWakeLock} className="flex items-center gap-1 hover:text-primary transition-colors">
            {isWakeLocked ? <Monitor className="h-3 w-3" /> : <MonitorOff className="h-3 w-3" />}
            {isWakeLocked ? "Wake Lock ON" : "Wake Lock OFF"}
          </button>
        </div>
      </div>
    </div>
  );
}

"use client"

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { useTasks } from '@/hooks/use-tasks';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2, Plus, Target, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TaskListProps {
  isFocusMode: boolean;
}

export function TaskList({ isFocusMode }: TaskListProps) {
  const { tasks, selectedTaskId, addTask, toggleTask, deleteTask, selectTask } = useTasks();
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const handleAddTask = () => {
    if (newTaskTitle.trim()) {
      addTask(newTaskTitle.trim());
      setNewTaskTitle('');
    }
  };

  const activeTask = tasks.find(t => t.id === selectedTaskId);

  if (isFocusMode) {
    return (
      <div className="w-full max-w-md animate-in fade-in slide-in-from-right-4 duration-1000">
        {activeTask ? (
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border-2 border-primary/20 text-primary">
              <Target className="h-3 w-3" />
              <span className="text-[10px] font-black uppercase tracking-widest">Active Task</span>
            </div>
            <h3 className="text-2xl font-black tracking-tight">{activeTask.title}</h3>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => toggleTask(activeTask.id)}
              className="rounded-full border-2 font-black text-[10px] tracking-widest uppercase hover:bg-primary/5"
            >
              <CheckCircle2 className="mr-2 h-3 w-3" /> MARK COMPLETE
            </Button>
          </div>
        ) : (
          <p className="text-muted-foreground text-[10px] font-black uppercase tracking-widest text-center opacity-60">
            No active task selected
          </p>
        )}
      </div>
    );
  }

  return (
    <Card className="w-full h-full border-2 shadow-xl bg-card rounded-[2rem] overflow-hidden flex flex-col animate-in fade-in slide-in-from-right-4 duration-700">
      <CardHeader className="p-6 pb-2">
        <CardTitle className="font-headline text-lg font-black flex items-center gap-2">
          TASK MANAGER
          <span className="text-[9px] bg-primary/10 text-primary px-2 py-0.5 rounded-full border border-primary/20">
            {tasks.length}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 pt-2 flex flex-col gap-4">
        <div className="flex gap-2">
          <Input
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Next task..."
            onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
            className="h-10 text-xs rounded-xl font-bold border-2 bg-muted/30 focus-visible:ring-primary shadow-sm"
          />
          <Button onClick={handleAddTask} className="h-10 w-10 shrink-0 rounded-xl shadow-md border-2 border-primary/50" size="icon">
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        <ScrollArea className="h-[300px] pr-3">
          <ul className="space-y-2">
            {tasks.length === 0 ? (
              <div className="h-40 flex flex-col items-center justify-center text-center opacity-40 border-2 border-dashed rounded-2xl p-4">
                <Target className="h-6 w-6 mb-2" />
                <p className="text-[9px] font-black uppercase tracking-widest">Your task list is empty</p>
              </div>
            ) : (
              tasks.map((task) => (
                <li 
                  key={task.id} 
                  className={cn(
                    "group flex items-center gap-3 p-3 rounded-xl border-2 transition-all duration-300",
                    selectedTaskId === task.id ? "bg-primary/5 border-primary/40 shadow-sm" : "bg-muted/20 border-transparent hover:border-muted-foreground/20"
                  )}
                >
                  <Checkbox
                    checked={task.completed}
                    onCheckedChange={() => toggleTask(task.id)}
                    className="h-4 w-4 rounded-md border-2"
                  />
                  <div 
                    className="flex-1 cursor-pointer overflow-hidden"
                    onClick={() => selectTask(task.id)}
                  >
                    <p className={cn(
                      "text-xs font-bold transition-all truncate",
                      task.completed ? "line-through text-muted-foreground/60" : "text-foreground",
                      selectedTaskId === task.id && !task.completed ? "text-primary" : ""
                    )}>
                      {task.title}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => { e.stopPropagation(); deleteTask(task.id); }}
                    className="h-7 w-7 text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </li>
              ))
            )}
          </ul>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

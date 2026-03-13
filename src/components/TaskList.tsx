import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { useTasks } from '@/hooks/use-tasks';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Trash2 } from 'lucide-react';

export const TaskList = ({
  selectedTask,
  setSelectedTask,
}: {
  selectedTask: string | null;
  setSelectedTask: (id: string | null) => void;
}) => {
  const { tasks, addTask, toggleTask, deleteTask } = useTasks();
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const handleAddTask = () => {
    if (newTaskTitle.trim()) {
      addTask(newTaskTitle.trim());
      setNewTaskTitle('');
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex space-x-2">
        <Input
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder="Add a new task..."
          onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
          className="h-9 text-xs rounded-lg font-bold"
        />
        <Button onClick={handleAddTask} className="h-9 text-xs rounded-lg px-4 font-extrabold">Add</Button>
      </div>
      <Select
        value={selectedTask || ''}
        onValueChange={(value) => setSelectedTask(value)}
      >
        <SelectTrigger className="h-9 text-xs rounded-lg font-bold">
          <SelectValue placeholder="Select a task to focus on..." />
        </SelectTrigger>
        <SelectContent>
          {tasks.map((task) => (
            <SelectItem key={task.id} value={task.id} className="text-xs font-bold">
              {task.title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <ul className="space-y-2 text-sm font-extrabold text-muted-foreground bg-card/40 rounded-lg border p-2.5 h-36 overflow-y-auto">
        {tasks.map((task) => (
          <li key={task.id} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-muted/50 transition-colors">
            <Checkbox
              checked={task.completed}
              onCheckedChange={() => toggleTask(task.id)}
              className="h-4 w-4"
            />
            <span
              className={`flex-grow ${task.completed ? 'line-through text-muted-foreground/70' : ''}`}
            >
              {task.title}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => deleteTask(task.id)}
              className="h-6 w-6 shrink-0"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
};

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { useAppContext } from '@/context/app-provider';
import { ArrowLeft, Plus, Trash2, Wand2 } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';

export default function DailyPlannerInput() {
    const { backToGoalInput, data, addDailyPlannerTask, removeDailyPlannerTask, generateDailyPlan } = useAppContext();
    const [taskText, setTaskText] = useState('');

    const handleAddTask = () => {
        if (taskText.trim()) {
            addDailyPlannerTask(taskText.trim());
            setTaskText('');
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleAddTask();
        }
    };

    return (
        <div className="flex flex-1 flex-col">
            <header className="p-4 border-b flex items-center gap-2 bg-background sticky top-0 z-10">
                <Button variant="ghost" size="icon" className="h-9 w-9" onClick={backToGoalInput}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <h1 className="text-xl font-bold">Smart Daily Planner</h1>
            </header>

            <main className="flex-1 flex flex-col p-4 space-y-4">
                <Card className="flex-grow flex flex-col">
                    <CardHeader>
                        <CardTitle>What's on your plate today?</CardTitle>
                        <CardDescription>Add all your tasks, big or small. AI will help you schedule your day.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col gap-4">
                        <div className="flex gap-2">
                            <Input
                                value={taskText}
                                onChange={(e) => setTaskText(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="e.g., Finish the quarterly report"
                                className="flex-1"
                            />
                            <Button onClick={handleAddTask} disabled={!taskText.trim()}>
                                <Plus className="h-4 w-4 mr-2" /> Add
                            </Button>
                        </div>
                        
                        <ScrollArea className="flex-1 h-48 border rounded-md p-2 bg-muted/50">
                            {data.dailyPlannerTasks && data.dailyPlannerTasks.length > 0 ? (
                                <ul className="space-y-2">
                                    {data.dailyPlannerTasks.map(task => (
                                        <li key={task.id} className="flex items-center justify-between bg-background p-2 rounded-md shadow-sm">
                                            <span className="flex-1 pr-2">{task.text}</span>
                                            <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground" onClick={() => removeDailyPlannerTask(task.id)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
                                    Your tasks will appear here.
                                </div>
                            )}
                        </ScrollArea>
                    </CardContent>
                </Card>
            </main>

            <footer className="p-4 border-t sticky bottom-0 bg-background">
                <Button 
                    className="w-full h-12 text-lg font-bold"
                    disabled={!data.dailyPlannerTasks || data.dailyPlannerTasks.length === 0}
                    onClick={generateDailyPlan}
                >
                    <Wand2 className="mr-2 h-5 w-5" />
                    Generate My Day
                </Button>
            </footer>
        </div>
    );
}
    

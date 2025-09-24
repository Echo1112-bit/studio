
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { useAppContext } from '@/context/app-provider';
import { ArrowLeft, Plus, Trash2, Wand2 } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

export default function DailyPlannerInput() {
    const { backToGoalInput, data, addDailyPlannerTask, removeDailyPlannerTask, generateDailyPlan } = useAppContext();
    const [taskText, setTaskText] = useState('');
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

    const handleAddTask = () => {
        if (taskText.trim() && selectedDate) {
            addDailyPlannerTask(taskText.trim(), format(selectedDate, 'yyyy-MM-dd'));
            setTaskText('');
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleAddTask();
        }
    };

    const tasksForSelectedDate = data.dailyPlannerTasks?.filter(
        task => task.date === (selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '')
    ) || [];

    const handleGenerate = () => {
        if (selectedDate) {
            generateDailyPlan(format(selectedDate, 'yyyy-MM-dd'));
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

            <ScrollArea className="flex-1">
                <main className="p-4 space-y-4">
                    <Card>
                        <CardContent className="p-2">
                             <Calendar
                                mode="single"
                                selected={selectedDate}
                                onSelect={setSelectedDate}
                                className="rounded-md"
                            />
                        </CardContent>
                    </Card>
                    
                    {tasksForSelectedDate.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Tasks for {selectedDate ? format(selectedDate, 'MMM d') : ''}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-2">
                                    {tasksForSelectedDate.map(task => (
                                        <li key={task.id} className="flex items-center justify-between bg-muted p-2 rounded-md shadow-sm">
                                            <span className="flex-1 pr-2 text-sm">{task.text}</span>
                                            <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground" onClick={() => removeDailyPlannerTask(task.id)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    )}

                    <Card className={cn(tasksForSelectedDate.length > 0 ? "py-4" : "flex-grow")}>
                        <CardHeader className={cn(tasksForSelectedDate.length > 0 ? "pt-0" : "")}>
                            <CardTitle>What's on your plate?</CardTitle>
                            <CardDescription>Add a task for the selected date.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex gap-2">
                                <Input
                                    value={taskText}
                                    onChange={(e) => setTaskText(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder="e.g., Finish the quarterly report"
                                    className="flex-1"
                                    disabled={!selectedDate}
                                />
                                <Button onClick={handleAddTask} disabled={!taskText.trim() || !selectedDate}>
                                    <Plus className="h-4 w-4 mr-2" /> Add
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </main>
            </ScrollArea>

            <footer className="p-4 border-t sticky bottom-0 bg-background">
                <Button 
                    className="w-full h-12 text-lg font-bold"
                    disabled={tasksForSelectedDate.length === 0}
                    onClick={handleGenerate}
                >
                    <Wand2 className="mr-2 h-5 w-5" />
                    Generate My Day
                </Button>
            </footer>
        </div>
    );
}

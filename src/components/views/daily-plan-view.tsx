
'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { useAppContext } from '@/context/app-provider';
import { ArrowLeft, CheckCircle2, Circle } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { cn } from '@/lib/utils';
import type { DailyPlanTask } from '@/lib/types';

export default function DailyPlanView() {
    const { backToGoalInput, data, coach } = useAppContext();
    const [completedTasks, setCompletedTasks] = useState<string[]>([]);

    if (!data.dailyPlanResult || !coach) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <p>No plan generated. Please go back and create one.</p>
                <Button onClick={backToGoalInput}>Go Back</Button>
            </div>
        );
    }

    const { planTitle, coachComment, schedule } = data.dailyPlanResult;

    const toggleTask = (taskId: string) => {
        setCompletedTasks(prev => 
            prev.includes(taskId) ? prev.filter(id => id !== taskId) : [...prev, taskId]
        );
    };

    return (
        <div className="flex flex-1 flex-col">
            <header className="p-4 border-b flex items-center gap-2 bg-background sticky top-0 z-10">
                <Button variant="ghost" size="icon" className="h-9 w-9" onClick={backToGoalInput}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <h1 className="text-xl font-bold truncate">{planTitle}</h1>
            </header>

            <ScrollArea className="flex-1">
                <div className="p-4 space-y-4">
                    <div className="space-y-2 rounded-lg bg-secondary p-3">
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 relative flex-shrink-0">
                                <Image src={coach.imageUrl} alt={coach.name} fill className="rounded-full object-cover" />
                            </div>
                            <div>
                                <p className="font-semibold text-sm">{coach.name} says:</p>
                                <p className="text-sm text-muted-foreground italic">"{coachComment}"</p>
                            </div>
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        {schedule.map((task: DailyPlanTask) => {
                            const isCompleted = completedTasks.includes(task.id);
                            return (
                                <Card 
                                    key={task.id}
                                    className={cn(
                                        "transition-all",
                                        isCompleted ? "bg-card/60" : "bg-card"
                                    )}
                                    onClick={() => toggleTask(task.id)}
                                >
                                    <CardContent className="p-3 flex items-start gap-3 cursor-pointer">
                                        <div>
                                            {isCompleted ? (
                                                <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                                            ) : (
                                                <Circle className="h-5 w-5 text-muted-foreground/50 mt-0.5" />
                                            )}
                                        </div>
                                        <div className={cn("flex-1", isCompleted && "text-muted-foreground line-through opacity-80")}>
                                            <p className="font-semibold">{task.emoji} {task.title}</p>
                                            <p className="text-xs font-mono text-muted-foreground mt-1">{task.time}</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>
                </div>
            </ScrollArea>
        </div>
    );
}
    

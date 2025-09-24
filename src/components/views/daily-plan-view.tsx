
'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { useAppContext } from '@/context/app-provider';
import { ArrowLeft, CheckCircle2, Circle, CalendarPlus } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { cn } from '@/lib/utils';
import type { DailyPlanTask } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

export default function DailyPlanView() {
    const { backToDailyPlanner, data, coach, updateTasksFromPlan } = useAppContext();
    const [completedTasks, setCompletedTasks] = useState<string[]>([]);
    const { toast } = useToast();

    if (!data.dailyPlanResult || !coach) {
        return (
            <div className="flex-1 flex items-center justify-center p-4 text-center">
                <div>
                    <p className="mb-4">No plan generated. Please go back and create one.</p>
                    <Button onClick={backToDailyPlanner}>Go Back</Button>
                </div>
            </div>
        );
    }

    const { planTitle, coachComment, schedule } = data.dailyPlanResult;

    const toggleTask = (taskId: string) => {
        setCompletedTasks(prev => 
            prev.includes(taskId) ? prev.filter(id => id !== taskId) : [...prev, taskId]
        );
    };
    
    const handleAddToCalendar = () => {
        const currentDate = data.dailyPlanResult?.schedule?.[0]?.taskId
            ? (data.dailyPlannerTasks?.find(t => t.id === data.dailyPlanResult!.schedule[0].taskId)?.date || format(new Date(), 'yyyy-MM-dd'))
            : format(new Date(), 'yyyy-MM-dd');
        
        updateTasksFromPlan(data.dailyPlanResult!, currentDate);
    };

    return (
        <div className="flex flex-1 flex-col">
            <header className="p-4 border-b flex items-center justify-between gap-2 bg-background sticky top-0 z-10">
                <div className='flex items-center gap-2'>
                    <Button variant="ghost" size="icon" className="h-9 w-9" onClick={backToDailyPlanner}>
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <h1 className="text-xl font-bold truncate">{planTitle}</h1>
                </div>
                <Button variant="outline" size="sm" onClick={handleAddToCalendar}>
                    <CalendarPlus className="h-4 w-4 mr-2" />
                    Save to My Calendar
                </Button>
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

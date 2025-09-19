
'use client';

import { Button } from '@/components/ui/button';
import { useAppContext } from '@/context/app-provider';
import { Target, Heart, PartyPopper } from 'lucide-react';
import type { CoachId } from '@/lib/types';

const coachPersonalizedCopy: Record<CoachId, { title: string; line: string }> = {
    luna: {
        title: "Let Luna be your accountability partner",
        line: "\"Together, we'll gently complete the plan, one step at a time.\"",
    },
    zoe: {
        title: "Let Zoe be your fun-gagement partner",
        line: "\"Turn on notifications and let's make achieving goals a fun game!\"",
    },
    marcus: {
        title: "Let Marcus be your action partner",
        line: "\"No hesitation! Enable notifications, and I'll push you until the goal is achieved!\"",
    },
    'dr-chen': {
        title: "Let Dr. Chen be your logic partner",
        line: "\"Data shows that enabling notifications significantly increases plan execution success. It's a rational choice.\"",
    }
}

export default function NotificationPermission() {
    const { coach, requestNotificationPermission, skipNotificationPermission } = useAppContext();

    if (!coach) return null;

    const copy = coachPersonalizedCopy[coach.id];

    return (
        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center bg-background">
            <div className="flex-1 flex flex-col items-center justify-center max-w-md">
                <div className="text-8xl mb-6">{coach.emoji}</div>
                <h1 className="text-3xl font-extrabold tracking-tight mb-4">{copy.title}</h1>
                <p className="text-muted-foreground mb-8">
                    Great plan! To ensure you don't forget and stay motivated, may I send you some important notifications?
                </p>

                <div className="space-y-4 text-left bg-muted p-4 rounded-lg border w-full mb-8">
                    <div className="flex items-start gap-3">
                        <div className="p-2 bg-background rounded-full"><Target className="h-5 w-5 text-primary" /></div>
                        <div>
                            <p className="font-semibold">Personalized Strategy Reminders</p>
                            <p className="text-xs text-muted-foreground">When you're most likely to get distracted, {coach.name} will use their unique strategy to help you stay focused.</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                         <div className="p-2 bg-background rounded-full"><Heart className="h-5 w-5 text-primary" /></div>
                        <div>
                            <p className="font-semibold">Psychological Support at Key Moments</p>
                            <p className="text-xs text-muted-foreground">When the task gets tough, your coach will appear to give you the psychological support and encouragement you need.</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                         <div className="p-2 bg-background rounded-full"><PartyPopper className="h-5 w-5 text-primary" /></div>
                        <div>
                            <p className="font-semibold">Celebrate "Micro-Wins"</p>
                            <p className="text-xs text-muted-foreground">Every time you conquer a small step, {coach.name} will be the first to celebrate, turning tedious tasks into a journey of achievement.</p>
                        </div>
                    </div>
                </div>

                <p className="text-muted-foreground italic mb-8">"{copy.line}"</p>
            </div>

            <footer className="w-full max-w-md space-y-3">
                <Button
                    onClick={requestNotificationPermission}
                    className="w-full h-12 text-lg font-bold"
                    style={{ backgroundColor: coach.colors.primary }}
                >
                    Yes, Keep Me On Track
                </Button>
                <Button
                    onClick={skipNotificationPermission}
                    variant="ghost"
                    className="w-full"
                >
                    I'll Go It Alone
                </Button>
            </footer>
        </div>
    );
}


'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { useAppContext } from '@/context/app-provider';
import { Target, Heart, PartyPopper } from 'lucide-react';
import type { CoachId } from '@/lib/types';

const coachPersonalizedCopy: Record<CoachId, { title: string; line: string }> = {
    luna: {
        title: "Let Luna keep you on track",
        line: "\"Together, we'll gently complete the plan, one step at a time.\"",
    },
    zoe: {
        title: "Let Zoe keep you on track",
        line: "\"Turn on notifications and let's make achieving goals a fun game!\"",
    },
    marcus: {
        title: "Let Marcus keep you on track",
        line: "\"No hesitation! Enable notifications, and I'll push you until the goal is achieved!\"",
    },
    'dr-chen': {
        title: "Let Dr. Chen keep you on track",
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
                <div className="w-32 h-32 relative mb-6">
                  <Image src={coach.imageUrl} alt={coach.name} fill className="rounded-full object-cover" />
                </div>
                <h1 className="text-3xl font-extrabold tracking-tight mb-4">{copy.title}</h1>
                <p className="text-muted-foreground mb-8">
                    Allow notifications so your coach can send timely reminders and motivation to help you crush your goal.
                </p>

                <div className="space-y-4 text-left bg-muted p-4 rounded-lg border w-full mb-8">
                    <div className="flex items-start gap-3">
                        <div className="p-2 bg-background rounded-full"><Target className="h-5 w-5 text-primary" /></div>
                        <div>
                            <p className="font-semibold">Smart Reminders</p>
                            <p className="text-xs text-muted-foreground">Get nudged at the right time to stay focused.</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                         <div className="p-2 bg-background rounded-full"><Heart className="h-5 w-5 text-primary" /></div>
                        <div>
                            <p className="font-semibold">Timely Encouragement</p>
                            <p className="text-xs text-muted-foreground">Receive a boost when the task gets tough.</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                         <div className="p-2 bg-background rounded-full"><PartyPopper className="h-5 w-5 text-primary" /></div>
                        <div>
                            <p className="font-semibold">Celebrate Wins</p>
                            <p className="text-xs text-muted-foreground">Get cheered on for every step you complete.</p>
                        </div>
                    </div>
                </div>

            </div>

            <footer className="w-full max-w-md space-y-3">
                <Button
                    onClick={requestNotificationPermission}
                    className="w-full h-12 text-lg font-bold"
                    style={{ backgroundColor: coach.colors.primary }}
                >
                    Keep Me On Track
                </Button>
                <Button
                    onClick={skipNotificationPermission}
                    variant="ghost"
                    className="w-full"
                >
                    Maybe Later
                </Button>
            </footer>
        </div>
    );
}

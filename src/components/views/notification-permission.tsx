
'use client';

import { Button } from '@/components/ui/button';
import { useAppContext } from '@/context/app-provider';
import { Target, Heart, PartyPopper } from 'lucide-react';
import type { CoachId } from '@/lib/types';

const coachPersonalizedCopy: Record<CoachId, { title: string; line: string }> = {
    luna: {
        title: "让 Luna 成为您的专属动力伙伴",
        line: "“让我们一起，一步一步，温柔地把计划完成吧。”",
    },
    zoe: {
        title: "让 Zoe 成为您的专属动力伙伴",
        line: "“开启通知，让我们一起把完成目标变成一场好玩的游戏！”",
    },
    marcus: {
        title: "让 Marcus 成为您的专属动力伙伴",
        line: "“别犹豫！开启通知，让我随时监督你、推动你，直到目标达成！”",
    },
    'dr-chen': {
        title: "让 Dr. Chen 成为您的专属动力伙伴",
        line: "“从数据上看，开启通知将显著提高计划的成功执行率。这是一个理性的选择。”",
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
                    很棒的计划！为了确保您不会忘记，并时刻保持动力，允许我向您发送一些重要的通知吗？
                </p>

                <div className="space-y-4 text-left bg-muted p-4 rounded-lg border w-full mb-8">
                    <p className="text-sm font-semibold text-center pb-2">我承诺只会发送对您有用的信息，比如：</p>
                    <div className="flex items-start gap-3">
                        <div className="p-2 bg-background rounded-full"><Target className="h-5 w-5 text-primary" /></div>
                        <div>
                            <p className="font-semibold">个性化策略提醒</p>
                            <p className="text-xs text-muted-foreground">在您最容易分心时，{coach.name}会用TA的专属策略提醒您，帮您保持专注。</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                         <div className="p-2 bg-background rounded-full"><Heart className="h-5 w-5 text-primary" /></div>
                        <div>
                            <p className="font-semibold">关键时刻的心理支持</p>
                            <p className="text-xs text-muted-foreground">当任务进行到最艰难的一步时，您的教练会出现，给您最需要的心理支持和鼓励。</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                         <div className="p-2 bg-background rounded-full"><PartyPopper className="h-5 w-5 text-primary" /></div>
                        <div>
                            <p className="font-semibold">庆祝“微小胜利”</p>
                            <p className="text-xs text-muted-foreground">每当您攻克一个小步骤，{coach.name}都会第一时间为您庆祝，将枯燥的任务变成充满成就感的旅程。</p>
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
                    激活教练
                </Button>
                <Button
                    onClick={skipNotificationPermission}
                    variant="ghost"
                    className="w-full"
                >
                    我坚持独自挑战
                </Button>
            </footer>
        </div>
    );
}

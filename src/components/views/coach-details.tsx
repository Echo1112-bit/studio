
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppContext } from '@/context/app-provider';
import { ArrowLeft, Check } from 'lucide-react';
import { coachList } from '@/lib/coaches';

export default function CoachDetails() {
  const { coach, exitCoachDetails, setCoach, data } = useAppContext();

  if (!coach) return null;

  return (
    <div className="flex flex-1 flex-col cursor-pointer" onClick={exitCoachDetails}>
        <header className="p-4 border-b flex items-center justify-between gap-2 bg-background sticky top-0 z-10">
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={exitCoachDetails}>
                <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-bold text-center">{coach.name}</h1>
            <div className="h-9 w-9" />
        </header>

        <main className="flex-1 p-4 flex flex-col items-center justify-center text-center">
            <div className="text-8xl mb-4">{coach.emoji}</div>
            <h2 className="text-3xl font-extrabold tracking-tight">{coach.name}</h2>
            <p className="text-muted-foreground font-semibold mb-6">{coach.title}</p>
            
            <Card className="w-full max-w-sm mb-6">
                <CardContent className="p-4">
                    <p className="text-lg italic">"{coach.quote}"</p>
                </CardContent>
            </Card>

            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle className="text-base">Perfect For:</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">{coach.perfectFor}</p>
                </CardContent>
            </Card>
        </main>
        
        <footer className="p-4 border-t mt-auto" onClick={(e) => e.stopPropagation()}>
            {data.coachId === coach.id ? (
                <Button disabled className="w-full font-bold">
                    <Check className="mr-2 h-4 w-4" />
                    Currently Selected
                </Button>
            ) : (
                <Button 
                    onClick={() => setCoach(coach.id)} 
                    className="w-full font-bold"
                    style={{ backgroundColor: coach.colors.primary }}
                >
                    Choose {coach.name}
                </Button>
            )}
      </footer>
    </div>
  );
}

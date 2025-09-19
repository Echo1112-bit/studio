
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Settings, BookOpen, User, Zap, CheckSquare } from 'lucide-react';
import { useAppContext } from '@/context/app-provider';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { coachList, coaches } from '@/lib/coaches';
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel"
import { cn } from '@/lib/utils';
import type { ExecutionMode } from '@/lib/types';

const placeholders = [
    "I want to learn Spanish...",
    "I want to organize my room...",
    "I want to start exercising...",
    "I want to write a blog post...",
    "I want to plan my week...",
    "I want to clean the kitchen...",
    "I want to read a book for 30 minutes...",
    "I want to learn a new recipe...",
    "I want to call my family...",
];

const FREE_PLANS_LIMIT = 8;

const ExecutionModeCard = ({
    icon: Icon,
    title,
    description,
    isSelected,
    onClick,
}: {
    icon: React.ElementType,
    title: string,
    description: string,
    isSelected: boolean,
    onClick: () => void,
}) => (
    <Card 
        className={cn(
            "cursor-pointer transition-all duration-200",
            isSelected ? 'border-primary ring-2 ring-primary shadow-lg' : 'hover:shadow-md'
        )}
        onClick={onClick}
    >
        <CardContent className="p-3 flex items-center gap-3">
            <Icon className={cn(
                "h-6 w-6 shrink-0",
                isSelected ? 'text-primary' : 'text-muted-foreground'
            )} />
            <div>
                <p className="font-semibold">{title}</p>
                <p className="text-sm text-muted-foreground">{description}</p>
            </div>
        </CardContent>
    </Card>
);


export default function GoalInput() {
  const { data, setGoal, viewArchive, viewPersonalCenter, coach, viewSettings, setCoach, updateSetting, viewCoachDetails } = useAppContext();
  const [goalText, setGoalText] = useState('');
  const [api, setApi] = useState<CarouselApi>();
  const [currentPlaceholderIndex, setCurrentPlaceholderIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
        setCurrentPlaceholderIndex(prevIndex => (prevIndex + 1) % placeholders.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const displayCoach = coach || (data.coachId ? coaches[data.coachId] : coachList[0]);
  const plansLeft = FREE_PLANS_LIMIT - data.settings.freePlansUsed;

  const handleGenerate = () => {
    if (goalText.trim()) {
      setGoal(goalText.trim());
      setGoalText('');
    }
  };

  useEffect(() => {
    if (!api) {
      return
    }

    const currentCoachIndex = coachList.findIndex(c => c.id === displayCoach.id);
    if (api.selectedScrollSnap() !== currentCoachIndex) {
        api.scrollTo(currentCoachIndex);
    }
 
    const onSelect = () => {
      const selectedCoach = coachList[api.selectedScrollSnap()];
      if (selectedCoach.id !== displayCoach.id) {
          setCoach(selectedCoach.id)
      }
    }

    api.on("select", onSelect)
 
    return () => {
      api.off("select", onSelect)
    }
  }, [api, displayCoach, setCoach])
  
  if (!displayCoach) {
    return null; 
  }

  return (
    <>
      <div className="flex flex-1 flex-col p-4">
        <header className="flex items-center justify-between mb-4">
            <Button variant="ghost" size="icon" onClick={viewSettings}>
              <Settings className="h-6 w-6" />
            </Button>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={viewArchive}>
              <BookOpen className="h-6 w-6" />
            </Button>
            <Button variant="ghost" size="icon" onClick={viewPersonalCenter}>
              <User className="h-6 w-6" />
            </Button>
          </div>
        </header>

        <main className="flex-1 flex flex-col justify-center">
            <Carousel setApi={setApi} className="w-full">
                <CarouselContent>
                    {coachList.map(c => (
                        <CarouselItem key={c.id}>
                             <button onClick={viewCoachDetails} className="w-full text-center h-32 flex flex-col justify-end items-center group">
                                <div className="text-6xl bg-background p-2 rounded-full shadow-sm inline-block mb-2 group-hover:scale-110 transition-transform duration-200">{c.emoji}</div>
                            </button>
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </Carousel>

            <div className="text-center h-16 flex items-center justify-center px-4 mb-2">
                 <p className="font-semibold text-lg text-muted-foreground italic">"{displayCoach.welcomeMessage}"</p>
            </div>

            <Card className="w-full">
                <CardHeader>
                    <CardTitle className="text-xl">What's on your mind?</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Textarea
                        value={goalText}
                        onChange={(e) => setGoalText(e.target.value)}
                        placeholder={placeholders[currentPlaceholderIndex]}
                        className="text-base resize-none"
                        rows={3}
                    />
                    <div className="space-y-2">
                        <Button
                            onClick={handleGenerate}
                            disabled={!goalText.trim()}
                            className="font-bold w-full h-12 text-lg"
                            style={{ backgroundColor: displayCoach.colors.primary }}
                        >
                            Create Plan
                        </Button>
                        {data.settings.subscriptionStatus === 'free' && plansLeft <= 3 && (
                            <p className="text-center text-xs text-muted-foreground">
                                You have {plansLeft} free plan{plansLeft === 1 ? '' : 's'} left.
                            </p>
                        )}
                    </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-3 mt-4">
                <ExecutionModeCard 
                    icon={CheckSquare}
                    title="Checklist"
                    description="See all steps at once"
                    isSelected={data.settings.executionMode === 'checklist'}
                    onClick={() => updateSetting('executionMode', 'checklist')}
                />
                <ExecutionModeCard 
                    icon={Zap}
                    title="Focus"
                    description="Tackle one task at a time"
                    isSelected={data.settings.executionMode === 'focus'}
                    onClick={() => updateSetting('executionMode', 'focus')}
                />
            </div>
        </main>
        <footer className="text-center p-4">
            <p className="text-xs text-muted-foreground/50">Powered by DoNext</p>
        </footer>
      </div>
    </>
  );
}


'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Settings, BookOpen, User, Zap, CheckSquare, X, ChevronRight, Info } from 'lucide-react';
import { useAppContext } from '@/context/app-provider';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { coachList, coaches } from '@/lib/coaches';
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel"
import { cn } from '@/lib/utils';
import type { ExecutionMode } from '@/lib/types';
import { ExecutionModeSheet } from '@/components/execution-mode-sheet';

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

const executionModeMap = {
    checklist: {
        icon: CheckSquare,
        title: "Checklist Mode",
    },
    focus: {
        icon: Zap,
        title: "Focus Mode",
    }
}

export default function GoalInput() {
  const { data, setGoal, viewArchive, viewPersonalCenter, coach, viewSettings, setCoach, updateSetting, viewCoachDetails, resetFocusGoalInput } = useAppContext();
  const [goalText, setGoalText] = useState('');
  const [api, setApi] = useState<CarouselApi>();
  const [currentPlaceholderIndex, setCurrentPlaceholderIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);


  useEffect(() => {
    if (data.focusGoalInput && textareaRef.current) {
      textareaRef.current.focus();
      resetFocusGoalInput();
    }
  }, [data.focusGoalInput, resetFocusGoalInput]);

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
        <header className="flex items-center justify-between">
            <Button variant="ghost" size="icon" onClick={viewSettings}>
              <Settings className="h-6 w-6" />
            </Button>
            <Button variant="ghost" size="icon" className="h-16 w-16" onClick={viewCoachDetails}>
               <div className="w-12 h-12 relative">
                 <Image src={displayCoach.imageUrl} alt={displayCoach.name} fill className="rounded-full object-cover" />
               </div>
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
                            <div className="w-full text-center h-48 flex flex-col justify-center items-center group mb-2 cursor-pointer" onClick={viewCoachDetails}>
                                <div className="w-40 h-40 relative group-hover:scale-110 transition-transform duration-200">
                                  <Image src={c.imageUrl} alt={c.name} fill className="object-contain" />
                                </div>
                            </div>
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </Carousel>


            <Card className="w-full shadow-lg">
                <CardHeader className="text-center">
                    <CardTitle className="text-xl">{displayCoach.welcomeMessage}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Textarea
                        ref={textareaRef}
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

        </main>
        <footer className="text-center p-4">
            <p className="text-xs text-muted-foreground/50">Powered by DoNext</p>
        </footer>
      </div>
    </>
  );
}

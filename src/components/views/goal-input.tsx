
'use client';

import { useState, useEffect, useRef } from 'react';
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
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);


  useEffect(() => {
    if (data.focusGoalInput && textareaRef.current) {
      textareaRef.current.focus();
      resetFocusGoalInput();
    }
  }, [data.focusGoalInput, resetFocusGoalInput]);

  useEffect(() => {
    // Only show the hint if the user hasn't seen it before
    if (!data.settings.hasSeenExecutionModeHint) {
      const timer = setTimeout(() => setShowHint(true), 500); // Delay hint appearance
      return () => clearTimeout(timer);
    }
  }, [data.settings.hasSeenExecutionModeHint]);

  const handleCloseHint = () => {
    setShowHint(false);
    updateSetting('hasSeenExecutionModeHint', true);
  };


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

  const CurrentModeIcon = executionModeMap[data.settings.executionMode].icon;
  const currentModeTitle = executionModeMap[data.settings.executionMode].title;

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

        <main className="flex-1 flex flex-col">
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

            <div className="text-center h-12 flex items-center justify-center px-4 mb-2">
                 <p className="font-semibold text-base text-muted-foreground italic">"{displayCoach.welcomeMessage}"</p>
            </div>

            <Card className="w-full">
                <CardHeader>
                    <CardTitle className="text-xl">What's on your mind?</CardTitle>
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

            <div className="mt-4 relative">
                <Card 
                    className="cursor-pointer transition-shadow hover:shadow-md"
                    onClick={() => setIsSheetOpen(true)}
                >
                    <CardContent className="p-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <CurrentModeIcon className="h-5 w-5 shrink-0 text-muted-foreground" />
                            <div>
                                <p className="text-sm text-muted-foreground">Execution Style</p>
                                <p className="font-semibold">{currentModeTitle}</p>
                            </div>
                        </div>
                        <Button variant="ghost" size="sm" className="text-muted-foreground">
                            
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </CardContent>
                </Card>
                {showHint && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-foreground text-background text-sm rounded-lg p-3 shadow-lg animate-in fade-in zoom-in-95">
                        <button onClick={handleCloseHint} className="absolute top-1 right-1 p-1">
                            <X className="h-4 w-4" />
                        </button>
                        <div className="flex items-start gap-2">
                             <Info className="h-4 w-4 mt-0.5 shrink-0" />
                            <p>
                                Pro Tip: You can switch your execution style here or in Settings to find what works best for you!
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </main>
        <footer className="text-center p-4">
            <p className="text-xs text-muted-foreground/50">Powered by DoNext</p>
        </footer>
      </div>
      <ExecutionModeSheet open={isSheetOpen} onOpenChange={setIsSheetOpen} />
    </>
  );
}

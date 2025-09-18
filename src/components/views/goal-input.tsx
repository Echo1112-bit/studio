
'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Settings, BookOpen, User, Zap, CheckSquare } from 'lucide-react';
import { useAppContext } from '@/context/app-provider';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { coachList, coaches } from '@/lib/coaches';
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel"
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { ExecutionMode } from '@/lib/types';


const FREE_PLANS_LIMIT = 8;

export default function GoalInput() {
  const { data, setGoal, viewArchive, viewPersonalCenter, coach, viewSettings, setCoach, updateSetting, viewCoachDetails } = useAppContext();
  const [goalText, setGoalText] = useState('');
  const [api, setApi] = useState<CarouselApi>();
  const { toast } = useToast();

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

        <main className="flex-1 flex flex-col pt-2">
            <Carousel setApi={setApi} className="w-full">
                <CarouselContent>
                    {coachList.map(c => (
                        <CarouselItem key={c.id}>
                             <button onClick={viewCoachDetails} className="w-full text-center mb-4 h-40 flex flex-col justify-end items-center group">
                                <div className="text-6xl bg-background p-2 rounded-full shadow-sm inline-block mb-2 group-hover:scale-110 transition-transform duration-200">{c.emoji}</div>
                                <p className="font-bold text-2xl">
                                    {c.name}
                                </p>
                                <p className="text-muted-foreground text-sm">{c.title}</p>
                            </button>
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </Carousel>

            <Card className="w-full">
                <CardHeader>
                    <CardTitle className="text-xl">What's on your mind?</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Textarea
                        value={goalText}
                        onChange={(e) => setGoalText(e.target.value)}
                        placeholder="I want to..."
                        className="text-base resize-none"
                        rows={3}
                    />
                    <div className="space-y-2">
                        <Button
                            onClick={handleGenerate}
                            disabled={!goalText.trim()}
                            className="font-bold w-full"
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

            <Tabs 
                value={data.settings.executionMode} 
                onValueChange={(value) => updateSetting('executionMode', value as ExecutionMode)}
                className="w-full max-w-xs mx-auto pt-4"
            >
                <TabsList className="grid grid-cols-2">
                    <TabsTrigger value="focus">
                        <Zap className="h-4 w-4 mr-1"/> Focus
                    </TabsTrigger>
                    <TabsTrigger value="checklist">
                        <CheckSquare className="h-4 w-4 mr-1"/> Checklist
                    </TabsTrigger>
                </TabsList>
            </Tabs>
        </main>
      </div>
    </>
  );
}

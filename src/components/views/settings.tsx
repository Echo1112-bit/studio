
'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useAppContext } from '@/context/app-provider';
import { useAuth } from '@/context/auth-provider';
import { coachList, coaches } from '@/lib/coaches';
import { cn } from '@/lib/utils';
import { ArrowLeft, Trash2, Sun, Moon, Clock, Bell, LogOut, TestTube2, Sparkles, Wand2, PartyPopper, CalendarDays, CheckSquare, Zap, ChevronRight, SquareArrowOutUpRight, Info, X, MessageSquareWarning, ShieldOff } from 'lucide-react';
import { TimePickerSheet } from '@/components/time-picker-sheet';
import { Card, CardContent } from '@/components/ui/card';
import { ExecutionModeSheet } from '@/components/execution-mode-sheet';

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


export default function Settings() {
  const { data, coach: currentCoach, toggleDarkMode, setCoach, resetApp, updateSetting, exitSettings, viewUpsell, simulateStreak, simulateHabitToast, simulateNotificationPermission, viewWidgetSimulation, simulateDenyPlan } = useAppContext();
  const { signOut } = useAuth();
  const [isTimePickerOpen, setIsTimePickerOpen] = useState(false);
  const [isExecutionSheetOpen, setIsExecutionSheetOpen] = useState(false);
  const [showHint, setShowHint] = useState(false);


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


  const coachForDisplay = currentCoach || (data.coachId ? coaches[data.coachId] : coachList[0]);

  const CurrentModeIcon = executionModeMap[data.settings.executionMode].icon;
  const currentModeTitle = executionModeMap[data.settings.executionMode].title;

  return (
    <>
    <div className="flex flex-1 flex-col bg-muted">
      <header className="p-4 border-b flex items-center justify-between gap-2 bg-background sticky top-0 z-10">
        <Button variant="ghost" size="icon" className="h-9 w-9" onClick={exitSettings}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold">Settings</h1>
        <Button variant="ghost" size="icon" className="h-9 w-9" onClick={toggleDarkMode}>
            {data.darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {data.settings.subscriptionStatus === 'free' && (
          <Card 
            className="p-4 bg-gradient-to-tr from-primary/10 to-transparent border-primary/50 cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => viewUpsell('generic')}
          >
            <div className='flex items-center justify-between'>
              <div>
                <h3 className="font-bold text-lg flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary" /> Upgrade to Pro</h3>
                <p className="text-sm text-muted-foreground">Unlock unlimited plans and advanced features.</p>
              </div>
              <Button size="sm">Upgrade</Button>
            </div>
          </Card>
        )}
        
        <div className="space-y-4">
            <h3 className="font-semibold text-foreground px-1">Switch Coach</h3>
            <div className="grid grid-cols-2 gap-2">
              {coachList.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCoach(c.id)}
                  className={cn(
                    'flex items-center gap-2 rounded-lg border p-2 text-left transition-all bg-background',
                    data.coachId === c.id
                      ? 'border-primary ring-2 ring-primary shadow-lg'
                      : 'hover:bg-secondary'
                  )}
                >
                  <div className="w-10 h-10 relative">
                    <Image src={c.imageUrl} alt={c.name} fill className="rounded-full object-cover" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.title}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
          
          <div className="relative space-y-3 rounded-lg border bg-background divide-y">
            <Card 
                className="bg-transparent border-none rounded-none shadow-none cursor-pointer"
                onClick={() => setIsExecutionSheetOpen(true)}
            >
                <CardContent className="p-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <CurrentModeIcon className="h-5 w-5 shrink-0 text-muted-foreground" />
                        <div>
                            <p className="font-semibold">Execution Style</p>
                            <p className="text-sm text-muted-foreground">{currentModeTitle}</p>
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
                            Pro Tip: Switch your execution style here to find what works best for you!
                        </p>
                    </div>
                </div>
            )}

            <div className="p-3 flex items-center justify-between">
              <Label htmlFor="show-timer" className="font-normal flex items-center gap-3">
                <Clock className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-semibold">Show Timer</p>
                  <p className="text-sm text-muted-foreground">Display timer during focus sessions.</p>
                </div>
              </Label>
              <Switch
                id="show-timer"
                checked={data.settings.showTimer}
                onCheckedChange={(value) => updateSetting('showTimer', value)}
              />
            </div>
           </div>

          <div className="space-y-3">
              <h3 className="font-semibold text-foreground px-1 flex items-center gap-2">
                <TestTube2 className="h-4 w-4" />
                Developer
              </h3>
              <Button variant="outline" className="w-full justify-start gap-2 bg-background" onClick={viewWidgetSimulation}>
                  <SquareArrowOutUpRight /> Simulate Widget View
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2 bg-background" onClick={() => updateSetting('freePlansUsed', 6)}>
                  <MessageSquareWarning /> Simulate Plan Reminder (2 left)
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2 bg-background" onClick={() => viewUpsell('generic')}>
                  <Wand2 /> Trigger Generic Upsell
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2 bg-background" onClick={simulateStreak}>
                  <PartyPopper /> Simulate 3-Win Streak
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2 bg-background" onClick={simulateDenyPlan}>
                  <ShieldOff /> Simulate Deny Plan
              </Button>
               <Button variant="outline" className="w-full justify-start gap-2 bg-background" onClick={simulateHabitToast}>
                  <CalendarDays /> Simulate 7-Day Habit
              </Button>
               <Button variant="outline" className="w-full justify-start gap-2 bg-background" onClick={simulateNotificationPermission}>
                  <Bell /> Simulate Notification Request
              </Button>
          </div>
        
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="w-full justify-start bg-background">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Clear Cache
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action will clear temporary app data. Your goals will not be deleted.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => {
                    resetApp();
                }}>
                  Yes, clear cache
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          
          <Button variant="destructive" className="w-full justify-start" onClick={signOut}>
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
      </div>
    </div>
    <TimePickerSheet 
      open={isTimePickerOpen} 
      onOpenChange={setIsTimePickerOpen} 
      value={data.settings.reminderTime} 
      onConfirm={(newTime) => {
        updateSetting('reminderTime', newTime);
      }}
    />
    <ExecutionModeSheet open={isExecutionSheetOpen} onOpenChange={setIsExecutionSheetOpen} />
    </>
  );
}

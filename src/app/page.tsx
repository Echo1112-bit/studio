'use client';

import Image from 'next/image';
import { useAppContext } from '@/context/app-provider';
import { useAuth } from '@/context/auth-provider';
import CoachSelection from '@/components/views/coach-selection';
import GoalInput from '@/components/views/goal-input';
import ActionPlan from '@/components/views/action-plan';
import Execution from '@/components/views/execution';
import StepCompletion from '@/components/views/step-completion';
import FinalCelebration from '@/components/views/final-celebration';
import Archive from '@/components/views/archive';
import PersonalCenter from '@/components/views/personal-center';
import Settings from '@/components/views/settings';
import Login from '@/components/views/login';
import ChecklistExecution from '@/components/views/checklist-execution';
import CoachDetails from '@/components/views/coach-details';
import Upsell from '@/components/views/upsell';
import NotificationPermission from '@/components/views/notification-permission';
import WidgetSimulation from '@/components/views/widget-simulation';
import DailyPlannerInput from '@/components/views/daily-planner-input';
import DailyPlanView from '@/components/views/daily-plan-view';
import { Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { CoachId } from '@/lib/types';

const goalInputBgColors: Partial<Record<CoachId, string>> = {
  luna: '#FFEFEF',
  zoe: '#FFF7D8',
  'dr-chen': '#E8EEFF',
  marcus: '#E6FFED',
};

export default function Home() {
  const { user, loading: authLoading } = useAuth();
  const { appStatus, coach } = useAppContext();

  if (authLoading) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const renderContent = () => {
    switch (appStatus) {
      case 'coach_selection':
        return <CoachSelection />;
      case 'coach_details':
        return <CoachDetails />;
      case 'goal_input':
        return <GoalInput />;
      case 'generating_plan':
        return (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-4 text-center">
            <Card className="w-full max-w-sm">
                <CardContent className="p-8 text-center">
                    {coach && (
                      <div className="w-24 h-24 relative mx-auto mb-4">
                        <Image src={coach.imageUrl} alt={coach.name} fill className="rounded-full object-cover" />
                      </div>
                    )}
                    <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
                    <p className="font-semibold text-lg mt-4">{coach?.name} is building the perfect plan...</p>
                    <p className="text-muted-foreground mt-1">This should only take a moment.</p>
                </CardContent>
            </Card>
          </div>
        );
      case 'streaming_plan':
      case 'action_plan':
        return <ActionPlan />;
      case 'checklist_execution':
        return <ChecklistExecution />;
      case 'execution':
        return <Execution />;
      case 'step_completion':
        return <StepCompletion />;
      case 'final_celebration':
        return <FinalCelebration />;
      case 'archive':
        return <Archive />;
      case 'personal_center':
        return <PersonalCenter />;
      case 'settings':
        return <Settings />;
      case 'upsell':
        return <Upsell />;
      case 'notification_permission':
        return <NotificationPermission />;
      case 'widget_simulation':
        return <WidgetSimulation />;
      case 'daily_planner_input':
        return <DailyPlannerInput />;
      case 'daily_plan_view':
        return <DailyPlanView />;
      default:
        return (
           <div className="flex flex-1 flex-col items-center justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        );
    }
  };

  const goalInputBg = appStatus === 'goal_input' && coach?.id ? goalInputBgColors[coach.id] : undefined;

  return (
    <main 
      className={cn(
          "flex flex-1 flex-col",
          (appStatus === 'generating_plan' || appStatus === 'checklist_execution' || appStatus === 'coach_details' || appStatus === 'notification_permission' || appStatus === 'daily_planner_input' || appStatus === 'daily_plan_view') && 'bg-muted'
      )}
      style={{
        backgroundColor: goalInputBg
      }}
    >
      {appStatus === 'loading' ? (
        <div className="flex flex-1 flex-col items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      ) : renderContent()}
    </main>
  );
}

    
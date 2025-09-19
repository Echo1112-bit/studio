
'use client';

import * as React from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetClose
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useAppContext } from '@/context/app-provider';
import type { ExecutionMode } from '@/lib/types';
import { Zap, CheckSquare } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ExecutionModeSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const modes = [
    {
        id: 'checklist' as ExecutionMode,
        icon: CheckSquare,
        title: "Checklist Mode",
        description: "See all steps at once. Best for multi-step projects where you want a full overview.",
        pros: "Great for flexibility and seeing the big picture."
    },
    {
        id: 'focus' as ExecutionMode,
        icon: Zap,
        title: "Focus Mode",
        description: "Tackle one task at a time. The app guides you step-by-step to prevent overwhelm.",
        pros: "Reduces distraction and builds momentum."
    }
]

export function ExecutionModeSheet({ open, onOpenChange }: ExecutionModeSheetProps) {
  const { data, updateSetting } = useAppContext();
  const [selectedMode, setSelectedMode] = React.useState<ExecutionMode>(data.settings.executionMode);

  React.useEffect(() => {
    if (open) {
      setSelectedMode(data.settings.executionMode);
    }
  }, [open, data.settings.executionMode]);

  const handleSave = () => {
    updateSetting('executionMode', selectedMode);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-w-[390px] mx-auto rounded-t-2xl flex flex-col h-auto p-4">
        <SheetHeader className="text-center px-2">
          <SheetTitle>Switch Execution Style</SheetTitle>
          <SheetDescription>
            Choose the mode that best fits your task and working style.
          </SheetDescription>
        </SheetHeader>
        
        <div className="py-4">
            <RadioGroup
                value={selectedMode}
                onValueChange={(value: string) => setSelectedMode(value as ExecutionMode)}
                className="space-y-3"
            >
                {modes.map((mode) => {
                    const isSelected = selectedMode === mode.id;
                    return (
                        <Label key={mode.id} htmlFor={mode.id} className="block">
                            <Card className={cn(
                                "transition-all border-2",
                                isSelected ? "border-primary shadow-lg" : "border-border"
                            )}>
                                <CardContent className="p-4 flex items-start gap-4">
                                    <RadioGroupItem value={mode.id} id={mode.id} className="mt-1 h-5 w-5" />
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <mode.icon className={cn("h-5 w-5", isSelected ? 'text-primary' : 'text-muted-foreground')} />
                                            <p className="font-semibold">{mode.title}</p>
                                        </div>
                                        <p className="text-sm text-muted-foreground">{mode.description}</p>
                                        <p className="text-xs font-semibold text-primary mt-2">{mode.pros}</p>
                                    </div>
                                </CardContent>
                            </Card>
                        </Label>
                    )
                })}
            </RadioGroup>
        </div>

        <SheetFooter className="grid grid-cols-2 gap-3 pt-2">
            <SheetClose asChild>
                <Button variant="outline">Cancel</Button>
            </SheetClose>
            <Button onClick={handleSave}>Save</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

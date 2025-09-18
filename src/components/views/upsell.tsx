
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useAppContext } from '@/context/app-provider';
import { Check, Star, Gem, X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '../ui/badge';

type Plan = 'weekly' | 'monthly' | 'yearly';

const planDetails = {
  weekly: {
    name: 'Weekly',
    price: '$2.99',
    period: '/ week',
    tagline: "For the price of a weekly coffee, change your life of procrastination.",
    features: [
      '50 AI Plans per week',
      'Full access to all AI coaches',
      'A great way to start',
    ],
  },
  monthly: {
    name: 'Monthly',
    price: '$9.99',
    period: '/ month',
    discount: 'Save 23%',
    tagline: "Real change begins with consistency. Witness a procrastination-free you in 30 days.",
    features: [
      '250 AI Plans per month',
      'Full access to all AI coaches',
      'Advanced personal statistics',
    ],
  },
  yearly: {
    name: 'Yearly',
    price: '$99.99',
    period: '/ year',
    discount: 'Save 36%',
    tagline: "One commitment to make 'highly effective' your second nature.",
    features: [
      'Unlimited AI Plans',
      'All features from Monthly plan',
      'Priority support & early access',
    ],
  },
};

export default function Upsell() {
  const { data, exitUpsell, upgradeToPro } = useAppContext();
  const [selectedPlan, setSelectedPlan] = useState<Plan>('monthly');
  const [isUpgrading, setIsUpgrading] = useState(false);
  const details = planDetails[selectedPlan];

  const getTitle = () => {
    switch (data.upsellMode) {
      case 'streak':
        return {
          main: "You're on a 3-Goal Streak! 🔥",
          sub: "Lock in your winning momentum with Pro."
        };
      case 'habit':
        return {
          main: "Keep Your 7-Day Habit Going! 💪",
          sub: "Pro features are designed to help you stay on track."
        };
      default:
        return {
          main: "Upgrade to Pro",
          sub: "Choose your plan to get unlimited AI-powered coaching."
        };
    }
  }
  const { main: title, sub: subtitle } = getTitle();

  const handleUpgrade = async () => {
    setIsUpgrading(true);
    await upgradeToPro();
    // The loading state will be reset when the component unmounts on navigation
  };


  const PlanSelectorButton = ({ plan, isSelected, onSelect }: { plan: Plan; isSelected: boolean; onSelect: (plan: Plan) => void; }) => {
    const { name, price, period, discount } = planDetails[plan];
    const isMonthly = plan === 'monthly';
    
    return (
      <button
        onClick={() => onSelect(plan)}
        className={cn(
          'relative flex items-center justify-between p-3 rounded-lg border-2 transition-all duration-200 text-left w-full',
          isSelected ? 'bg-primary/10 border-primary shadow-lg' : 'bg-secondary border-transparent hover:bg-secondary/80'
        )}
      >
        {isMonthly && (
            <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs">⭐ Most Popular</Badge>
        )}
        <div className="flex items-center gap-3">
             <div className={cn(
                "h-5 w-5 rounded-full border-2 border-muted-foreground flex items-center justify-center",
                isSelected && "border-primary bg-primary"
             )}>
                {isSelected && <Check className="h-3 w-3 text-primary-foreground" />}
             </div>
            <p className="font-semibold text-base">{name}</p>
        </div>
        <div className="text-right">
            <p className="font-bold text-lg">{price} <span className="text-sm font-normal text-muted-foreground">{period}</span></p>
            {discount && <p className="text-xs font-semibold text-primary">{discount}</p>}
        </div>
      </button>
    );
  };
  
  return (
    <div className="flex flex-1 flex-col bg-muted relative">
      <header className="absolute top-0 right-0 p-2 z-10">
        <Button variant="ghost" size="icon" onClick={exitUpsell}>
          <X className="h-5 w-5" />
        </Button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-4 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight mb-2">{title}</h1>
        <p className="text-muted-foreground max-w-xs mb-8">
          {subtitle}
        </p>

        <Card className="w-full max-w-sm">
          <CardHeader>
             <div className="flex flex-col gap-3">
              <PlanSelectorButton plan="weekly" isSelected={selectedPlan === 'weekly'} onSelect={setSelectedPlan} />
              <PlanSelectorButton plan="monthly" isSelected={selectedPlan === 'monthly'} onSelect={setSelectedPlan} />
              <PlanSelectorButton plan="yearly" isSelected={selectedPlan === 'yearly'} onSelect={setSelectedPlan} />
            </div>
          </CardHeader>
          <CardContent className="space-y-6 text-center">
            <div className='h-12 flex items-center justify-center'>
                 <p className="text-sm font-semibold italic text-foreground/80 px-2">{details.tagline}</p>
            </div>
            <ul className="space-y-3 text-left h-24 pt-2">
              {details.features.map((feature, i) => (
                <li key={i} className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                  <span className="text-muted-foreground">{feature}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </main>

      <footer className="p-4 border-t bg-background mt-auto sticky bottom-0">
        <Button 
          className="w-full h-12 font-bold text-lg" 
          onClick={handleUpgrade}
          disabled={isUpgrading}
        >
          {isUpgrading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
          {isUpgrading ? "Processing..." : "Upgrade to Pro"}
        </Button>
        <div className='flex justify-between items-center text-xs text-muted-foreground mt-2 px-2'>
            <button className='hover:underline'>Terms of Service</button>
            <button className='hover:underline'>Restore Purchase</button>
        </div>
      </footer>
    </div>
  );
}

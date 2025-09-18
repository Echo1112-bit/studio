
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useAppContext } from '@/context/app-provider';
import { Check, Star, Gem, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '../ui/badge';

type Plan = 'weekly' | 'monthly' | 'yearly';

const planDetails = {
  weekly: {
    name: 'Weekly',
    price: '$2.99',
    period: '/ week',
    discount: null,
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
    features: [
      'Unlimited AI Plans',
      'All features from Monthly plan',
      'Priority support & early access',
    ],
  },
};

export default function Upsell() {
  const { exitUpsell } = useAppContext();
  const [selectedPlan, setSelectedPlan] = useState<Plan>('monthly');
  const details = planDetails[selectedPlan];

  const PlanSelectorButton = ({ plan, isSelected, onSelect }: { plan: Plan; isSelected: boolean; onSelect: (plan: Plan) => void; }) => {
    const { name, price, period, discount } = planDetails[plan];
    return (
      <button
        onClick={() => onSelect(plan)}
        className={cn(
          'flex flex-col items-center justify-between flex-1 p-3 rounded-lg border-2 transition-all duration-200 text-center h-28',
          isSelected ? 'bg-primary/10 border-primary shadow-lg' : 'bg-secondary border-transparent hover:bg-secondary/80'
        )}
      >
        <p className="font-semibold text-sm">{name}</p>
        <div className="text-center">
            <p className="font-bold text-lg">{price}</p>
            <p className="text-xs text-muted-foreground">{period}</p>
        </div>
        <div className="h-4">
            {discount && isSelected && <Badge variant="default" className="text-xs">{discount}</Badge>}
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
        <h1 className="text-3xl font-extrabold tracking-tight mb-2">Upgrade to Pro</h1>
        <p className="text-muted-foreground max-w-xs mb-8">
          Choose your plan to get unlimited AI-powered coaching.
        </p>

        <Card className="w-full max-w-sm">
          <CardHeader>
            <div className="flex justify-center gap-2">
              <PlanSelectorButton plan="weekly" isSelected={selectedPlan === 'weekly'} onSelect={setSelectedPlan} />
              <PlanSelectorButton plan="monthly" isSelected={selectedPlan === 'monthly'} onSelect={setSelectedPlan} />
              <PlanSelectorButton plan="yearly" isSelected={selectedPlan === 'yearly'} onSelect={setSelectedPlan} />
            </div>
          </CardHeader>
          <CardContent className="space-y-6 text-center">
            <ul className="space-y-3 text-left h-32 pt-4">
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
        <Button className="w-full h-12 font-bold text-lg" onClick={() => alert('Proceed to payment gateway...')}>
          Upgrade to Pro
        </Button>
        <div className='flex justify-between items-center text-xs text-muted-foreground mt-2 px-2'>
            <button className='hover:underline'>Terms of Service</button>
            <button className='hover:underline'>Restore Purchase</button>
        </div>
      </footer>
    </div>
  );
}

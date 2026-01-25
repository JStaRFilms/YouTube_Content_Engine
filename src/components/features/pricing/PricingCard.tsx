import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { UpgradeButton } from './UpgradeButton';
import { Check } from 'lucide-react';

interface PricingCardProps {
  title: string;
  price: string;
  description: string;
  features: string[];
  planCode: 'FREE' | 'PRO' | 'AGENCY';
  currentPlan?: string;
}

export function PricingCard({ title, price, description, features, planCode, currentPlan }: PricingCardProps) {
  return (
    <Card className="flex flex-col h-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="text-3xl font-bold mb-4">{price}</div>
        <ul className="space-y-2">
          {features.map((feature, i) => (
            <li key={i} className="flex items-center gap-2">
              <Check className="h-4 w-4 text-green-500 shrink-0" />
              <span className="text-sm">{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        {planCode === 'FREE' ? (
          <div className="w-full text-center py-2 text-sm text-muted-foreground font-medium border rounded-md bg-muted/50">
            {currentPlan === 'FREE' || !currentPlan ? 'Current Plan' : 'Free Plan'}
          </div>
        ) : (
          <UpgradeButton 
            plan={planCode} 
            currentPlan={currentPlan} 
            className="w-full" 
          />
        )}
      </CardFooter>
    </Card>
  );
}

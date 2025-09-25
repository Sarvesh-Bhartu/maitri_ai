import type { FC } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HeartPulse } from 'lucide-react';

interface StatusDisplayProps {
  emotionalState: string;
  physicalDiscomfort: string;
}

const StatusDisplay: FC<StatusDisplayProps> = ({ emotionalState, physicalDiscomfort }) => {
  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle>Current Wellbeing Status</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <HeartPulse className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Emotional State</p>
            <p className="font-semibold">{emotionalState}</p>
          </div>
        </div>
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-accent-foreground"><circle cx="16" cy="4" r="1"/><path d="m18 19 1-7-6 1"/><path d="m5 8 3-3 5.5 3-2.36 3.5"/><path d="M4.24 14.5a5 5 0 0 0 6.88 6"/><path d="M13.76 17.5a5 5 0 0 0-6.88-6"/></svg>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Physical State</p>
            <p className="font-semibold">{physicalDiscomfort}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default StatusDisplay;

'use client';

import type { FC } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Leaf, Smile, Sofa, Zap } from 'lucide-react';
import type { Scenario } from '@/lib/types';

interface SimulationControlsProps {
  onSimulate: (scenario: Scenario) => void;
  isLoading: boolean;
}

const SimulationControls: FC<SimulationControlsProps> = ({ onSimulate, isLoading }) => {
  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Simulation Controls</CardTitle>
        <CardDescription>Select a state to simulate AI analysis.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <Button
            onClick={() => onSimulate('stress')}
            disabled={isLoading}
            variant="outline"
            className="justify-start"
          >
            <Zap className="h-4 w-4 mr-2" /> Stress & Anxiety
          </Button>
          <Button
            onClick={() => onSimulate('fatigue')}
            disabled={isLoading}
            variant="outline"
            className="justify-start"
          >
            <Sofa className="h-4 w-4 mr-2" /> Fatigue
          </Button>
          <Button
            onClick={() => onSimulate('happy')}
            disabled={isLoading}
            variant="outline"
            className="justify-start"
          >
            <Smile className="h-4 w-4 mr-2" /> Happy
          </Button>
          <Button
            onClick={() => onSimulate('calm')}
            disabled={isLoading}
            variant="outline"
            className="justify-start"
          >
             <Leaf className="h-4 w-4 mr-2" /> Calm & Focused
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default SimulationControls;

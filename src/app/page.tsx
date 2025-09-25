'use client';

import { useState } from 'react';
import Image from 'next/image';
import { getWellbeingAnalysis } from '@/app/actions';
import type { AnalysisResult, Scenario, WellbeingLog } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Header from '@/components/layout/header';
import SimulationControls from '@/components/dashboard/simulation-controls';
import StatusDisplay from '@/components/dashboard/status-display';
import SummaryDisplay from '@/components/dashboard/summary-display';
import SuggestionsDisplay from '@/components/dashboard/suggestions-display';
import HistoryChart from '@/components/dashboard/history-chart';
import { useToast } from '@/hooks/use-toast';

const astronautImage = PlaceHolderImages.find(p => p.id === 'astronaut-face');

const initialAnalysis: AnalysisResult = {
  emotionalState: 'Awaiting analysis...',
  physicalDiscomfort: 'Awaiting analysis...',
  summary: 'No analysis has been run yet. Please select a simulation scenario to begin.',
  suggestions: [],
};

const stateToValue: Record<Scenario, number> = {
  stress: 2,
  fatigue: 1,
  calm: -1,
  happy: -2,
}

export default function Home() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult>(initialAnalysis);
  const [history, setHistory] = useState<WellbeingLog[]>([]);

  const handleSimulation = async (scenario: Scenario) => {
    setIsLoading(true);
    setAnalysisResult(prev => ({ ...prev, summary: '', suggestions: [] })); 

    try {
      const result = await getWellbeingAnalysis(scenario);
      if (result) {
        setAnalysisResult(result);
        const newLog: WellbeingLog = {
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          state: scenario,
          value: stateToValue[scenario],
        };
        setHistory(prev => [...prev, newLog].slice(-10)); 
      } else {
        throw new Error('Failed to get analysis.');
      }
    } catch (error) {
      console.error(error);
      setAnalysisResult(initialAnalysis);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'There was an error processing the request. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-background font-body">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-1 flex flex-col gap-8">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl shadow-lg">
              {astronautImage && (
                <Image
                  src={astronautImage.imageUrl}
                  alt={astronautImage.description}
                  fill
                  className="object-cover"
                  data-ai-hint={astronautImage.imageHint}
                  priority
                />
              )}
              <div className="absolute top-2 left-2 bg-black/50 text-white px-2 py-1 rounded-md text-xs font-semibold">
                LIVE FEED: ASTRONAUT 1
              </div>
            </div>
            <SimulationControls onSimulate={handleSimulation} isLoading={isLoading} />
          </div>

          
          <div className="lg:col-span-2 flex flex-col gap-8">
            <StatusDisplay
              emotionalState={analysisResult.emotionalState}
              physicalDiscomfort={analysisResult.physicalDiscomfort}
            />
            <SummaryDisplay summary={analysisResult.summary} isLoading={isLoading && !analysisResult.summary} />
            <SuggestionsDisplay suggestions={analysisResult.suggestions} isLoading={isLoading && analysisResult.suggestions.length === 0} />
          </div>
        </div>

        
        <div className="mt-8">
          <HistoryChart data={history} />
        </div>
      </div>
    </main>
  );
}

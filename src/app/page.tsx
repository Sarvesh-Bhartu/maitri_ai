'use client';

import { useState, useEffect, useRef } from 'react';
import { getWellbeingAnalysis } from '@/app/actions';
import type { AnalysisResult, WellbeingLog, Scenario } from '@/lib/types';
import Header from '@/components/layout/header';
import StatusDisplay from '@/components/dashboard/status-display';
import SummaryDisplay from '@/components/dashboard/summary-display';
import SuggestionsDisplay from '@/components/dashboard/suggestions-display';
import HistoryChart from '@/components/dashboard/history-chart';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Video } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';


const initialAnalysis: AnalysisResult = {
  emotionalState: 'Awaiting analysis...',
  physicalDiscomfort: 'Awaiting analysis...',
  summary: 'No analysis has been run yet. Please start the analysis to begin.',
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
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            setHasCameraPermission(true);
            if (videoRef.current) {
              videoRef.current.srcObject = stream;
            }
        } else {
            setHasCameraPermission(false);
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this app.',
        });
      }
    };

    getCameraPermission();
  }, [toast]);

  const handleAnalysis = async () => {
    setIsLoading(true);
    setAnalysisResult(prev => ({ ...prev, summary: '', suggestions: [] }));
    
    // In a real application, you would capture a frame from the video 
    // and audio snippet here to send for analysis.
    // For this demo, we'll continue to use a random scenario.
    const scenarios: Scenario[] = ['stress', 'fatigue', 'happy', 'calm'];
    const randomScenario = scenarios[Math.floor(Math.random() * scenarios.length)];

    try {
      const result = await getWellbeingAnalysis(randomScenario);
      if (result) {
        setAnalysisResult(result);
        const newLog: WellbeingLog = {
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          state: randomScenario,
          value: stateToValue[randomScenario],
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
             <Card className="shadow-lg">
                <CardHeader>
                    <CardTitle>Live Feed</CardTitle>
                    <CardDescription>Real-time audio and video monitoring.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-muted">
                        <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                        {hasCameraPermission === false && (
                             <div className="absolute inset-0 flex items-center justify-center p-4">
                                <Alert variant="destructive">
                                    <AlertTitle>Camera Access Required</AlertTitle>
                                    <AlertDescription>
                                        Please allow camera access to use this feature.
                                    </AlertDescription>
                                </Alert>
                            </div>
                        )}
                    </div>
                     <Button onClick={handleAnalysis} disabled={isLoading || !hasCameraPermission} className="w-full mt-4">
                        <Video className="mr-2 h-4 w-4" />
                        {isLoading ? 'Analyzing...' : 'Run Wellbeing Analysis'}
                    </Button>
                </CardContent>
            </Card>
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

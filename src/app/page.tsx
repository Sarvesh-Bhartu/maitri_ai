'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Video, AlertTriangle, Smile, Frown, Bot, FileText, Play, Pause, Power } from 'lucide-react';
import Header from '@/components/layout/header';
import { analyzeWellbeing, AnalysisResponse } from './actions';
import { Skeleton } from '@/components/ui/skeleton';
import { generateDialog } from '@/ai/flows/dialog-flow';
import { textToSpeech } from '@/ai/flows/tts-flow';

const ANALYSIS_INTERVAL = 3 * 60 * 1000; // 3 minutes
const ANALYSIS_DURATION = 1 * 60 * 1000; // 1 minute

export default function Home() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(null);
  const [hasPermissions, setHasPermissions] = useState(false);
  const [isAutoAnalysisRunning, setIsAutoAnalysisRunning] = useState(false);
  const [isSessionStarted, setIsSessionStarted] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analysisIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const analysisTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const getPermissions = async () => {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
          streamRef.current = stream;
          setHasPermissions(true);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } else {
          setHasPermissions(false);
        }
      } catch (error) {
        console.error('Error accessing media devices:', error);
        setHasPermissions(false);
        toast({
          variant: 'destructive',
          title: 'Media Access Denied',
          description: 'Please enable camera and microphone permissions in your browser settings.',
        });
      }
    };

    getPermissions();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (analysisIntervalRef.current) clearInterval(analysisIntervalRef.current);
      if (analysisTimeoutRef.current) clearTimeout(analysisTimeoutRef.current);
    };
  }, [toast]);

  const handleAnalysis = useCallback(async (isManual: boolean = false) => {
    if (!videoRef.current || isLoading) return;
    setIsLoading(true);
    if(isManual) {
        setAnalysisResult(null);
    }

    try {
      // Speak first, then analyze
      const dialogText = await generateDialog();
      const audioData = await textToSpeech(dialogText.dialog);
      
      if (audioRef.current && audioData) {
        audioRef.current.src = audioData;
        await audioRef.current.play().catch(e => console.error("Audio play failed:", e));
      }
      
      // Capture image after speaking
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const imageDataUri = canvas.toDataURL('image/jpeg');

      const result = await analyzeWellbeing({
        photoDataUri: imageDataUri,
      });
      setAnalysisResult(result);

    } catch (error) {
      console.error('Analysis failed:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'An error occurred during the analysis.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, toast]);
  
  const runManualAnalysis = () => {
    handleAnalysis(true);
  };

  const startAutoAnalysis = useCallback(() => {
    setIsAutoAnalysisRunning(true);
    handleAnalysis(false); 

    analysisIntervalRef.current = setInterval(() => {
      handleAnalysis(false);
      analysisTimeoutRef.current = setTimeout(() => {
        // This is a placeholder for "stopping" analysis.
        // In a real scenario, you might stop recording or processing.
      }, ANALYSIS_DURATION);
    }, ANALYSIS_INTERVAL);
  }, [handleAnalysis]);

  const stopAutoAnalysis = () => {
    setIsAutoAnalysisRunning(false);
    if (analysisIntervalRef.current) {
      clearInterval(analysisIntervalRef.current);
      analysisIntervalRef.current = null;
    }
    if (analysisTimeoutRef.current) {
      clearTimeout(analysisTimeoutRef.current);
      analysisTimeoutRef.current = null;
    }
  };

  const handleStartSession = () => {
    setIsSessionStarted(true);
    // Play a short, silent audio clip to unlock audio playback
    if (audioRef.current) {
      audioRef.current.play().catch(e => console.error("Audio context unlock failed:", e));
    }
  };
  
  const getStatusIcon = () => {
    if (isLoading) return <Skeleton className="h-10 w-10 rounded-full" />;
    if (!analysisResult) return <Smile className="h-10 w-10 text-muted-foreground" />;
    if (analysisResult.isCritical) return <AlertTriangle className="h-10 w-10 text-destructive animate-pulse" />;
    if (analysisResult.isNegative) return <Frown className="h-10 w-10 text-yellow-500" />;
    return <Smile className="h-10 w-10 text-green-500" />;
  }

  return (
    <main className="min-h-screen bg-background font-body">
      <Header />
      <div className="container mx-auto px-4 py-8 flex flex-col gap-8">
          
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Live Input &amp; Control</CardTitle>
            <CardDescription>Real-time monitoring and analysis controls.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 relative aspect-video w-full overflow-hidden rounded-xl bg-muted">
                <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                {!hasPermissions && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                      <Alert variant="destructive">
                        <AlertTitle>Permissions Required</AlertTitle>
                        <AlertDescription>
                            Please allow camera and microphone access.
                        </AlertDescription>
                    </Alert>
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-4 justify-center">
                 {!isSessionStarted ? (
                  <Button onClick={handleStartSession} disabled={!hasPermissions}>
                    <Power className="mr-2" />
                    Start Session
                  </Button>
                ) : (
                  <>
                    <Button onClick={runManualAnalysis} disabled={isLoading || !hasPermissions || isAutoAnalysisRunning}>
                      <Video className="mr-2" />
                      {isLoading ? 'Analyzing...' : 'Run Manual Analysis'}
                    </Button>
                    {isAutoAnalysisRunning ? (
                      <Button onClick={stopAutoAnalysis} variant="outline">
                        <Pause className="mr-2" />
                        Stop Automated Analysis
                      </Button>
                    ) : (
                      <Button onClick={startAutoAnalysis} variant="outline" disabled={!hasPermissions}>
                        <Play className="mr-2" />
                        Start Automated Analysis
                      </Button>
                    )}
                  </>
                )}
                 <audio ref={audioRef} className="hidden" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Analysis Results</CardTitle>
            <CardDescription>Immediate outcome of the AI-powered wellbeing analysis.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
              <div className="flex items-start gap-4 p-4 rounded-lg bg-card border">
                {getStatusIcon()}
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border-b md:border-b-0 md:border-r md:pr-4 pb-2 md:pb-0">
                    <p className="text-sm text-muted-foreground">Detected State</p>
                    {isLoading && !analysisResult ? (
                        <Skeleton className="h-6 w-1/2 mt-1" />
                    ) : (
                      <p className="text-lg font-semibold">{analysisResult?.emotionalState ?? 'Awaiting analysis...'}</p>
                    )}
                      {analysisResult && (
                        <p className="text-xs text-muted-foreground italic">Reasoning: {analysisResult.emotionalStateReasoning}</p>
                      )}
                  </div>
                    <div>
                    <p className="text-sm text-muted-foreground">Detected Posture</p>
                    {isLoading && !analysisResult ? (
                        <Skeleton className="h-6 w-1/2 mt-1" />
                    ) : (
                      <p className="text-lg font-semibold">{analysisResult?.posture ?? 'Awaiting analysis...'}</p>
                    )}
                    {analysisResult && (
                        <p className="text-xs text-muted-foreground italic">Reasoning: {analysisResult.postureReasoning}</p>
                      )}
                  </div>
                </div>
              </div>
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-6 w-6" />
              Mission Report
            </CardTitle>
            <CardDescription>A detailed summary for monitoring and review.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && !analysisResult ? (
              <div className="space-y-4">
                  <Skeleton className="h-4 w-1/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
              </div>
            ) : analysisResult ? (
              <div className="space-y-4 whitespace-pre-wrap font-mono text-sm p-4 bg-muted/50 rounded-md border">
                {analysisResult.report}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Run an analysis to generate a report.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

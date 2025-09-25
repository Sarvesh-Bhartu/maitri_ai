'use client';

import { useState, useEffect, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Video, Mic, AlertTriangle, Smile, Frown, Bot } from 'lucide-react';
import Header from '@/components/layout/header';
import { analyzeWellbeing, AnalysisResponse } from './actions';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(null);
  const [hasPermissions, setHasPermissions] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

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
    };
  }, [toast]);

  const handleAnalysis = async () => {
    if (!videoRef.current) return;
    setIsLoading(true);
    setAnalysisResult(null);

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const imageDataUri = canvas.toDataURL('image/jpeg');

    // In a real app, you would also capture audio data here.
    // For this demo, we'll just pass the video frame.

    try {
      const result = await analyzeWellbeing({
        photoDataUri: imageDataUri,
        // audioDataUri would be passed here in a real scenario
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
  };

  const renderActions = () => {
    if (!analysisResult) return null;
    const { actions } = analysisResult;
    return (
      <div className="space-y-2">
        {actions.map((action, index) => (
          <div key={index} className="flex items-center gap-3 p-2 bg-muted/50 rounded-md">
            <Bot className="h-5 w-5 text-primary" />
            <span className="text-sm">{action}</span>
          </div>
        ))}
      </div>
    );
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
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-1 flex flex-col gap-8">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Live Input</CardTitle>
                <CardDescription>Real-time audio and video monitoring.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-muted">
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
                <Button onClick={handleAnalysis} disabled={isLoading || !hasPermissions} className="w-full mt-4">
                  <Video className="mr-2" />
                  {isLoading ? 'Analyzing...' : 'Run Analysis'}
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2 flex flex-col gap-8">
            <Card className="shadow-md">
              <CardHeader>
                <CardTitle>Analysis Results</CardTitle>
                <CardDescription>Outcome of the AI-powered wellbeing analysis.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                 <div className="flex items-start gap-4 p-4 rounded-lg bg-card border">
                   {getStatusIcon()}
                    <div className="flex-1 space-y-2">
                      <div className="border-b pb-2">
                        <p className="text-sm text-muted-foreground">Detected State</p>
                        {isLoading ? (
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
                        {isLoading ? (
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
                <div>
                  <h3 className="font-semibold mb-2">Recommended Actions</h3>
                  {isLoading && !analysisResult ? (
                    <div className="space-y-2">
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-8 w-4/5" />
                    </div>
                  ) : analysisResult ? renderActions() : (
                    <p className="text-sm text-muted-foreground">Run an analysis to see recommended actions.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </main>
  );
}

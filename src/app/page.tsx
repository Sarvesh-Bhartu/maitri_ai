'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { analyzeWellbeing } from '@/app/actions';
import Header from '@/components/layout/header';
import LiveInput from '@/components/layout/live-input';
import ResultsPanel from '@/components/layout/results-panel';
import ControlPanel from '@/components/layout/control-panel';
import MissionReport from '@/components/layout/mission-report';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Bot, Mic, MicOff, User } from 'lucide-react';
import { textToSpeech } from '@/ai/flows/tts-flow';
import { speechToText } from '@/ai/flows/stt-flow';
import { runSupportDialog } from '@/ai/flows/support-dialog-flow';
import type { SupportDialogInput } from '@/ai/flows/types';
import { generateDialog } from '@/ai/flows/dialog-flow';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

type ConversationEntry = {
  speaker: 'user' | 'assistant';
  text: string;
};

export default function Home() {
  const { toast } = useToast();
  const [hasCameraPermission, setHasCameraPermission] = useState(false);
  const [isSessionStarted, setIsSessionStarted] = useState(false);
  const [isAutoAnalysis, setIsAutoAnalysis] = useState(false);
  const [isManualAnalysis, setIsManualAnalysis] = useState(false);
  const [emotion, setEmotion] = useState('');
  const [emotionReason, setEmotionReason] = useState('');
  const [posture, setPosture] = useState('');
  const [postureReason, setPostureReason] = useState('');
  const [report, setReport] = useState('No report generated yet.');
  const [isAssistantSpeaking, setIsAssistantSpeaking] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [conversation, setConversation] = useState<ConversationEntry[]>([]);
  const [isListening, setIsListening] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const analysisIntervalRef = useRef<NodeJS.Timeout>();
  const autoAnalysisTimerRef = useRef<NodeJS.Timeout>();
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const conversationHistoryRef = useRef<string[]>([]);

  const speak = useCallback(async (text: string) => {
    if (!text) return;
    setIsAssistantSpeaking(true);
    try {
      const audioData = await textToSpeech(text);
      if (audioRef.current && audioData) {
        audioRef.current.src = audioData;
        await audioRef.current.play();
        // Reset speaking state when audio finishes
        audioRef.current.onended = () => setIsAssistantSpeaking(false);
      } else {
        setIsAssistantSpeaking(false);
      }
    } catch (error) {
      console.error("TTS failed:", error);
      setIsAssistantSpeaking(false);
      toast({
        variant: 'destructive',
        title: 'Text-to-Speech Error',
        description: 'Could not play audio response.',
      });
    }
  }, [toast]);
  
  const handleAnalysis = useCallback(async (isManual = false) => {
    if (isManual) {
      setIsManualAnalysis(true);
    }
  
    try {
      if (videoRef.current?.srcObject) {
        const { response } = await generateDialog({ context: 'Starting a routine wellbeing check.' });
        await speak(response);
  
        const stream = videoRef.current.srcObject as MediaStream;
        const track = stream.getVideoTracks()[0];
        const imageCapture = new ImageCapture(track);
        const imageBitmap = await imageCapture.grabFrame();
  
        // Convert ImageBitmap to Blob
        const canvas = document.createElement('canvas');
        canvas.width = imageBitmap.width;
        canvas.height = imageBitmap.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(imageBitmap, 0, 0);
          canvas.toBlob(async (blob) => {
            if (blob) {
              const reader = new FileReader();
              reader.readAsDataURL(blob);
              reader.onloadend = async () => {
                const base64data = reader.result as string;
                const result = await analyzeWellbeing(base64data);
                if (result) {
                  setEmotion(result.emotion);
                  setEmotionReason(result.emotionReason);
                  setPosture(result.posture);
                  setPostureReason(result.postureReason);
                  setReport(result.report);
                }
              };
            }
          }, 'image/jpeg');
        }
      }
    } catch (error) {
      console.error('Analysis failed', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not analyze the video frame.',
      });
    } finally {
      if (isManual) {
        setIsManualAnalysis(false);
      }
    }
  }, [speak, toast]);

  const startAutoAnalysis = useCallback(() => {
    // Run once immediately, then set interval
    handleAnalysis();
    analysisIntervalRef.current = setInterval(() => {
        handleAnalysis();
    }, 60 * 1000); // Run analysis for 1 minute

    // Then set a timer to stop it and wait for the next cycle
    autoAnalysisTimerRef.current = setTimeout(() => {
        if (analysisIntervalRef.current) {
            clearInterval(analysisIntervalRef.current);
        }
        // Wait 3 minutes before starting again
        setTimeout(startAutoAnalysis, 3 * 60 * 1000); 
    }, 60 * 1000);

  }, [handleAnalysis]);

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setHasCameraPermission(true);
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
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

  const handleStartSession = () => {
    if (!hasCameraPermission) {
      toast({
        variant: 'destructive',
        title: 'Camera Not Available',
        description: 'Please grant camera access to start the session.',
      });
      return;
    }
    setIsSessionStarted(true);
  };

  const toggleAutoAnalysis = () => {
    setIsAutoAnalysis((prev) => {
      const isStarting = !prev;
      if (isStarting) {
        startAutoAnalysis();
      } else {
        if (analysisIntervalRef.current) clearInterval(analysisIntervalRef.current);
        if (autoAnalysisTimerRef.current) clearTimeout(autoAnalysisTimerRef.current);
      }
      return isStarting;
    });
  };

  const openSupportDialog = async () => {
    setIsDialogOpen(true);
    setConversation([]);
    conversationHistoryRef.current = [];
    const initialPrompt = "Hello, I'm Maitri. I'm here to listen. What's on your mind?";
    setConversation([{ speaker: 'assistant', text: initialPrompt }]);
    await speak(initialPrompt);
  };

  const startListening = () => {
    if (streamRef.current && !isListening && !isAssistantSpeaking) {
      mediaRecorderRef.current = new MediaRecorder(streamRef.current);
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = reader.result as string;
          audioChunksRef.current = [];
          try {
            const { text } = await speechToText({ audioDataUri: base64Audio });
            if (text) {
              setConversation(prev => [...prev, { speaker: 'user', text }]);
              conversationHistoryRef.current.push(`User: ${text}`);

              const dialogInput: SupportDialogInput = {
                userInput: text,
                history: conversationHistoryRef.current.join('\n'),
              };
              const { response } = await runSupportDialog(dialogInput);
              setConversation(prev => [...prev, { speaker: 'assistant', text: response }]);
              conversationHistoryRef.current.push(`Assistant: ${response}`);
              await speak(response);
            }
          } catch (error) {
            console.error("STT or Dialog flow failed:", error);
            toast({ variant: "destructive", title: "Could not process audio." });
          }
        };
      };
      audioChunksRef.current = [];
      mediaRecorderRef.current.start();
      setIsListening(true);
    }
  };

  const stopListening = () => {
    if (mediaRecorderRef.current && isListening) {
      mediaRecorderRef.current.stop();
      setIsListening(false);
    }
  };

  useEffect(() => {
    return () => {
      if (analysisIntervalRef.current) clearInterval(analysisIntervalRef.current);
      if (autoAnalysisTimerRef.current) clearTimeout(autoAnalysisTimerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return (
    <main className="min-h-screen bg-background font-body">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2">
            <LiveInput videoRef={videoRef} hasCameraPermission={hasCameraPermission} />
          </div>
          <div className="space-y-8">
            <ControlPanel
              isAutoAnalysis={isAutoAnalysis}
              isManualAnalysis={isManualAnalysis}
              isSessionStarted={isSessionStarted}
              isAssistantSpeaking={isAssistantSpeaking}
              onToggleAutoAnalysis={toggleAutoAnalysis}
              onManualAnalysis={() => handleAnalysis(true)}
              onStartSession={handleStartSession}
              onOpenDialog={openSupportDialog}
              onToggleAssistantAudio={() => {}}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <ResultsPanel
              emotion={emotion}
              emotionReason={emotionReason}
              posture={posture}
              postureReason={postureReason}
              isLoading={isManualAnalysis}
            />
          </div>
          <div className="space-y-8">
            <MissionReport report={report} />
          </div>
        </div>
      </div>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Support Dialog</DialogTitle>
            <DialogDescription>
              Speak with your AI companion, Maitri.
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="h-64 p-4 border rounded-md">
            <div className="space-y-4">
              {conversation.map((entry, index) => (
                <div key={index} className={cn("flex items-end gap-2", entry.speaker === 'user' ? 'justify-end' : 'justify-start')}>
                    {entry.speaker === 'assistant' && <Bot className="h-6 w-6 shrink-0" />}
                    <div className={cn("max-w-[75%] rounded-lg p-3 text-sm", entry.speaker === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                        <p>{entry.text}</p>
                    </div>
                    {entry.speaker === 'user' && <User className="h-6 w-6 shrink-0" />}
                </div>
              ))}
               {isListening && <p className="text-sm text-center text-muted-foreground animate-pulse">Listening...</p>}
               {isAssistantSpeaking && <p className="text-sm text-center text-muted-foreground animate-pulse">Assistant is speaking...</p>}
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button
                onClick={isListening ? stopListening : startListening}
                disabled={isAssistantSpeaking}
                size="lg"
                className={cn("w-full", isListening && "bg-destructive hover:bg-destructive/90")}
            >
                {isListening ? <MicOff className="mr-2" /> : <Mic className="mr-2" />}
                {isListening ? 'Stop Listening' : 'Press to Speak'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <audio ref={audioRef} className="hidden" />
    </main>
  );
}

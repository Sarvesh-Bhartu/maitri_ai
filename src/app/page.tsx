'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bot, Mic, MicOff, Power } from 'lucide-react';
import Header from '@/components/layout/header';
import { textToSpeech } from '@/ai/flows/tts-flow';
import { speechToText } from '@/ai/flows/stt-flow';
import { runSupportDialog } from '@/ai/flows/support-dialog-flow';
import { SupportDialogInput } from '@/ai/flows/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

export default function Home() {
  const { toast } = useToast();
  const [hasPermissions, setHasPermissions] = useState(false);
  const [isSessionStarted, setIsSessionStarted] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isAssistantSpeaking, setIsAssistantSpeaking] = useState(false);
  const [conversation, setConversation] = useState<{ speaker: 'user' | 'assistant'; text: string }[]>([]);
  const conversationHistoryRef = useRef<string[]>([]);
  
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const speak = useCallback(async (text: string) => {
    if (!text) return;
    setIsAssistantSpeaking(true);
    try {
      const audioData = await textToSpeech(text);
      if (audioRef.current && audioData) {
        audioRef.current.src = audioData;
        await audioRef.current.play();
        audioRef.current.onended = () => setIsAssistantSpeaking(false);
      } else {
        setIsAssistantSpeaking(false);
      }
    } catch (error) {
      console.error("TTS failed:", error);
      setIsAssistantSpeaking(false);
      toast({ variant: 'destructive', title: 'Text-to-Speech Error', description: 'Could not play audio response.' });
    }
  }, [toast]);

  const getPermissions = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        setHasPermissions(true);
      } else {
        setHasPermissions(false);
        toast({ variant: 'destructive', title: 'Audio Access Denied', description: 'Please enable microphone permissions.' });
      }
    } catch (error) {
      console.error('Error accessing media devices:', error);
      setHasPermissions(false);
      toast({ variant: 'destructive', title: 'Media Access Denied', description: 'Please enable microphone permissions in your browser settings.' });
    }
  };
  
  const handleStartSession = async () => {
    if (!hasPermissions) {
      await getPermissions();
    }
    if (hasPermissions) {
      setIsSessionStarted(true);
      const initialPrompt = "Hello, I'm Maitri, your personal wellbeing assistant. How can I help you today?";
      setConversation(prev => [...prev, { speaker: 'assistant', text: initialPrompt }]);
      await speak(initialPrompt);
    }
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
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <main className="min-h-screen bg-background font-body">
      <Header />
      <div className="container mx-auto px-4 py-8 flex flex-col items-center justify-center gap-8 h-[calc(100vh-80px)]">
        <Card className="shadow-lg w-full max-w-2xl h-full flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Bot /> Conversational Assistant</CardTitle>
            <CardDescription>
              Your personal AI companion. Press the microphone to talk.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col gap-4">
            <ScrollArea className="flex-1 rounded-md border p-4 space-y-4">
              {conversation.map((entry, index) => (
                <div key={index} className={cn("flex items-end gap-2", entry.speaker === 'user' ? 'justify-end' : 'justify-start')}>
                  {entry.speaker === 'assistant' && <Bot className="h-6 w-6 shrink-0" />}
                  <div className={cn("max-w-[75%] rounded-lg p-3 text-sm", entry.speaker === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                    <p>{entry.text}</p>
                  </div>
                </div>
              ))}
              {isListening && <p className="text-sm text-center text-muted-foreground animate-pulse">Listening...</p>}
              {isAssistantSpeaking && <p className="text-sm text-center text-muted-foreground animate-pulse">Assistant is speaking...</p>}
            </ScrollArea>
            <div className="flex flex-col items-center justify-center gap-4 pt-4">
              {!isSessionStarted ? (
                <Button onClick={handleStartSession} size="lg">
                  <Power className="mr-2" />
                  Start Session
                </Button>
              ) : (
                <Button
                  onClick={isListening ? stopListening : startListening}
                  disabled={isAssistantSpeaking}
                  size="lg"
                  className={cn("w-full", isListening && "bg-destructive hover:bg-destructive/90")}
                >
                  {isListening ? <MicOff className="mr-2" /> : <Mic className="mr-2" />}
                  {isListening ? 'Stop Listening' : 'Press to Speak'}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
        <audio ref={audioRef} className="hidden" />
      </div>
    </main>
  );
}

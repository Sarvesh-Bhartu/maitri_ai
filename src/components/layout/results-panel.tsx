import type { FC } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

interface ResultsPanelProps {
  emotion: string;
  emotionReason: string;
  posture: string;
  postureReason: string;
  isLoading: boolean;
}

const emotionEmojis: { [key: string]: string } = {
  Happy: '😊',
  Sad: '😔',
  Neutral: '😐',
  Stressed: '😟',
  Anxious: '😬',
  Fatigued: '😴',
};

const ResultsPanel: FC<ResultsPanelProps> = ({
  emotion,
  emotionReason,
  posture,
  postureReason,
  isLoading,
}) => {
  const getEmoji = (emotion: string) => emotionEmojis[emotion] || '';

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Analysis Results</CardTitle>
        <CardDescription>
          AI-powered assessment of the astronaut&apos;s wellbeing.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h3 className="font-semibold mb-2">Emotional State</h3>
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-6 w-1/4" />
              <Skeleton className="h-4 w-full" />
            </div>
          ) : (
            <>
              <Badge variant={emotion === 'Neutral' || emotion === 'Happy' || emotion === 'Relaxed' ? 'default' : 'destructive'}>
                {getEmoji(emotion)} {emotion || 'N/A'}
              </Badge>
              <p className="text-sm text-muted-foreground mt-2">{emotionReason}</p>
            </>
          )}
        </div>
        <div>
          <h3 className="font-semibold mb-2">Physical Posture</h3>
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-6 w-1/4" />
              <Skeleton className="h-4 w-full" />
            </div>
          ) : (
            <>
              <Badge variant={posture === 'Upright' || posture === 'Relaxed' ? 'default' : 'destructive'}>
                {posture || 'N/A'}
              </Badge>
              <p className="text-sm text-muted-foreground mt-2">{postureReason}</p>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ResultsPanel;

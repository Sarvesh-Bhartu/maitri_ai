'use server';

import { generateWellbeingSuggestions } from '@/ai/flows/generate-wellbeing-suggestions';
import { summarizeWellbeingData } from '@/ai/flows/summarize-wellbeing-data';
import type { AnalysisResult, Scenario } from '@/lib/types';

type ScenarioData = {
  emotionalState: string;
  physicalDiscomfort: string;
  audioAnalysis: string;
  videoAnalysis: string;
};

const scenarioMap: Record<Scenario, ScenarioData> = {
  stress: {
    emotionalState: 'High Stress & Anxiety',
    physicalDiscomfort: 'Tense shoulders and clenched jaw',
    audioAnalysis: 'Voice is tense and high-pitched. Speech is rapid and occasionally stammers.',
    videoAnalysis: 'Facial expression shows furrowed brow and tight lips. Frequent self-touching gestures like rubbing neck.',
  },
  fatigue: {
    emotionalState: 'Fatigue & Low Energy',
    physicalDiscomfort: 'Slouched posture, head drooping',
    audioAnalysis: 'Voice is monotonous and low in volume. Speech is slow with long pauses.',
    videoAnalysis: 'Eyes are heavy-lidded with dark circles. Yawning observed multiple times. Slow, lethargic movements.',
  },
  happy: {
    emotionalState: 'Happy & Content',
    physicalDiscomfort: 'Relaxed and upright posture',
    audioAnalysis: 'Voice tone is warm and varied in pitch. Speech is fluent and at a moderate pace.',
    videoAnalysis: 'Genuine smile (Duchenne smile) observed, with crinkling around the eyes. Engaged and alert expression.',
  },
  calm: {
    emotionalState: 'Calm & Focused',
    physicalDiscomfort: 'Neutral, comfortable posture',
    audioAnalysis: 'Voice is steady and clear. Speech is deliberate and evenly paced.',
    videoAnalysis: 'Facial expression is neutral and relaxed. Gaze is steady and focused. Minimal fidgeting.',
  },
};

export async function getWellbeingAnalysis(scenario: Scenario): Promise<AnalysisResult | null> {
  try {
    const data = scenarioMap[scenario];
    if (!data) {
      throw new Error('Invalid scenario selected');
    }

    const [summaryResult, suggestionsResult] = await Promise.all([
      summarizeWellbeingData({
        emotionalStateDetected: data.emotionalState,
        physicalDiscomfortDetected: data.physicalDiscomfort,
        audioAnalysis: data.audioAnalysis,
        videoAnalysis: data.videoAnalysis,
      }),
      generateWellbeingSuggestions({
        emotionalState: data.emotionalState,
        physicalDiscomfort: data.physicalDiscomfort,
      }),
    ]);

    return {
      summary: summaryResult.summary,
      suggestions: suggestionsResult.suggestions,
      emotionalState: data.emotionalState,
      physicalDiscomfort: data.physicalDiscomfort,
    };
  } catch (error) {
    console.error('Error in getWellbeingAnalysis:', error);
    return null;
  }
}

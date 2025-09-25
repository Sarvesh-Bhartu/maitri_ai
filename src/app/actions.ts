'use server';
import { PostureAnalysisInput } from '@/ai/flows/types';
import { EmotionAnalysisInput } from '@/ai/flows/types';
import { ReportInput } from '@/ai/flows/types';
import { analyzePosture } from '@/ai/flows/posture-analysis';
import { analyzeEmotions } from '@/ai/flows/emotion-analysis';
import { generateReport } from '@/ai/flows/report-flow';

export interface AnalysisInput {
  photoDataUri: string;
}

export interface AnalysisResponse {
  emotionalState: string;
  emotionalStateReasoning: string;
  posture: string;
  postureReasoning: string;
  isNegative: boolean;
  isCritical: boolean;
  actions: string[];
  report: string;
}

export async function analyzeWellbeing(input: AnalysisInput): Promise<AnalysisResponse> {
  const [emotionResult, postureResult] = await Promise.all([
    analyzeEmotions(input as EmotionAnalysisInput),
    analyzePosture(input as PostureAnalysisInput),
  ]);

  const { emotionalState, isNegative, emotionalStateReasoning } = emotionResult;
  const { posture, isCriticalPosture, postureReasoning } = postureResult;

  let isCritical = false;
  let actions: string[] = [];

  if (isNegative || isCriticalPosture) {
     if (isCriticalPosture) {
      isCritical = true;
      actions = [
        'Initiating Support Dialog...',
        'Encrypting report for transmission...',
        'Transmitting report to ground control...',
        'Logging critical event to secure log...',
        'Continuing monitoring.',
      ];
    } else {
      actions = [
        'Initiating Support Dialog...',
        'Logging event for review...',
        'Recommending evidence-based action (e.g., stretching)...',
        'Continuing monitoring.',
      ];
    }
  } else {
    actions = ['Astronaut state appears stable. Continuing monitoring.'];
  }
  
  const reportInput: ReportInput = {
    emotionalState,
    emotionalStateReasoning,
    posture,
    postureReasoning,
    isCritical,
    isNegative,
    recommendedActions: actions
  };
  
  const reportResult = await generateReport(reportInput);

  return {
    emotionalState,
    emotionalStateReasoning,
    posture,
    postureReasoning,
    isNegative,
    isCritical,
    actions,
    report: reportResult.report,
  };
}

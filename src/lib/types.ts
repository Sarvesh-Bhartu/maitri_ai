export type Scenario = 'calm' | 'stress' | 'fatigue' | 'happy';

export type AnalysisResult = {
  emotionalState: string;
  physicalDiscomfort: string;
  summary: string;
  suggestions: string[];
};

export type WellbeingLog = {
  time: string;
  state: Scenario;
  value: number;
};

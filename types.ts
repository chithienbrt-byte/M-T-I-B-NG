
export interface InvestigationResult {
  identity?: string;
  confidence: number;
  summary: string;
  socialMediaProfiles: { platform: string; url: string; handle?: string }[];
  publicRecords: { type: string; details: string; sourceUrl: string }[];
  visualAttributes: {
    ageRange?: string;
    gender?: string;
    distinguishingFeatures: string[];
  };
  groundingSources: Array<{
    title: string;
    uri: string;
  }>;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  image: string;
  description: string;
  result: InvestigationResult;
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  SCANNING = 'SCANNING',
  SEARCHING = 'SEARCHING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

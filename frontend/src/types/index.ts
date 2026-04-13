export type ClaimStatus = 'pending' | 'processing' | 'completed' | 'error';
export type SourcePlatform = 'Telegram' | 'Extension' | 'Web';
export type ConfidenceLevel = 'Low' | 'Medium' | 'High';
export type SourceType = 'Registry' | 'Media' | 'Science';

export interface Source {
  id: string;
  url: string;
  source_type: SourceType;
  trust_level: number;
}

export interface ContradictionItem {
  id: number;
  title: string;
  description: string;
  original_text: string;
  fake_text: string;
}

export interface Report {
  id: string;
  claim_id: string;
  summary_text: string;
  contradictions_found: number;
  contradictions: ContradictionItem[];
  generated_at: string;
}

export interface Score {
  id: string;
  score_value: number;
  confidence_level: ConfidenceLevel;
  calculated_at: string;
}

export interface Claim {
  id: string;
  content_body: string;
  source_platform: SourcePlatform;
  status: ClaimStatus;
  created_at: string;
  report?: Report;
  score?: Score;
  sources: Source[];
}

export interface ClaimListItem {
  id: string;
  content_body: string;
  status: ClaimStatus;
  created_at: string;
  score_value?: number;
}

export interface ClaimListResponse {
  items: ClaimListItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface RebuttalResponse {
  id: string;
  report_id: string;
  image_url?: string;
  text_content: string;
  created_at: string;
}

export interface ExportResponse {
  rebuttal: RebuttalResponse;
  share_text: string;
  card_preview: {
    verdict: string;
    score: number;
    summary: string;
    contradictions: number;
  };
}

export type Screen = 'home' | 'processing' | 'report' | 'diff' | 'history' | 'export';

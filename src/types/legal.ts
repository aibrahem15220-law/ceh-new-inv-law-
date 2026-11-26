export type AmendmentCategory =
  | 'all'
  | 'incorporation'
  | 'capital'
  | 'governance'
  | 'restructuring'
  | 'conference';

export type ChangeType = 'substituted' | 'added' | 'repealed' | 'transitional' | 'conference';

export interface LegalAmendment {
  id: string;
  articleNumber: string;
  btnLabel: string;
  title: string;
  category: Exclude<AmendmentCategory, 'all'>;
  changeType: ChangeType;
  beforeSource: string;
  afterSource: string;
  beforeText: string;
  afterText: string;
  summary: string[];
  conferenceComment?: string;
  tags: string[];
}

export interface ChatMessage {
  id: string;
  postNumber: number;
  role: 'user' | 'assistant';
  timestamp: string;
  queryText?: string;
  amendments?: LegalAmendment[];
  notFoundArticle?: string;
  isWelcome?: boolean;
  isGeneralSummary?: boolean;
}

export interface ConferenceSpeakerHighlight {
  id: string;
  speaker: string;
  role: string;
  theme: string;
  points: string[];
  relatedIds: string[];
}

export type ActiveTab = 'assistant' | 'comparison' | 'conference';

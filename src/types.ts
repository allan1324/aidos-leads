export interface AidosService {
  id: string;
  category: string; // e.g. "Social Media Management", "Studio Photography"
  name: string; // e.g. "Grow Package", "Budget Bliss"
  price: string; // e.g. "₦1,000,000 per month" or "₦150,000"
  description?: string;
  isCustom?: boolean;
}

export type LeadStatus =
  | 'Not Called'
  | 'Called'
  | 'Interested'
  | 'Follow Up'
  | 'Not Interested'
  | 'Wrong Number'
  | 'Not a Fit'
  | 'Do Not Contact';

export interface Lead {
  id: string; // Can be Google Place ID or generated ID
  placeId?: string;
  name: string;
  phone: string;
  whatsapp?: string;
  industry: string;
  location: string;
  website?: string;
  mapsUrl?: string;
  socials?: string;
  recommendedService: string;
  relevantPackage?: string;
  price: string;
  secondaryService?: string;
  qualificationScore: number; // out of 100
  scoringDetails?: {
    abilityToPay: number; // max 35
    needForAidos: number; // max 35
    growthUrgency: number; // max 15
    contactability: number; // max 10
    evidenceQuality: number; // max 5
  };
  affordabilityConfidence: string; // e.g., "High", "Moderate", "Low"
  overview: string;
  limitations: string;
  evidence: string;
  reasonsNeed: string;
  reasonsAfford: string;
  values: string;
  wantHear: string;
  pitchAngle: string;
  personDepartment?: string;
  manualCallOpening: string;
  sourceLinks: string[];
  status: LeadStatus;
  createdAt: string;
  batchId?: string;
}

export interface AppSettings {
  defaultLocation: string;
  preferredCities: string[];
  minQualificationScore: number;
  googleMapsApiKey?: string;
  geminiApiKey?: string;
}

export interface ResearchProgress {
  status: 'idle' | 'searching' | 'analyzing' | 'filtering' | 'generating' | 'completed' | 'failed';
  message: string;
  percentage: number;
}

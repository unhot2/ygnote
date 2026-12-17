export interface GiftEventSource {
  type: string;
  name: string;
  url: string;
}

export interface GiftEvent {
  id: string;
  title: string;
  prizeSummary: string;
  prizeDetail: string;
  category: string;
  applyMethodTags: string[];
  applyMethodSteps: string[];
  startDate: string;
  endDate: string;
  source: GiftEventSource;
  collectedAt: string;
  thumbnailUrl?: string;
  notes?: string;
}

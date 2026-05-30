import { CompetitorVideo, StudioTopic, TrendTopic } from './analysis';

export interface StrategyData {
  competitors: CompetitorVideo[];
  studioTopics: StudioTopic[];
  trends: TrendTopic[];
  lastUpdated: string; // ISO Date
}

import { ParsedTopic } from '@/lib/services/parser.service';

export interface ResearchState {
  studioTopics: ParsedTopic[];
  selectedTopics: ParsedTopic[];
}

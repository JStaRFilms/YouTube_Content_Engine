export interface ParsedTopic {
  topic: string;
  volume?: 'High' | 'Medium' | 'Low';
  competition?: 'High' | 'Medium' | 'Low';
}

export async function parseYouTubeStudioHTML(htmlContent: string): Promise<ParsedTopic[]> {
  // Implementation for FR-002: YouTube Studio Data Parser
  // For now, returning a mock implementation to satisfy types
  
  // Real implementation would use cheerio to parse the HTML
  console.log('Parsing HTML content length:', htmlContent.length);
  
  return [
    { topic: 'Mock Topic 1', volume: 'High', competition: 'Medium' },
    { topic: 'Mock Topic 2', volume: 'Medium', competition: 'Low' },
  ];
}

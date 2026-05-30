import * as cheerio from 'cheerio';
import { StudioTopic } from '@/types/analysis';

// Re-export for backward compatibility if needed, or just use StudioTopic
export type ParsedTopic = StudioTopic;

export async function parseYouTubeStudioHTML(htmlContent: string): Promise<StudioTopic[]> {
  const $ = cheerio.load(htmlContent);
  const topics: StudioTopic[] = [];

  // Strategy 1: Specific YouTube Studio "Research" tab structure (Deep Dive / Inspiration)
  // Target: <yta-content-inspiration-freeform-topic-card>
  $('yta-content-inspiration-freeform-topic-card').each((_, element) => {
    const card = $(element);
    
    // Extract Topic
    // The topic is in a <p> tag inside .txt.move-into-place
    const topic = card.find('.txt p').first().text().trim();
    
    // Extract Metadata (Volume, Content Gap) from 'additional-label' attribute or class
    // Format examples: "High volume · Content gap", "Medium volume", "Low volume"
    const labelRaw = card.attr('additional-label') || card.find('.additional-label').text();
    const label = labelRaw ? labelRaw.trim() : '';
    
    if (topic) {
        let volume: 'High' | 'Medium' | 'Low' = 'Medium'; // Default
        let competition: 'High' | 'Medium' | 'Low' = 'High'; // Default assumption for non-gap

        // Parse Volume
        if (label.toLowerCase().includes('high volume')) volume = 'High';
        else if (label.toLowerCase().includes('medium volume')) volume = 'Medium';
        else if (label.toLowerCase().includes('low volume')) volume = 'Low';
        
        // Parse Competition / Opportunity
        // "Content gap" implies high demand but low supply (Low competition)
        if (label.toLowerCase().includes('content gap')) {
            competition = 'Low';
        }

        // Avoid duplicates
        if (!topics.find(t => t.topic === topic)) {
          topics.push({ topic, volume, competition });
        }
    }
  });

  // If Strategy 1 found topics, return them immediately
  if (topics.length > 0) {
      return topics;
  }

  // Strategy 2: Heuristic Fallback (for other export formats or simple lists)
  // Usually cards with "search volume" or similar text
  
  // Try to find elements that might contain topic names and volume
  // This is a heuristic approach since we don't have the exact HTML structure
  // We look for common patterns in data exports or web pages
  
  // Example pattern: A list of items where each item has a title and a volume indicator
  
  // Attempt to find rows or cards
  $('div, tr, li').each((_, element) => {
    const text = $(element).text();
    
    // Check for volume indicators
    let volume: 'High' | 'Medium' | 'Low' | undefined;
    if (text.includes('High search volume') || text.includes('High volume')) volume = 'High';
    else if (text.includes('Medium search volume') || text.includes('Medium volume')) volume = 'Medium';
    else if (text.includes('Low search volume') || text.includes('Low volume')) volume = 'Low';
    
    if (volume) {
      // If we found a volume, try to extract the topic name
      // Usually the topic name is the main text in the container
      // We'll clean up the text and remove the volume indicator
      let topic = $(element).find('h1, h2, h3, h4, strong, span.title').first().text().trim();
      
      if (!topic) {
        // Fallback: try to get the first significant text node
        topic = $(element).contents().filter((_, el) => el.type === 'text').text().trim();
      }

      // Cleanup topic
      topic = topic.replace(/High|Medium|Low|search volume|volume/gi, '').trim();
      
      if (topic && topic.length > 2 && topic.length < 100) {
        // Avoid duplicates
        if (!topics.find(t => t.topic === topic)) {
          topics.push({ topic, volume });
        }
      }
    }
  });

  // If no structured data found, try a more aggressive text analysis
  if (topics.length === 0) {
     // Fallback for simple lists
     $('li').each((_, element) => {
        const text = $(element).text().trim();
        if (text) {
           topics.push({ topic: text, volume: 'Medium' }); // Default to medium if unknown
        }
     });
  }

  // Filter out duplicates based on topic name
  const uniqueTopics = topics.filter((topic, index, self) =>
    index === self.findIndex((t) => t.topic === topic.topic)
  );

  return uniqueTopics.slice(0, 50); // Limit to 50 topics
}

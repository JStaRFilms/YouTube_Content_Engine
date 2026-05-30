'use server';

import { generateText } from 'ai';
import { models } from './provider';
import { COMPETITOR_ANALYSIS_PROMPT } from './prompts/competitor-analysis';

export interface ExtractedVideoData {
  title: string;
  views: number;
  publishDate: string;
  channel: string;
}

export async function extractCompetitorData(inputText: string): Promise<ExtractedVideoData[]> {
  try {
    const prompt = COMPETITOR_ANALYSIS_PROMPT.replace('{{inputText}}', inputText);

    console.log('[AI] Starting competitor data extraction...');
    console.log('[AI] Input text length:', inputText.length);

    const result = await generateText({
      model: models.default,
      prompt: prompt,
    });

    console.log('[AI] Raw response text:', result.text);
    console.log('[AI] Response text length:', result.text?.length || 0);

    // Handle empty response
    if (!result.text || result.text.trim() === '') {
      console.error('[AI] Empty response from model');
      throw new Error('Empty response from AI model');
    }

    // Clean the output to ensure it's valid JSON
    let cleanedText = result.text
      .replace(/```json/g, '')
      .replace(/```/g, '')
      .trim();

    // Try to find JSON array in the response
    const jsonMatch = cleanedText.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      cleanedText = jsonMatch[0];
    }

    console.log('[AI] Cleaned text:', cleanedText.substring(0, 200) + '...');

    const parsed = JSON.parse(cleanedText) as ExtractedVideoData[];
    console.log('[AI] Parsed', parsed.length, 'videos successfully');

    return parsed;
  } catch (error) {
    console.error('[AI] Failed to extract competitor data:', error);
    
    // Re-throw with more context
    if (error instanceof SyntaxError) {
      throw new Error('AI returned invalid JSON. Please try again or use manual mode.');
    }
    
    throw new Error('AI extraction failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
  }
}

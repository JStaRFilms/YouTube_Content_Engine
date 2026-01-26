'use client';

import { useMemo } from 'react';
import { Target, Check, Minus, AlertCircle } from 'lucide-react';
import { CompetitorVideo, StudioTopic, TrendTopic, CrossValidationResult } from '@/types/analysis';

interface CrossValidationViewProps {
  competitors: CompetitorVideo[];
  trends: TrendTopic[];
  studioTopics: StudioTopic[];
  onSelectTopic?: (topic: string) => void;
}

export function CrossValidationView({ competitors, trends, studioTopics, onSelectTopic }: CrossValidationViewProps) {
  
  const results = useMemo(() => {
    const allTopics = new Set<string>();
    
    // Normalize and collect topics
    const normalize = (s: string) => s.toLowerCase().trim();
    
    studioTopics.forEach(t => allTopics.add(normalize(t.topic)));
    trends.forEach(t => allTopics.add(normalize(t.query)));
    competitors.forEach(t => {
      // Extract main keywords from title (simplified)
      // Real implementation might need NLP or keyword extraction
      // For now, we use the whole title or rely on user-defined tags if available
      // Assuming title IS the topic for this simplified version
      allTopics.add(normalize(t.title));
    });

    const validated: CrossValidationResult[] = [];

    allTopics.forEach(normalizedTopic => {
      // Find original display name (preference: Studio > Trends > Competitor)
      let displayName = normalizedTopic;
      const studioMatch = studioTopics.find(t => normalize(t.topic) === normalizedTopic);
      const trendMatch = trends.find(t => normalize(t.query) === normalizedTopic);
      const compMatch = competitors.find(t => normalize(t.title).includes(normalizedTopic)); // Loose match for titles

      if (studioMatch) displayName = studioMatch.topic;
      else if (trendMatch) displayName = trendMatch.query;
      // Competitor titles are long, so we might not want to use them as the display name unless necessary
      
      const inStudio = !!studioMatch;
      const inTrends = !!trendMatch;
      const inCompetitors = competitors.some(c => normalize(c.title).includes(normalizedTopic));

      const matchCount = (inStudio ? 1 : 0) + (inTrends ? 1 : 0) + (inCompetitors ? 1 : 0);

      if (matchCount > 0) {
        validated.push({
          topic: displayName,
          sources: {
            studio: inStudio,
            competitors: inCompetitors,
            trends: inTrends
          },
          matchCount,
          score: matchCount * 10 // Simple scoring
        });
      }
    });

    return validated.sort((a, b) => b.matchCount - a.matchCount).slice(0, 5); // Top 5
  }, [competitors, trends, studioTopics]);

  const topResult = results[0];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
        <Target className="w-5 h-5 text-red-600" />
        3-Source Validation
      </h2>

      {results.length === 0 ? (
        <div className="text-center py-8 text-slate-500">
          <p>Add data sources to see cross-validation.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Top Result Detailed View (like mockup) */}
          {topResult && (
            <>
               <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 mb-6">
                  <h3 className="font-bold text-xl text-slate-900 mb-2">{topResult.topic}</h3>
                  <div className="flex gap-2 mb-4">
                     {topResult.matchCount === 3 && (
                        <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-1 rounded-full">Perfect Storm (3/3)</span>
                     )}
                     {topResult.matchCount === 2 && (
                        <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-2 py-1 rounded-full">Strong Signal (2/3)</span>
                     )}
                     {topResult.matchCount === 1 && (
                        <span className="bg-slate-200 text-slate-700 text-xs font-bold px-2 py-1 rounded-full">Weak Signal (1/3)</span>
                     )}
                  </div>
               </div>

              {/* Source 1: Trends */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 ${topResult.sources.trends ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-200 text-slate-400'}`}>
                  {topResult.sources.trends ? <Check className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Google Trends</h3>
                  <p className="text-sm text-slate-600">
                    {topResult.sources.trends 
                      ? <span>Topic found in trending queries. <span className="font-bold text-emerald-600">Breakout</span> potential.</span>
                      : "No direct match found in recent trends."}
                  </p>
                </div>
              </div>

              {/* Source 2: Competitors */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 ${topResult.sources.competitors ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-200 text-slate-400'}`}>
                  {topResult.sources.competitors ? <Check className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Competitor Outliers</h3>
                  <p className="text-sm text-slate-600">
                    {topResult.sources.competitors 
                      ? <span>Present in high-performing competitor videos.</span>
                      : "No competitors found covering this exactly."}
                  </p>
                </div>
              </div>

              {/* Source 3: Studio */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 ${topResult.sources.studio ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-200 text-slate-400'}`}>
                  {topResult.sources.studio ? <Check className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">YouTube Studio</h3>
                  <p className="text-sm text-slate-600">
                     {topResult.sources.studio
                      ? <span>Explicitly requested by your audience (Inspiration tab).</span>
                      : "Not yet in your audience's recent searches."}
                  </p>
                </div>
              </div>
            </>
          )}

          {/* AI Rec */}
          <div className={`mt-6 p-4 rounded-xl border ${topResult?.matchCount >= 2 ? 'bg-emerald-50 border-emerald-100' : 'bg-amber-50 border-amber-100'}`}>
            <h4 className={`font-bold mb-1 ${topResult?.matchCount >= 2 ? 'text-emerald-900' : 'text-amber-900'}`}>
              AI Recommendation
            </h4>
            <p className={`text-sm ${topResult?.matchCount >= 2 ? 'text-emerald-800' : 'text-amber-800'}`}>
              {topResult?.matchCount >= 3 
                ? "Green light. Perfect storm of demand, proof, and audience interest." 
                : topResult?.matchCount === 2
                ? "Strong candidate. Validate the missing signal before proceeding."
                : "Weak signal. Consider combining with another topic or finding a new angle."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

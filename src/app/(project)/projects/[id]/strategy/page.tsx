'use client';

import Link from 'next/link';
import { Target, Check, Minus, ArrowRight, Video, TrendingUp, BarChart2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { use, useState, useEffect } from 'react';
import { StudioUpload } from '@/components/features/analysis/StudioUpload';
import { CrossValidationView } from '@/components/features/analysis/CrossValidationView';
import { CompetitorInputForm } from '@/components/features/analysis/CompetitorInputForm';
import { CompetitorTable } from '@/components/features/analysis/CompetitorTable';
import { CompetitorVideo, StudioTopic, TrendTopic } from '@/types/analysis';
import { getStrategy, saveStrategy } from '@/lib/actions/strategy';
import { Loader2, Save } from 'lucide-react';

type Tab = 'overview' | 'competitors' | 'trends' | 'studio';

export default function StrategyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [lastSaved, setLastSaved] = useState<string | null>(null);

  // State for the 3 sources
  const [studioTopics, setStudioTopics] = useState<StudioTopic[]>([]);
  const [competitors, setCompetitors] = useState<CompetitorVideo[]>([]);
  const [trends, setTrends] = useState<TrendTopic[]>([
     { query: 'React Compiler', volume: 100000, status: 'Breakout' },
     { query: 'Next.js 15', volume: 50000, status: 'Rising' }
  ]);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      const data = await getStrategy(id);
      if (data) {
        setCompetitors(data.competitors || []);
        setStudioTopics(data.studioTopics || []);
        setTrends(data.trends || []);
        setLastSaved(data.lastUpdated);
      }
      setIsLoading(false);
    };
    loadData();
  }, [id]);

  const handleSave = async () => {
    setIsSaving(true);
    const result = await saveStrategy(id, {
        competitors,
        studioTopics,
        trends
    });
    
    if (result.success) {
        setLastSaved(new Date().toISOString());
        // Optional: show toast
    } else {
        alert('Failed to save progress. Please try again.');
    }
    setIsSaving(false);
  };

  const handleStudioTopics = (newTopics: StudioTopic[]) => {
    setStudioTopics(prev => {
        // Combine old and new
        const combined = [...prev, ...newTopics];
        
        // Deduplicate by exact topic name match
        const unique = combined.filter((topic, index, self) =>
            index === self.findIndex((t) => t.topic === topic.topic)
        );
        return unique;
    });
  };

  const handleCompetitorAdd = (video: CompetitorVideo) => {
    setCompetitors(prev => [...prev, video]);
  };

  const handleBulkCompetitorAdd = (videos: CompetitorVideo[]) => {
    setCompetitors(prev => [...prev, ...videos]);
  };

  const handleCompetitorRemove = (id: string) => {
    setCompetitors(prev => prev.filter(c => c.id !== id));
  };

  const clearTopics = () => {
    if (confirm('Are you sure you want to clear all parsed topics?')) {
        setStudioTopics([]);
    }
  };

  return (
    <>
      {/* Header */}
      <header className="h-16 bg-white border-b flex items-center justify-between px-8 sticky top-0 z-10">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Strategy & Validation</h1>
          <p className="text-xs text-slate-500">Project #{id}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-slate-500">Validation Score:</span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
            {isLoading ? 'Loading...' : (studioTopics.length > 0 ? 'Data Loaded' : 'Waiting for Data')}
          </span>
          <Button 
            variant="outline" 
            onClick={handleSave}
            disabled={isSaving || isLoading}
            className="ml-4 bg-slate-900 hover:bg-slate-800 text-white border-none shadow-sm hover:scale-105 transition-all min-w-[140px]"
          >
            {isSaving ? (
                <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...
                </>
            ) : (
                <>
                    <Save className="w-4 h-4 mr-2" /> Save Progress
                </>
            )}
          </Button>
        </div>
      </header>

      <div className="p-8 max-w-7xl mx-auto space-y-8 w-full">
        {/* Tabs */}
        <div className="flex border-b border-slate-200">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`px-6 py-3 font-bold border-b-2 transition-colors ${activeTab === 'overview' ? 'text-red-600 border-red-600' : 'text-slate-500 border-transparent hover:text-slate-700'}`}
          >
            Overview
          </button>
          <button 
             onClick={() => setActiveTab('competitors')}
             className={`px-6 py-3 font-medium border-b-2 transition-colors ${activeTab === 'competitors' ? 'text-red-600 border-red-600' : 'text-slate-500 border-transparent hover:text-slate-700'}`}
          >
            Competitors
          </button>
          <button 
             onClick={() => setActiveTab('trends')}
             className={`px-6 py-3 font-medium border-b-2 transition-colors ${activeTab === 'trends' ? 'text-red-600 border-red-600' : 'text-slate-500 border-transparent hover:text-slate-700'}`}
          >
            Google Trends
          </button>
          <button 
             onClick={() => setActiveTab('studio')}
             className={`px-6 py-3 font-medium border-b-2 transition-colors ${activeTab === 'studio' ? 'text-red-600 border-red-600' : 'text-slate-500 border-transparent hover:text-slate-700'}`}
          >
            YT Studio
          </button>
        </div>

        {/* Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Main Content Area (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            
            {activeTab === 'overview' && (
              <CrossValidationView 
                competitors={competitors} 
                trends={trends} 
                studioTopics={studioTopics} 
              />
            )}

            {activeTab === 'studio' && (
              <div className="space-y-6">
                <StudioUpload onTopicsParsed={handleStudioTopics} />
                
                {studioTopics.length > 0 && (
                   <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-slate-900">Parsed Topics ({studioTopics.length})</h3>
                        <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={clearTopics}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Clear All
                        </Button>
                      </div>
                      <div className="max-h-96 overflow-y-auto space-y-2">
                         {studioTopics.map((topic, i) => (
                            <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                               <div className="flex items-center gap-2">
                                 <span className="font-medium text-slate-900">{topic.topic}</span>
                                 {topic.competition === 'Low' && (
                                    <span className="bg-purple-100 text-purple-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
                                      Gap
                                    </span>
                                 )}
                               </div>
                               <span className={`text-xs px-2 py-1 rounded-full ${
                                  topic.volume === 'High' ? 'bg-emerald-100 text-emerald-800' : 
                                  topic.volume === 'Medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-slate-200 text-slate-600'
                               }`}>
                                  {topic.volume} Vol
                               </span>
                            </div>
                         ))}
                      </div>
                   </div>
                )}
              </div>
            )}

            {activeTab === 'competitors' && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                 <h3 className="font-bold text-slate-900 mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Video className="w-5 h-5 text-red-600" />
                        Competitor Analysis
                    </div>
                    <span className="text-sm font-normal text-slate-500">{competitors.length} videos</span>
                 </h3>
                 <CompetitorTable videos={[...competitors].sort((a, b) => (b.vph || 0) - (a.vph || 0))} onRemove={handleCompetitorRemove} />
              </div>
            )}

            {activeTab === 'trends' && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                 <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-red-600" />
                    Google Trends
                 </h3>
                 <p className="text-slate-500 mb-4">Trends data integration.</p>
                  <div className="space-y-2">
                     {trends.map((trend, i) => (
                        <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                           <span className="font-medium text-slate-900">{trend.query}</span>
                           <span className="bg-emerald-100 text-emerald-800 text-xs px-2 py-1 rounded-full">{trend.status}</span>
                        </div>
                     ))}
                  </div>
              </div>
            )}
          </div>

          {/* Sidebar Input Area (1 col) */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h3 className="font-bold text-slate-900 mb-4">Quick Add Data</h3>
              <CompetitorInputForm onAdd={handleCompetitorAdd} onBulkAdd={handleBulkCompetitorAdd} />
            </div>

            <div className="bg-primary-50 rounded-2xl p-6 border border-primary-100">
               <h4 className="font-bold text-primary-900 mb-2">Strategy Tips</h4>
               <ul className="text-sm text-primary-800 space-y-2 list-disc pl-4">
                  <li>Aim for "High" volume topics in Studio.</li>
                  <li>Cross-reference with Google Trends "Breakout" queries.</li>
                  <li>Find gaps where competitors have high views but poor quality.</li>
               </ul>
            </div>
          </div>
        </div>

        {/* Bottom Action */}
        <div className="flex justify-end pt-8 border-t border-slate-200">
          <Link
            href={`/projects/${id}/packaging`}
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-xl shadow-lg shadow-red-200 transition-all hover:scale-105 flex items-center gap-2"
          >
            Next: Packaging Phase <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </>
  );
}

'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CompetitorInputSchema, CompetitorInputValues, CompetitorVideo } from '@/types/analysis';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Plus, Upload } from 'lucide-react';
import { useState } from 'react';

import { extractCompetitorData } from '@/lib/ai/competitor-analysis';

interface Props {
  onAdd: (video: CompetitorVideo) => void;
  onBulkAdd?: (videos: CompetitorVideo[]) => void;
}

export function CompetitorInputForm({ onAdd, onBulkAdd }: Props) {
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'single' | 'bulk'>('bulk');
  const [useAI, setUseAI] = useState(true); // New toggle for AI parsing
  
  const form = useForm<CompetitorInputValues>({
    resolver: zodResolver(CompetitorInputSchema),
    defaultValues: { url: '', bulkData: '' },
  });

  // Keep existing parse functions as fallbacks or for manual mode
  const parseViews = (raw: string): number => {
    // ... (keep existing implementation)
    const clean = raw.toLowerCase().replace(/views?|,/g, '').trim();
    if (clean.endsWith('k')) return parseFloat(clean) * 1000;
    if (clean.endsWith('m')) return parseFloat(clean) * 1000000;
    if (clean.endsWith('b')) return parseFloat(clean) * 1000000000;
    return parseFloat(clean) || 0;
  };

  const parseTimeAgo = (raw: string): { hours: number; days: number } => {
    // ... (keep existing implementation)
     const clean = raw.toLowerCase().replace(/ago/, '').trim();
    // Handle "Streamed 2 days ago" etc
    const parts = clean.split(' ');
    const unitIndex = parts.findIndex(p => 
      p.startsWith('minute') || p.startsWith('hour') || p.startsWith('day') || 
      p.startsWith('week') || p.startsWith('month') || p.startsWith('year')
    );
    
    if (unitIndex === -1 || unitIndex === 0) return { hours: 24, days: 1 }; // Fallback

    const val = parseFloat(parts[unitIndex - 1]);
    const unit = parts[unitIndex];

    if (unit.startsWith('minute')) return { hours: val / 60, days: val / (60 * 24) };
    if (unit.startsWith('hour')) return { hours: val, days: val / 24 };
    if (unit.startsWith('day')) return { hours: val * 24, days: val };
    if (unit.startsWith('week')) return { hours: val * 24 * 7, days: val * 7 };
    if (unit.startsWith('month')) return { hours: val * 24 * 30, days: val * 30 };
    if (unit.startsWith('year')) return { hours: val * 24 * 365, days: val * 365 };
    
    return { hours: 24, days: 1 };
  };

  const processBulkDataLegacy = (data: string): CompetitorVideo[] => {
     // ... (keep existing implementation renamed to Legacy)
    return data.split('\n').reduce<CompetitorVideo[]>((acc, line) => {
      const trimmed = line.trim();
      if (!trimmed) return acc;

      // Try pipe separator first, then tab
      const delimiter = trimmed.includes('|') ? '|' : '\t';
      const parts = trimmed.split(delimiter).map(p => p.trim());
      
      if (parts.length < 3) return acc;

      const title = parts[0];
      const viewsStr = parts[1];
      const dateStr = parts[2];

      const views = parseViews(viewsStr);
      const { hours, days } = parseTimeAgo(dateStr);
      const vph = hours > 0 ? views / hours : 0;

      acc.push({
        id: Math.random().toString(36).substring(7),
        title,
        channel: 'Unknown', 
        views,
        daysAgo: Math.round(days),
        vph,
        isHot: vph > 100
      });
      return acc;
    }, []);
  };

  const onSubmit = async (data: CompetitorInputValues) => {
    setLoading(true);
    try {
      if (mode === 'bulk' && data.bulkData) {
        let videos: CompetitorVideo[] = [];

        if (useAI) {
            // AI Parsing Path
            const extracted = await extractCompetitorData(data.bulkData);
            
            videos = extracted.map(item => {
                const { hours, days } = parseTimeAgo(item.publishDate);
                const vph = hours > 0 ? item.views / hours : 0;
                
                return {
                    id: Math.random().toString(36).substring(7),
                    title: item.title,
                    channel: item.channel,
                    views: item.views,
                    daysAgo: Math.round(days),
                    vph,
                    isHot: vph > 100
                };
            });
        } else {
            // Legacy Parsing Path
            videos = processBulkDataLegacy(data.bulkData);
        }

        if (onBulkAdd) {
          onBulkAdd(videos);
        } else {
          videos.forEach(v => onAdd(v));
        }
        form.reset();
      } else if (mode === 'single' && data.url) {
        // ... (keep existing single URL logic)
        await new Promise(resolve => setTimeout(resolve, 500));
        const mockVideo: CompetitorVideo = {
          id: Math.random().toString(36).substring(7),
          title: 'Analyzed Video',
          channel: 'Channel Name',
          views: 10000,
          daysAgo: 1,
          url: data.url,
          vph: 10000 / 24,
          isHot: (10000 / 24) > 100
        };
        onAdd(mockVideo);
        form.reset();
      }
    } catch (error) {
      console.error(error);
      // Fallback to legacy if AI fails?
      if (useAI && mode === 'bulk' && data.bulkData) {
         console.log("AI failed, falling back to legacy parser");
         const videos = processBulkDataLegacy(data.bulkData);
         if (onBulkAdd) onBulkAdd(videos);
         form.reset();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-slate-200">
        <div className="flex gap-2">
            <button
            type="button"
            onClick={() => setMode('bulk')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                mode === 'bulk' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
            >
            Bulk Paste
            </button>
            <button
            type="button"
            onClick={() => setMode('single')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                mode === 'single' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
            >
            Single URL
            </button>
        </div>
        
        {mode === 'bulk' && (
            <div className="flex items-center gap-2 pr-2">
                <label htmlFor="ai-toggle" className="text-xs font-medium text-slate-600 cursor-pointer">AI Parser</label>
                <input 
                    id="ai-toggle"
                    type="checkbox" 
                    checked={useAI} 
                    onChange={(e) => setUseAI(e.target.checked)}
                    className="toggle toggle-xs toggle-primary"
                />
            </div>
        )}
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {mode === 'single' ? (
            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder="Paste YouTube Video URL..." {...field} value={field.value || ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ) : (
            <FormField
              control={form.control}
              name="bulkData"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea 
                      placeholder={useAI ? "Paste ANYTHING: Markdown tables, messy lists, or copied text from YouTube..." : "Paste lines: Title | Views | Date"} 
                      className="min-h-[150px] font-mono text-xs"
                      {...field} 
                      value={field.value || ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
          
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Processing...' : (mode === 'bulk' ? <><Upload className="w-4 h-4 mr-2" /> {useAI ? 'Smart Import' : 'Import Data'}</> : <><Plus className="w-4 h-4 mr-2" /> Add Video</>)}
          </Button>
        </form>
      </Form>
    </div>
  );
}

'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CompetitorInputSchema, CompetitorInputValues, CompetitorVideo } from '@/types/analysis';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Plus } from 'lucide-react';
import { useState } from 'react';

interface Props {
  onAdd: (video: CompetitorVideo) => void;
}

export function CompetitorInputForm({ onAdd }: Props) {
  const [loading, setLoading] = useState(false);
  
  const form = useForm<CompetitorInputValues>({
    resolver: zodResolver(CompetitorInputSchema),
    defaultValues: { url: '' },
  });

  const onSubmit = async (data: CompetitorInputValues) => {
    setLoading(true);
    // Simulate API call to fetch video details
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data
      const mockVideo: CompetitorVideo = {
        id: Math.random().toString(36).substring(7),
        title: 'Mock Video Title',
        channel: 'Mock Channel',
        views: 15000,
        daysAgo: 2,
        url: data.url,
        vph: 312,
      };
      
      onAdd(mockVideo);
      form.reset();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex gap-4">
        <FormField
          control={form.control}
          name="url"
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormControl>
                <Input placeholder="Paste YouTube Video URL..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={loading}>
          {loading ? 'Adding...' : <><Plus className="w-4 h-4 mr-2" /> Add Video</>}
        </Button>
      </form>
    </Form>
  );
}

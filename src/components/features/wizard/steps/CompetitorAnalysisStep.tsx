'use client';

import { useWizard } from '../WizardProvider';
import { CompetitorInputForm } from '../../analysis/CompetitorInputForm';
import { CompetitorTable } from '../../analysis/CompetitorTable';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CompetitorVideo } from '@/types/analysis';
import { useState } from 'react';

export function CompetitorAnalysisStep() {
  const { state, updateData, nextStep, prevStep } = useWizard();
  const [videos, setVideos] = useState<CompetitorVideo[]>(state.data.competitors || []);

  const handleAdd = (video: CompetitorVideo) => {
    const newVideos = [...videos, video];
    setVideos(newVideos);
    updateData({ competitors: newVideos });
  };

  const handleRemove = (id: string) => {
    const newVideos = videos.filter(v => v.id !== id);
    setVideos(newVideos);
    updateData({ competitors: newVideos });
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Competitor Analysis</CardTitle>
        <CardDescription>
          Identify outliers by tracking recent high-performing videos in your niche.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <CompetitorInputForm onAdd={handleAdd} />
        
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground">Tracked Videos ({videos.length})</h3>
          <CompetitorTable videos={videos} onRemove={handleRemove} />
        </div>

        <div className="flex justify-between pt-4">
          <Button variant="outline" onClick={prevStep}>Back</Button>
          <Button onClick={nextStep}>
            {videos.length === 0 ? 'Skip / Continue' : 'Continue'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

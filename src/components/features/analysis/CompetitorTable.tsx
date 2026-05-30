'use client';

import { CompetitorVideo } from '@/types/analysis';
import { Button } from '@/components/ui/button';
import { Trash2, ExternalLink } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface Props {
  videos: CompetitorVideo[];
  onRemove: (id: string) => void;
}

export function CompetitorTable({ videos, onRemove }: Props) {
  if (videos.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground bg-slate-50 rounded-lg border border-dashed">
        No competitors added yet.
      </div>
    );
  }

  return (
    <div className="border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Video Title</TableHead>
            <TableHead>Views</TableHead>
            <TableHead>VPH</TableHead>
            <TableHead className="w-[100px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {videos.map((video) => (
            <TableRow key={video.id}>
              <TableCell>
                <div className="flex flex-col">
                  {video.url ? (
                    <a href={video.url} target="_blank" rel="noopener noreferrer" className="font-medium hover:underline flex items-center gap-1">
                      {video.title} <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="font-medium">{video.title}</span>
                  )}
                  <span className="text-xs text-muted-foreground">{video.channel} • {video.daysAgo} days ago</span>
                </div>
              </TableCell>
              <TableCell>{video.views.toLocaleString()}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span className={`font-mono font-bold ${video.vph && video.vph > 100 ? 'text-red-600' : 'text-green-600'}`}>
                    {video.vph ? video.vph.toFixed(0) : '-'}
                  </span>
                  {video.vph && video.vph > 100 && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700">HOT</span>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <Button variant="ghost" size="icon" onClick={() => onRemove(video.id)}>
                  <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

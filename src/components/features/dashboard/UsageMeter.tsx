"use client";

import { Zap } from "lucide-react";

interface UsageMeterProps {
  used: number;
  limit: number;
  label: string;
}

export function UsageMeter({ used, limit, label }: UsageMeterProps) {
  const percentage = limit === Infinity ? 0 : (used / limit) * 100;
  
  return (
    <div className="bg-card rounded-xl p-4 border border-border flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-accent" />
          <span className="text-sm font-medium">Monthly Usage</span>
        </div>
        <span className="text-xs text-muted-foreground">{label} projects</span>
      </div>
      {limit !== Infinity && (
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div 
            className="h-full bg-accent transition-all duration-500" 
            style={{ width: `${Math.min(percentage, 100)}%` }} 
          />
        </div>
      )}
      {limit === Infinity && (
        <div className="text-xs text-muted-foreground">Unlimited plan active</div>
      )}
    </div>
  );
}

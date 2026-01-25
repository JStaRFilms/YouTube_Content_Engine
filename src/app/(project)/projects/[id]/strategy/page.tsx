import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TrendingUp, Users, Youtube } from "lucide-react";

function MockBadge({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={`px-2 py-1 rounded text-xs ${className}`}>{children}</span>;
}

export default async function StrategyPage({ params }: { params: Promise<{ id: string }> }) {
  // Await params if needed, though we don't use ID in the mocked content yet.
  await params; 

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold font-heading">Strategy Engine</h1>
          <p className="text-muted-foreground">Topic: "How to Use AI for Design"</p>
        </div>
        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25">
          Start Research
        </Button>
      </header>

      {/* 3-Source Validation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* YouTube Source */}
        <Card className="p-6 rounded-xl relative overflow-hidden bg-card/50 backdrop-blur-sm border-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold flex items-center gap-2">
              <Youtube className="w-5 h-5 text-red-500" />
              YouTube Data
            </h3>
            <MockBadge className="bg-muted text-muted-foreground">Live</MockBadge>
          </div>
          <div className="space-y-4">
            <div className="bg-background/50 p-3 rounded-lg border border-border">
              <div className="text-xs text-muted-foreground mb-1">Avg. Views (Top 10)</div>
              <div className="text-xl font-bold">245.5K</div>
            </div>
            <div className="bg-background/50 p-3 rounded-lg border border-border">
              <div className="text-xs text-muted-foreground mb-1">Outlier Score</div>
              <div className="text-xl font-bold text-green-500">High (8.2/10)</div>
            </div>
          </div>
        </Card>

        {/* Google Trends */}
        <Card className="p-6 rounded-xl bg-card/50 backdrop-blur-sm border-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-500" />
              Google Trends
            </h3>
            <MockBadge className="bg-muted text-muted-foreground">Last 90d</MockBadge>
          </div>
          {/* Chart Placeholder */}
          <div className="h-24 bg-muted/20 rounded-lg flex items-end p-2 gap-1 mb-2">
            {[30, 50, 65, 100, 75, 50].map((h, i) => (
              <div
                key={i}
                className="w-1/6 bg-primary/60 rounded-t"
                style={{ height: `${h}%`, opacity: 0.4 + i * 0.1 }}
              ></div>
            ))}
          </div>
          <div className="text-center text-sm font-medium text-green-500">Rising Breakout (+150%)</div>
        </Card>

        {/* Competitor Check */}
        <Card className="p-6 rounded-xl bg-card/50 backdrop-blur-sm border-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold flex items-center gap-2">
              <Users className="w-5 h-5 text-orange-500" />
              Competitors
            </h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <div className="w-6 h-6 rounded-full bg-muted"></div>
              <span className="text-muted-foreground">DesignCourse (124K)</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <div className="w-6 h-6 rounded-full bg-muted"></div>
              <span className="text-muted-foreground">Flux Academy (89K)</span>
            </div>
            <div className="mt-4 p-3 bg-orange-500/10 border border-orange-500/20 rounded-lg text-xs text-orange-500">
              Gap Identified: No recent tutorials on "V2 Design Systems"
            </div>
          </div>
        </Card>
      </div>

      {/* Angle Selection */}
      <div>
        <h3 className="text-xl font-bold mb-4 font-heading">Recommended Angles</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-4 border border-primary/50 bg-primary/5 rounded-xl cursor-pointer hover:bg-primary/10 transition">
            <div className="flex justify-between mb-2">
              <span className="font-bold text-primary">The "Case Study" Angle</span>
              <div className="w-5 h-5 rounded-full border border-primary flex items-center justify-center">
                <div className="w-3 h-3 bg-primary rounded-full"></div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">"How I built a design system in 10 minutes using AI"</p>
          </div>
          <div className="p-4 border border-border bg-card rounded-xl cursor-pointer hover:bg-muted transition">
            <div className="flex justify-between mb-2">
              <span className="font-bold text-foreground">The "Mistake" Angle</span>
              <div className="w-5 h-5 rounded-full border border-muted-foreground/30"></div>
            </div>
            <p className="text-sm text-muted-foreground">"Why your AI designs look generic (and how to fix it)"</p>
          </div>
        </div>
      </div>
    </div>
  );
}

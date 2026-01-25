import Link from "next/link";
import { Zap, BarChart3, PenTool, Share2 } from "lucide-react";

export default function Home() {
  return (
    <div className="antialiased min-h-screen bg-background text-foreground font-sans">
      {/* Navbar */}
      <nav className="fixed w-full z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
                <span className="font-heading font-bold text-xl text-primary-foreground">Y</span>
              </div>
              <span className="text-xl font-bold font-heading">Content Engine</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">Features</a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">Pricing</a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">Docs</a>
              <Link href="/dashboard" className="bg-gradient-to-br from-primary to-primary-dark text-white px-5 py-2 rounded-lg font-medium hover:shadow-lg hover:shadow-primary/25 transition-all">
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative pt-32 pb-20 overflow-hidden">
        {/* Background Glows */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl -z-10 animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-3xl -z-10 animate-pulse" style={{ animationDelay: '1s' }}></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-muted border border-border mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            <span className="text-sm font-medium text-muted-foreground">VibeCode Protocol Active</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 animate-in fade-in slide-in-from-bottom-6 duration-700 leading-tight">
            Automate Your <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">YouTube Empire</span>
          </h1>

          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100">
            From 3-source validation to perfectly engineered scripts.
            Stop guessing. Start dominating.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto px-8 py-4 rounded-xl text-lg font-bold flex items-center justify-center gap-2 bg-gradient-to-br from-primary to-primary-dark text-white hover:shadow-lg hover:shadow-primary/30 transition-all"
            >
              <Zap className="w-5 h-5" />
              Start Creating
            </Link>
            <button className="w-full sm:w-auto px-8 py-4 rounded-xl text-lg font-medium text-foreground border border-border hover:bg-muted transition-colors">
              View Workflow
            </button>
          </div>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="bg-card/80 backdrop-blur-md p-8 rounded-2xl border border-border hover:border-primary/30 transition-colors group">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Strategy Engine</h3>
            <p className="text-muted-foreground leading-relaxed">
              Validate topics using data from YouTube, Google Trends, and Competitors. Never make a flop again.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-card/80 backdrop-blur-md p-8 rounded-2xl border border-border hover:border-secondary/30 transition-colors group">
            <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary mb-6 group-hover:scale-110 transition-transform">
              <PenTool className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Script Forge</h3>
            <p className="text-muted-foreground leading-relaxed">
              Generate retention-engineered scripts with hook/loop architecture and visual cues.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-card/80 backdrop-blur-md p-8 rounded-2xl border border-border hover:border-accent/30 transition-colors group">
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent mb-6 group-hover:scale-110 transition-transform">
              <Share2 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Distribution</h3>
            <p className="text-muted-foreground leading-relaxed">
              Auto-generate 6 Shorts, LinkedIn posts, and a 2-week content calendar instantly.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

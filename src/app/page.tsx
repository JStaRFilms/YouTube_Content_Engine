import Link from 'next/link';
import { Play, ArrowRight, PlayCircle, LayoutDashboard, BrainCircuit, Package, FileText } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="bg-white text-slate-900 min-h-screen font-sans">
      {/* Navbar */}
      <nav className="border-b sticky top-0 bg-white/80 backdrop-blur-md z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl">
            <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center text-white">
              <Play className="w-4 h-4 fill-current" />
            </div>
            <span>Content<span className="text-red-600">Engine</span></span>
          </div>
          <div className="hidden md:flex gap-8 text-sm font-medium text-slate-600">
            <Link href="#features" className="hover:text-red-600 transition-colors">Features</Link>
            <Link href="#pricing" className="hover:text-red-600 transition-colors">Pricing</Link>
            <Link href="#about" className="hover:text-red-600 transition-colors">About</Link>
          </div>
          <div className="flex gap-4">
            <Link href="/login" className="text-slate-600 font-medium hover:text-red-600 px-3 py-2 flex items-center">Log in</Link>
            <Link href="/dashboard" className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg shadow-sm transition-transform hover:scale-105">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 text-center px-4">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-700 text-sm font-medium border border-red-100">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            v1.0 Now Available
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 leading-tight">
            Automate Your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-orange-500">YouTube Empire</span>
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            From ideation to distribution in minutes. The only AI-powered pipeline designed for serious creators and agencies.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link href="/dashboard" className="bg-red-600 hover:bg-red-700 text-white text-lg font-bold py-4 px-8 rounded-xl shadow-lg transition-all hover:scale-105 flex items-center justify-center gap-2">
              Start Creating <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="#" className="bg-white border border-slate-200 hover:border-slate-400 text-slate-700 text-lg font-bold py-4 px-8 rounded-xl shadow-sm transition-all hover:scale-105 flex items-center justify-center gap-2">
              <PlayCircle className="w-5 h-5" /> Watch Demo
            </Link>
          </div>
        </div>
      </section>

      {/* UI Preview / Social Proof */}
      <section className="max-w-6xl mx-auto px-4 pb-20">
        <div className="bg-slate-900 rounded-2xl p-2 shadow-2xl ring-1 ring-slate-900/10">
          <div className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700 aspect-video flex items-center justify-center relative">
            {/* Placeholder for Dashboard Screenshot */}
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-slate-700 rounded-full mx-auto flex items-center justify-center animate-bounce">
                <LayoutDashboard className="w-10 h-10 text-slate-400" />
              </div>
              <p className="text-slate-400 font-medium">Dashboard Interface Preview</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Everything You Need to Scale</h2>
            <p className="text-lg text-slate-600">Stop wasting 15 hours planning one video. Let AI handle the strategy, packaging, and scripting.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:border-red-100 hover:shadow-md transition-all group">
              <div className="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center text-red-600 mb-6 group-hover:scale-110 transition-transform">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Strategy & Validation</h3>
              <p className="text-slate-600">Validate topics against 3 data sources (YouTube, Trends, Competitors) before you hit record.</p>
            </div>
            
            {/* Feature 2 */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:border-red-100 hover:shadow-md transition-all group">
              <div className="w-12 h-12 bg-orange-50 rounded-lg flex items-center justify-center text-orange-600 mb-6 group-hover:scale-110 transition-transform">
                <Package className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Killer Packaging</h3>
              <p className="text-slate-600">Generate 10 viral-ready titles and thumbnail concepts that work together perfectly.</p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:border-red-100 hover:shadow-md transition-all group">
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 mb-6 group-hover:scale-110 transition-transform">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Scripting Architecture</h3>
              <p className="text-slate-600">Full scripts with open loops, retention hooks, and visual cues for your editor.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t py-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-500">
          <p>&copy; 2026 YouTube Content Engine. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

import Link from 'next/link';
import { Target, Check, Minus, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { use } from 'react';

export default function StrategyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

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
            Strong Signal
          </span>
          <Button variant="outline" className="ml-4 bg-slate-900 hover:bg-slate-800 text-white border-none shadow-sm hover:scale-105 transition-all">
            Save Progress
          </Button>
        </div>
      </header>

      <div className="p-8 max-w-7xl mx-auto space-y-8 w-full">
        {/* Tabs */}
        <div className="flex border-b border-slate-200">
          <button className="px-6 py-3 text-red-600 font-bold border-b-2 border-red-600">
            Overview
          </button>
          <button className="px-6 py-3 text-slate-500 font-medium hover:text-slate-700 transition-colors">
            Competitors
          </button>
          <button className="px-6 py-3 text-slate-500 font-medium hover:text-slate-700 transition-colors">
            Google Trends
          </button>
          <button className="px-6 py-3 text-slate-500 font-medium hover:text-slate-700 transition-colors">
            YT Studio
          </button>
        </div>

        {/* Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Validation Card */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-red-600" />
                3-Source Validation
              </h2>

              <div className="space-y-4">
                {/* Source 1 */}
                <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0 mt-1">
                    <Check className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">Google Trends</h3>
                    <p className="text-sm text-slate-600">
                      "React Compiler" is at{' '}
                      <span className="font-bold text-emerald-600">Breakout</span>{' '}
                      status (+5000%).
                    </p>
                  </div>
                </div>

                {/* Source 2 */}
                <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0 mt-1">
                    <Check className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">Competitor Outliers</h3>
                    <p className="text-sm text-slate-600">
                      Competitor X's video has{' '}
                      <span className="font-bold text-emerald-600">3.5x VPH</span>{' '}
                      (Views Per Hour) compared to their average.
                    </p>
                  </div>
                </div>

                {/* Source 3 */}
                <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shrink-0 mt-1">
                    <Minus className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">YouTube Studio</h3>
                    <p className="text-sm text-slate-600">
                      Topic not explicitly found in your audience history, but
                      adjacent to "React Hooks".
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-red-50 rounded-xl border border-red-100">
                <h4 className="font-bold text-red-900 mb-1">
                  AI Recommendation
                </h4>
                <p className="text-sm text-red-800">
                  Green light. The "React Compiler" angle is currently unsatisfied
                  in the market. Proceed to packaging.
                </p>
              </div>
            </div>
          </div>

          {/* Input Data Side */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h3 className="font-bold text-slate-900 mb-4">Competitor Data</h3>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Paste Video URL or Title"
                  className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
                <input
                  type="text"
                  placeholder="Views (e.g., 10k)"
                  className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
                <button className="w-full bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium py-2 rounded-lg text-sm transition-colors">
                  + Add Data Point
                </button>
              </div>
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

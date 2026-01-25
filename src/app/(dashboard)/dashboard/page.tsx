import Link from 'next/link';
import { Plus, Video, Clock, TrendingUp } from 'lucide-react';

export default function DashboardPage() {
  return (
    <>
      {/* Topbar */}
      <header className="h-16 bg-white border-b flex items-center justify-between px-8 sticky top-0 z-10">
        <h1 className="text-xl font-bold text-slate-800">Dashboard</h1>
        <div className="flex items-center gap-4">
          <Link
            href="/new"
            className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg shadow-sm transition-transform hover:scale-105 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> New Project
          </Link>
        </div>
      </header>

      <div className="p-8 space-y-8 max-w-7xl mx-auto w-full">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <Video className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Total
              </span>
            </div>
            <p className="text-3xl font-black text-slate-900">12</p>
            <p className="text-sm text-slate-500">Videos Created</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                <Clock className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Active
              </span>
            </div>
            <p className="text-3xl font-black text-slate-900">3</p>
            <p className="text-sm text-slate-500">In Progress</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                <TrendingUp className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Growth
              </span>
            </div>
            <p className="text-3xl font-black text-slate-900">+24%</p>
            <p className="text-sm text-slate-500">Efficiency Rate</p>
          </div>
        </div>

        {/* Recent Projects */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">Recent Projects</h2>
            <Link href="/projects" className="text-sm text-red-600 font-medium hover:underline">
              View All
            </Link>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Project Name
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Phase
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Last Updated
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {/* Item 1 */}
                <tr className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900">
                      AI Coding Assistant Workflow
                    </div>
                    <div className="text-xs text-slate-500">
                      Niche: Tech/Coding
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                      Packaging
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    2 hours ago
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      href="/projects/1"
                      className="text-slate-400 hover:text-red-600 font-medium text-sm"
                    >
                      Continue &rarr;
                    </Link>
                  </td>
                </tr>
                {/* Item 2 */}
                <tr className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900">
                      Top 10 Productivity Hacks 2026
                    </div>
                    <div className="text-xs text-slate-500">
                      Niche: Productivity
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      Scripting
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    Yesterday
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      href="/projects/2"
                      className="text-slate-400 hover:text-red-600 font-medium text-sm"
                    >
                      Continue &rarr;
                    </Link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

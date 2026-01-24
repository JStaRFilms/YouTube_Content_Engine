import { Folder, Video, CreditCard, ArrowUpRight, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  return (
    <div>
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Stat 1 */}
            <div className="bg-surface rounded-xl p-6 border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <span className="text-text-muted text-sm font-medium">Active Projects</span>
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                        <Folder className="w-4 h-4" />
                    </div>
                </div>
                <div className="text-3xl font-bold font-heading mb-1">12</div>
                <div className="text-xs text-success flex items-center gap-1">
                    <ArrowUpRight className="w-3 h-3" />
                    +2 this week
                </div>
            </div>

            {/* Stat 2 */}
            <div className="bg-surface rounded-xl p-6 border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <span className="text-text-muted text-sm font-medium">Videos Published</span>
                    <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center text-secondary">
                        <Video className="w-4 h-4" />
                    </div>
                </div>
                <div className="text-3xl font-bold font-heading mb-1">48</div>
                <div className="text-xs text-text-muted">Lifetime total</div>
            </div>

            {/* Stat 3 */}
            <div className="bg-surface rounded-xl p-6 border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <span className="text-text-muted text-sm font-medium">Credits Remaining</span>
                    <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
                        <CreditCard className="w-4 h-4" />
                    </div>
                </div>
                <div className="text-3xl font-bold font-heading mb-1">2,400</div>
                <div className="w-full h-1.5 bg-surface-highlight rounded-full mt-2">
                    <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-accent to-primary"></div>
                </div>
            </div>
        </div>

        {/* Recent Projects */}
        <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold font-heading">Recent Projects</h3>
                <Link href="/projects" className="text-sm text-primary hover:text-primary-dark transition-colors">View All</Link>
            </div>

            <div className="space-y-4">
                {/* Project Item */}
                <div className="bg-surface hover:bg-surface-highlight/50 border border-gray-200 p-4 rounded-xl flex items-center justify-between transition-colors cursor-pointer group shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500 font-bold font-heading text-lg">
                            YT
                        </div>
                        <div>
                            <h4 className="font-bold text-text-main group-hover:text-primary transition-colors">How to Use AI for Design</h4>
                            <p className="text-sm text-text-muted">Strategy Phase • Updated 2h ago</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="text-right">
                            <span className="text-xs font-semibold px-2 py-1 rounded-full bg-warning/10 text-warning">In Progress</span>
                        </div>
                        <ChevronRight className="w-5 h-5 text-text-muted group-hover:text-text-main" />
                    </div>
                </div>

                {/* Project Item */}
                <div className="bg-surface hover:bg-surface-highlight/50 border border-gray-200 p-4 rounded-xl flex items-center justify-between transition-colors cursor-pointer group shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500 font-bold font-heading text-lg">
                            VS
                        </div>
                        <div>
                            <h4 className="font-bold text-text-main group-hover:text-primary transition-colors">VibeCode vs Standard Code</h4>
                            <p className="text-sm text-text-muted">Production Phase • Updated 1d ago</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="text-right">
                            <span className="text-xs font-semibold px-2 py-1 rounded-full bg-success/10 text-success">Ready to Film</span>
                        </div>
                        <ChevronRight className="w-5 h-5 text-text-muted group-hover:text-text-main" />
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
}

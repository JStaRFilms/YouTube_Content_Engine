'use client';

import { useState } from 'react';
import { Play, ArrowRight, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ProjectCreateSchema, type ProjectCreateInput } from '@/types/project';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const steps = [
  { number: 1, label: 'Topic' },
  { number: 2, label: 'Research' },
  { number: 3, label: 'Confirm' },
];

export function ProjectWizard() {
  const [step, setStep] = useState(1);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProjectCreateInput>({
    resolver: zodResolver(ProjectCreateSchema),
    defaultValues: {
      niche: 'Tech & Code',
    },
  });

  const selectedNiche = watch('niche');

  const onSubmit = async (data: ProjectCreateInput) => {
    // For now, just log and move to "next" (simulated) or save
    console.log('Form data:', data);
    // In real app, we would create the project here or move to next step
    router.push('/projects/123/strategy');
    // alert('Project created! (Simulation)');
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* Simple Header */}
      <header className="h-16 bg-white border-b flex items-center justify-between px-8">
        <div className="flex items-center gap-2 font-bold text-lg text-slate-900">
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center text-white">
            <Play className="w-4 h-4 fill-current" />
          </div>
          <span>New Project</span>
        </div>
        <Link
          href="/dashboard"
          className="text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          Cancel & Exit
        </Link>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto p-8">
        {/* Progress Steps */}
        <div className="mb-10">
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-200 -z-10"></div>

            {steps.map((s) => {
              const isActive = s.number === step;
              const isCompleted = s.number < step;
              
              return (
                <div key={s.number} className="flex flex-col items-center gap-2 bg-slate-50 px-2">
                  <div
                    className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center font-bold ring-4 ring-white transition-colors",
                      isActive || isCompleted
                        ? "bg-red-600 text-white"
                        : "bg-slate-200 text-slate-500"
                    )}
                  >
                    {isCompleted ? <Check className="w-5 h-5" /> : s.number}
                  </div>
                  <span
                    className={cn(
                      "text-xs font-bold",
                      isActive || isCompleted ? "text-red-700" : "text-slate-500"
                    )}
                  >
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-8 animate-in fade-in zoom-in-95 duration-300">
          <div className="space-y-2 text-center">
            <h1 className="text-2xl font-bold text-slate-900">
              What's this video about?
            </h1>
            <p className="text-slate-500">
              Define your niche and core topic to help the AI understand your goals.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">
                Project Name
              </label>
              <input
                {...register('title')}
                type="text"
                placeholder="e.g., React Performance Guide 2026"
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 transition-shadow"
              />
              {errors.title && (
                <p className="text-sm text-red-500">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">
                Niche / Category
              </label>
              <div className="grid grid-cols-3 gap-3">
                {['Tech & Code', 'Productivity', 'Finance'].map((niche) => (
                  <button
                    key={niche}
                    type="button"
                    onClick={() => setValue('niche', niche)}
                    className={cn(
                      "font-medium py-3 rounded-xl transition-all hover:scale-105",
                      selectedNiche === niche
                        ? "border-2 border-red-600 bg-red-50 text-red-700"
                        : "border border-slate-200 hover:border-slate-300 text-slate-600"
                    )}
                  >
                    {niche}
                  </button>
                ))}
              </div>
              {errors.niche && (
                <p className="text-sm text-red-500">{errors.niche.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">
                Seed Ideas / Keywords
              </label>
              <textarea
                {...register('keywords')}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 transition-shadow h-32 resize-none"
                placeholder="List 3-5 keywords or rough ideas (e.g., 'useMemo vs useCallback', 'react compiler', 'rendering optimization')"
              ></textarea>
              <p className="text-xs text-slate-500">
                We'll use these to query Google Trends and YouTube API.
              </p>
            </div>

            <div className="pt-4 flex items-center justify-end gap-4">
              <button
                type="button"
                onClick={() => router.push('/dashboard')}
                className="text-slate-500 font-medium hover:text-slate-800"
              >
                Back
              </button>
              <button
                type="submit"
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-xl shadow-lg shadow-red-200 transition-all hover:scale-105 flex items-center gap-2"
              >
                Next Step <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ProjectCreateSchema, ProjectCreateInput } from "@/types/project";

export default function WizardForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  
  const { register, handleSubmit, formState: { errors } } = useForm<ProjectCreateInput>({
    resolver: zodResolver(ProjectCreateSchema),
    defaultValues: {
      targetAudience: 'Beginners',
      contentGoal: 'Education / How-To'
    }
  });

  const onSubmit = async (data: ProjectCreateInput) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        body: JSON.stringify(data),
      });
      
      if (res.ok) {
        const project = await res.json();
        router.push(`/projects/${project.id}`); // Correct path is projects/[id] or just projects?
        // Wait, does projects/[id] exist? I haven't created it yet. 
        // I should stick to /projects or implement the detail page.
        // For now, redirect to /projects to be safe.
        // Or create projects/[id] page. 
        // I'll redirect to /projects for this iteration as detail page isn't implemented.
        router.push("/projects");
        router.refresh();
      } else {
        console.error("Failed to create");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="glass p-10 rounded-2xl animate-fade-in bg-white/80 backdrop-blur border border-white/20 shadow-xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-text-muted mb-2">Target Topic / Idea</label>
                <input 
                    {...register("title")}
                    type="text" 
                    placeholder="e.g. 'AI Design Tutorial'"
                    className="w-full bg-background border border-gray-200 rounded-xl px-5 py-4 text-lg focus:outline-none focus:border-primary transition-colors text-text-main"
                />
                {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-medium text-text-muted mb-2">Target Audience</label>
                    <select
                        {...register("targetAudience")}
                        className="w-full bg-background border border-gray-200 rounded-xl px-4 py-4 focus:outline-none focus:border-primary transition-colors appearance-none text-text-main"
                    >
                        <option value="Beginners">Beginners</option>
                        <option value="Professionals">Professionals</option>
                        <option value="General Public">General Public</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-text-muted mb-2">Content Goal</label>
                    <select
                        {...register("contentGoal")}
                        className="w-full bg-background border border-gray-200 rounded-xl px-4 py-4 focus:outline-none focus:border-primary transition-colors appearance-none text-text-main"
                    >
                        <option value="Education / How-To">Education / How-To</option>
                        <option value="Entertainment">Entertainment</option>
                        <option value="News / Commentary">News / Commentary</option>
                    </select>
                </div>
            </div>

            <div className="pt-6 flex justify-end">
                <button
                    type="submit"
                    disabled={isLoading}
                    className="btn-primary px-8 py-3 rounded-xl font-bold flex items-center gap-2 disabled:opacity-50"
                >
                    {isLoading ? "Creating..." : "Continue to Strategy →"}
                </button>
            </div>
        </form>
    </div>
  );
}

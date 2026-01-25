"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { StepIndicator } from "./StepIndicator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export function NewProjectWizard() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    topic: "",
    audience: "",
    goal: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create project');
      }

      const project = await response.json();

      // Redirect to the new project's strategy page
      router.push(`/projects/${project.id}/strategy`);
      router.refresh();

    } catch (error) {
      console.error(error);
      // TODO: Show error toast
      alert('Failed to create project. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl px-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-bold mb-2 font-heading">Create New Project</h1>
        <p className="text-muted-foreground">Let's define your next viral hit.</p>
      </div>

      <StepIndicator currentStep={1} />

      <Card className="p-10 rounded-2xl bg-card/80 backdrop-blur-sm border-border">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="topic" className="text-muted-foreground">Target Topic / Idea</Label>
            <Input
              id="topic"
              placeholder="e.g. 'AI Design Tutorial'"
              className="w-full bg-background border-input rounded-xl px-5 py-6 text-lg focus-visible:ring-primary"
              value={formData.topic}
              onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
              required
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-muted-foreground">Target Audience</Label>
              <Select onValueChange={(val) => setFormData({ ...formData, audience: val })}>
                <SelectTrigger className="w-full bg-background border-input rounded-xl px-4 py-6">
                  <SelectValue placeholder="Select audience" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginners">Beginners</SelectItem>
                  <SelectItem value="professionals">Professionals</SelectItem>
                  <SelectItem value="general">General Public</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-muted-foreground">Content Goal</Label>
              <Select onValueChange={(val) => setFormData({ ...formData, goal: val })}>
                <SelectTrigger className="w-full bg-background border-input rounded-xl px-4 py-6">
                  <SelectValue placeholder="Select goal" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="education">Education / How-To</SelectItem>
                  <SelectItem value="entertainment">Entertainment</SelectItem>
                  <SelectItem value="news">News / Commentary</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="pt-6 flex justify-end">
            <Button
              type="submit"
              size="lg"
              className="bg-gradient-to-r from-primary to-primary-dark text-white font-bold py-6 px-8 rounded-xl transition-all transform hover:-translate-y-1"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Continue to Strategy →"
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

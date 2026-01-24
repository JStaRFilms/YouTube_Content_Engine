import WizardForm from "@/components/features/projects/WizardForm";
import Link from "next/link";
import { X } from "lucide-react";

export default function NewProjectPage() {
  return (
    <div className="h-[calc(100vh-4rem)] flex items-center justify-center relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-purple-500"></div>

        <div className="w-full max-w-4xl px-4">
            {/* Close Button */}
            <Link href="/projects" className="absolute top-8 right-8 text-text-muted hover:text-text-main transition-colors">
                <X className="w-8 h-8" />
            </Link>

            <div className="mb-10 text-center">
                <h1 className="text-4xl font-bold mb-2 font-heading">Create New Project</h1>
                <p className="text-text-muted">Let's define your next viral hit.</p>
            </div>

            {/* Steps */}
            <div className="flex items-center justify-center gap-4 mb-12">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm">1</div>
                    <span className="font-medium text-text-main">Topic</span>
                </div>
                <div className="w-16 h-0.5 bg-surface-highlight"></div>
                <div className="flex items-center gap-2 opacity-50">
                    <div className="w-8 h-8 rounded-full border-2 border-surface-highlight text-text-muted flex items-center justify-center font-bold text-sm">2
                    </div>
                    <span className="font-medium">Details</span>
                </div>
                <div className="w-16 h-0.5 bg-surface-highlight"></div>
                <div className="flex items-center gap-2 opacity-50">
                    <div className="w-8 h-8 rounded-full border-2 border-surface-highlight text-text-muted flex items-center justify-center font-bold text-sm">3
                    </div>
                    <span className="font-medium">Context</span>
                </div>
            </div>

            {/* Form Card */}
            <WizardForm />
        </div>
    </div>
  );
}

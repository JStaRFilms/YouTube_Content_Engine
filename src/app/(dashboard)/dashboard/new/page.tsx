import { NewProjectWizard } from "@/components/features/wizard/NewProjectWizard";
import Link from "next/link";
import { X } from "lucide-react";

export default function NewProjectPage() {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-background">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-secondary"></div>
      
      {/* Close Button */}
      <Link 
        href="/dashboard" 
        className="absolute top-8 right-8 text-muted-foreground hover:text-foreground transition-colors"
      >
        <X className="w-8 h-8" />
      </Link>

      <NewProjectWizard />
    </div>
  );
}

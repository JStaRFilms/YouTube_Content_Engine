'use client';

import { useState, useTransition } from 'react';
import { Upload, FileCode, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { parseStudioAction, ParseState } from '@/app/actions/studio-parser';
import { Button } from '@/components/ui/button';
import { StudioTopic } from '@/types/analysis';

interface StudioUploadProps {
  onTopicsParsed: (topics: StudioTopic[]) => void;
}

const initialState: ParseState = {
  topics: undefined,
  error: undefined,
  success: false,
};

export function StudioUpload({ onTopicsParsed }: StudioUploadProps) {
  const [isPending, startTransition] = useTransition();
  const [state, setState] = useState<ParseState>(initialState);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
    }
  };

  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      try {
        // We pass the current state as the first argument to match the server action signature
        const result = await parseStudioAction(state, formData);
        setState(result);
        
        if (result.success && result.topics) {
          onTopicsParsed(result.topics);
        }
      } catch (error) {
        console.error('Upload failed:', error);
        setState({
          error: 'Network error: Failed to reach server. Check your connection or extensions.',
          success: false
        });
      }
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
        <FileCode className="w-5 h-5 text-red-600" />
        YouTube Studio Export
      </h3>
      
      <p className="text-sm text-slate-600 mb-4">
        Upload your "Inspiration" HTML file from YouTube Studio to extract demand signals.
      </p>

      <form action={handleSubmit} className="space-y-4">
        <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:bg-slate-50 transition-colors relative">
          <input
            type="file"
            name="file"
            accept=".html"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            required
          />
          <div className="flex flex-col items-center gap-2 pointer-events-none">
            {fileName ? (
              <>
                <FileCode className="w-8 h-8 text-slate-600" />
                <span className="text-sm font-medium text-slate-900">{fileName}</span>
              </>
            ) : (
              <>
                <Upload className="w-8 h-8 text-slate-400" />
                <span className="text-sm font-medium text-slate-600">Click to upload .html file</span>
              </>
            )}
          </div>
        </div>

        {state.error && (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-lg">
            <AlertCircle className="w-4 h-4" />
            {state.error}
          </div>
        )}

        {state.success && (
          <div className="flex items-center gap-2 text-sm text-emerald-600 bg-emerald-50 p-3 rounded-lg">
            <CheckCircle className="w-4 h-4" />
            Successfully parsed {state.topics?.length} topics
          </div>
        )}

        <Button 
          type="submit" 
          className="w-full bg-slate-900 hover:bg-slate-800 text-white"
          disabled={!fileName || isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Parsing...
            </>
          ) : (
            'Parse & Analyze'
          )}
        </Button>
      </form>
    </div>
  );
}

import type { WorkflowDocumentId } from './document-registry';

export type LoadedWorkflowDocument = {
  documentId: WorkflowDocumentId;
  title: string;
  uri: string;
  content: string;
  truncated: boolean;
  warnings: string[];
};

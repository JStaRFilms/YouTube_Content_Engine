import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { getRequiredDocumentsForPhase } from '@/lib/domain/document-registry';
import type { SupportedLivePhase } from '@/lib/domain/live-phase-runner';
import type { LoadedWorkflowDocument } from '@/lib/domain/live-phase-documents';

const MAX_DOCUMENT_CHARS = 12_000;

function slugifyHeading(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function extractMarkdownSection(markdown: string, anchor: string) {
  const lines = markdown.split(/\r?\n/);
  let startIndex = -1;
  let headingDepth = 0;

  for (let index = 0; index < lines.length; index += 1) {
    const match = /^(#{1,6})\s+(.*)$/.exec(lines[index]);
    if (!match) continue;

    const currentAnchor = slugifyHeading(match[2]);
    if (currentAnchor === anchor) {
      startIndex = index;
      headingDepth = match[1].length;
      break;
    }
  }

  if (startIndex === -1) {
    return null;
  }

  let endIndex = lines.length;
  for (let index = startIndex + 1; index < lines.length; index += 1) {
    const match = /^(#{1,6})\s+(.*)$/.exec(lines[index]);
    if (!match) continue;
    if (match[1].length <= headingDepth) {
      endIndex = index;
      break;
    }
  }

  return lines.slice(startIndex, endIndex).join('\n').trim();
}

function truncateDocument(content: string) {
  if (content.length <= MAX_DOCUMENT_CHARS) {
    return { content, truncated: false };
  }

  return {
    content: `${content.slice(0, MAX_DOCUMENT_CHARS).trimEnd()}\n\n[Document truncated at ${MAX_DOCUMENT_CHARS} characters.]`,
    truncated: true,
  };
}

async function loadDocumentFromUri(uri: string, title: string) {
  const [relativePath, anchor] = uri.split('#', 2);
  const absolutePath = path.join(/* turbopackIgnore: true */ process.cwd(), relativePath);
  const warnings: string[] = [];

  let fileContent: string;
  try {
    fileContent = await readFile(absolutePath, 'utf8');
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Unknown filesystem error';
    throw new Error(`Unable to load workflow document "${title}" from ${uri}: ${reason}`);
  }

  let resolvedContent = fileContent.trim();
  if (anchor) {
    if (relativePath.toLowerCase().endsWith('.md')) {
      const section = extractMarkdownSection(fileContent, anchor);
      if (section) {
        resolvedContent = section;
      } else {
        warnings.push(`Requested section #${anchor} was not found in ${relativePath}; using the full document instead.`);
      }
    } else {
      warnings.push(`Requested section #${anchor} cannot be resolved for non-Markdown document ${relativePath}; using the full document instead.`);
    }
  }

  const truncated = truncateDocument(resolvedContent);
  if (truncated.truncated) {
    warnings.push(`Document content exceeded ${MAX_DOCUMENT_CHARS} characters and was truncated before prompt injection.`);
  }

  return {
    content: truncated.content,
    truncated: truncated.truncated,
    warnings,
  };
}

export async function loadWorkflowDocumentsForLivePhase(phase: SupportedLivePhase): Promise<LoadedWorkflowDocument[]> {
  const requiredDocuments = getRequiredDocumentsForPhase(phase);

  return Promise.all(requiredDocuments.map(async (document) => {
    const loaded = await loadDocumentFromUri(document.path, document.title);
    return {
      documentId: document.id,
      title: document.title,
      uri: document.path,
      content: loaded.content,
      truncated: loaded.truncated,
      warnings: loaded.warnings,
    } satisfies LoadedWorkflowDocument;
  }));
}

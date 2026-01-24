import { z } from 'zod'

export const ProjectCreateSchema = z.object({
  title: z.string().min(1).max(200),
  niche: z.string().optional(),
  targetAudience: z.enum(['Beginners', 'Professionals', 'General Public']),
  contentGoal: z.enum(['Education / How-To', 'Entertainment', 'News / Commentary']),
})

export const AvatarSchema = z.object({
  who: z.string().min(10),
  objection: z.string().min(10),
  stakes: z.string().min(10),
  transformation: z.string().min(10),
})

export type ProjectCreateInput = z.infer<typeof ProjectCreateSchema>
export type AvatarDefinition = z.infer<typeof AvatarSchema>

export interface TitleOption {
  archetype: string
  title: string
  reasoning: string
}

export interface ThumbnailConcept {
  type: string
  contents: string
  composition: string
  contrast: string
  scrollStoppers: string
  textOverlay: string
}

export interface HookSection {
  firstFrame: string
  contextStakes: string
  inputBiasFlex: string
  payoffPromise: string
}

export interface ScriptSection {
  type: 'A-Roll' | 'Punch-In' | 'B-Roll' | 'Graphic'
  timestamp: string
  content: string
  visualCue: string
}

export interface ShortScript {
  type: 'topic' | 'extract'
  title: string
  script: string
  duration: string
}

export interface ProductionChecklist {
  preFilming: string[]
  editRotation: ScriptSection[]
  soundDesign: {
    music: Record<string, string>
    sfx: string[]
  }
  qualityChecks: string[]
}

export interface DistributionCalendar {
  mainVideo: string
  shorts: { day: string; content: string }[]
  linkedIn: { date: string; post: string }[]
  platforms: Record<string, string[]>
}

export interface ProjectPhase {
  phase: string
  status: 'pending' | 'in_progress' | 'completed'
  output: any
}

export interface Project {
  id: string
  title: string
  niche?: string
  status: 'DRAFT' | 'IN_PROGRESS' | 'COMPLETED' | 'ARCHIVED'
  currentPhase: 'STRATEGY' | 'PACKAGING' | 'SCRIPTING' | 'SHORTS' | 'PRODUCTION' | 'DISTRIBUTION'
  phases: ProjectPhase[]
  createdAt: Date
  updatedAt: Date
}
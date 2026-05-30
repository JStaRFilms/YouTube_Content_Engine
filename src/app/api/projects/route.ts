import { NextResponse } from 'next/server';
import { createProject, getProjects } from '@/lib/services/project.service';
import { ProjectCreateSchema } from '@/types/project';

// Mock user for now since Auth isn't fully wired
const MOCK_USER_ID = 'user_123'; 

export async function GET() {
  const projects = await getProjects(MOCK_USER_ID);
  return NextResponse.json(projects);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validated = ProjectCreateSchema.parse(body);
    
    // In real app, get user from session
    const project = await createProject(MOCK_USER_ID, validated);
    
    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    console.error('Project creation failed:', error);
    return NextResponse.json({ error: 'Failed to create project' }, { status: 400 });
  }
}

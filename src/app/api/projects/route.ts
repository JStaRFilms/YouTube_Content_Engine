import { getAuthUser } from "@/lib/auth";
import { createProject } from "@/lib/services/project.service";
import { ProjectCreateSchema } from "@/types/project";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const validated = ProjectCreateSchema.parse(body);
    
    const project = await createProject(user.id, validated);
    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    console.error("Create project failed:", error);
    return NextResponse.json({ error: "Internal Error" }, { status: 500 });
  }
}

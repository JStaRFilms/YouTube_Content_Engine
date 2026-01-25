import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';
import { getProjectCountThisMonth } from '@/lib/services/project.service';
import { getUserPlanUsage } from '@/lib/services/project.service';
import { headers } from 'next/headers';

const CreateProjectSchema = z.object({
    topic: z.string().min(1, "Topic is required").max(200),
    audience: z.string().optional(),
    goal: z.string().optional(),
});

export async function POST(req: Request) {
    try {
        // 1. Authenticate
        const session = await auth.api.getSession({
            headers: await headers()
        });

        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // 2. Validate input
        const body = await req.json();
        const validated = CreateProjectSchema.parse(body);

        // 3. Check usage limits
        const { limit, count } = await getUserPlanUsage(session.user.id);

        if (limit !== Infinity && count >= limit) {
            return NextResponse.json(
                { error: 'Monthly project limit reached. Upgrade to create more.' },
                { status: 403 }
            );
        }

        // 4. Create project
        // Mapping "topic" -> "title"
        // Storing "audience" and "goal" in "strategyData"
        const project = await prisma.project.create({
            data: {
                userId: session.user.id,
                title: validated.topic,
                status: 'IN_PROGRESS', // Active immediately
                currentPhase: 'STRATEGY',
                strategyData: {
                    targetAudience: validated.audience,
                    contentGoal: validated.goal,
                    initialTopic: validated.topic
                }
            },
        });

        // 5. Return created project
        return NextResponse.json(project, { status: 201 });

    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: error.errors[0].message },
                { status: 400 }
            );
        }
        console.error('Create project error:', error);
        return NextResponse.json(
            { error: 'Failed to create project' },
            { status: 500 }
        );
    }
}

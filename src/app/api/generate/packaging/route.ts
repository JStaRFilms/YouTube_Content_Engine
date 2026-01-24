import { NextRequest, NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import { errorResponse, unauthorizedResponse } from '@/lib/api-utils'
import { generateTitles, generateThumbnailConcepts } from '@/lib/ai/packaging'
import { updateProject } from '@/lib/services/project.service'

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser()
    if (!user) return unauthorizedResponse()

    const body = await req.json()
    const { projectId, topic, niche, avatar, generateThumbnails = false } = body

    if (!projectId || !topic) {
      return errorResponse('Missing required fields')
    }

    // Generate titles
    const titles = await generateTitles(topic, niche, avatar)

    // Generate thumbnail concepts if requested
    let thumbnailConcepts = []
    if (generateThumbnails) {
      const titleTexts = titles.map((t: any) => t.title)
      thumbnailConcepts = await generateThumbnailConcepts(titleTexts, topic)
    }

    // Save to project
    await updateProject(user.id, projectId, {
      currentPhase: 'SCRIPTING',
      packagingOutput: {
        titles,
        thumbnailConcepts,
        generatedAt: new Date().toISOString(),
      },
    })

    return NextResponse.json({
      titles,
      thumbnailConcepts: generateThumbnails ? thumbnailConcepts : undefined,
    })
  } catch (error) {
    console.error('Packaging generation failed:', error)
    return errorResponse('Failed to generate packaging content', 500)
  }
}
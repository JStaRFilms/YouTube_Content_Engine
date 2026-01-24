import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export async function generateTitles(
  topic: string,
  niche: string,
  avatar?: any
): Promise<any[]> {
  const prompt = `You are a YouTube title engineer. Generate 10 title variants using proven archetypes.

Topic: ${topic}
Niche: ${niche}
Avatar: ${avatar ? JSON.stringify(avatar) : 'Not provided'}

Generate 10 titles using these archetypes:
1. The Open Loop (creates curiosity gap)
2. The Counterintuitive (challenges common beliefs)
3. The Secret (reveals hidden knowledge)
4. The Extreme (uses bold claims)
5. The Numbered List (promises structured value)
6. The Question (engages reader directly)
7. The How-To (clear educational promise)
8. The Warning (creates urgency)
9. The Story (promises narrative journey)
10. The Comparison (positions against alternatives)

Output as JSON array:
[{ "archetype": "Open Loop", "title": "...", "reasoning": "..." }]`

  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-sonnet-20240229',
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    return JSON.parse(text)
  } catch (error) {
    console.error('Title generation failed:', error)
    throw new Error('Failed to generate titles')
  }
}

export async function generateThumbnailConcepts(
  titles: string[],
  topic: string
): Promise<any[]> {
  const prompt = `Generate thumbnail concepts for these YouTube titles about "${topic}":

Titles:
${titles.map((t, i) => `${i + 1}. ${t}`).join('\n')}

For each title, create a thumbnail concept with:
- type: Layout style (split-screen, face reaction, text-dominant, comparison, tutorial)
- contents: Main visual elements
- composition: Layout description
- contrast: How to make it pop
- scrollStoppers: Elements to stop scrolling
- textOverlay: Any text needed

Output as JSON array:
[{ "type": "...", "contents": "...", "composition": "...", "contrast": "...", "scrollStoppers": "...", "textOverlay": "..." }]`

  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-sonnet-20240229',
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    return JSON.parse(text)
  } catch (error) {
    console.error('Thumbnail concept generation failed:', error)
    throw new Error('Failed to generate thumbnail concepts')
  }
}
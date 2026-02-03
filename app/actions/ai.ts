'use server'

import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export async function generateHooks(topic: string) {
  if (!topic) throw new Error('Topic is required')

  const msg = await anthropic.messages.create({
    model: "claude-3-5-sonnet-20240620",
    max_tokens: 500,
    temperature: 0.8,
    system: "You are a viral LinkedIn content expert. Your goal is to write scroll-stopping hooks.",
    messages: [
      {
        role: "user",
        content: `Generate 5 viral LinkedIn hooks about "${topic}". 
        Return only the hooks as a JSON array of strings. 
        Example format: ["Hook 1", "Hook 2"]`
      }
    ]
  })

  // Parse JSON from text response
  const text = (msg.content[0] as any).text
  // Try to find the JSON array in the text (in case of extra chatter)
  const jsonMatch = text.match(/\[.*\]/s)

  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0])
    } catch (e) {
      console.error("JSON Parse Error", e)
      return text.split('\n').filter(line => line.trim().length > 0)
    }
  }

  return text.split('\n')
}

export async function generatePost(topic: string, hook: string) {
  const msg = await anthropic.messages.create({
    model: "claude-3-5-sonnet-20240620",
    max_tokens: 1000,
    temperature: 0.7,
    system: "You are a top-tier LinkedIn ghostwriter. Write engaging, formatted posts with short paragraphs.",
    messages: [
      {
        role: "user",
        content: `Write a full LinkedIn post about "${topic}".
            Start with this hook: "${hook}".
            Keep it under 200 words. Use bullet points where appropriate.
            End with a call to action.`
      }
    ]
  })

  return (msg.content[0] as any).text
}

export async function generateCarousel(topic: string) {
  const msg = await anthropic.messages.create({
    model: "claude-3-5-sonnet-20240620",
    max_tokens: 1500,
    temperature: 0.7,
    system: "You are a LinkedIn Carousel expert. Create educational, high-value carousels.",
    messages: [
      {
        role: "user",
        content: `Create a LinkedIn carousel about "${topic}".
            Structure it as 5-8 slides.
            Slide 1: Hook/Title.
            Slides 2-N: Actionable tips/steps.
            Last Slide: Conclusion/CTA.
            
            Return ONLY a JSON array of objects with 'title' and 'content' keys.
            Example: [{"title": "Slide 1", "content": "..."}]`
      }
    ]
  })

  const text = (msg.content[0] as any).text
  const jsonMatch = text.match(/\[.*\]/s)

  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0])
    } catch (e) {
      console.error("JSON Parse Error", e)
      return []
    }
  }
  return []
}

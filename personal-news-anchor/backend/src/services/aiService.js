/**
 * AI Service — Wraps Vercel AI SDK for text generation
 * Phase 1 Day 1: The Automator (Summarizer)
 * Phase 1 Day 2: The Editor (Story Selector)
 */
const { generateText, generateObject } = require('ai');
const { openai } = require('@ai-sdk/openai');
const { z } = require('zod');

// ─── Day 1: Summarize text with a professional news editor prompt ───
async function summarizeText(text, maxSentences = 3) {
  const { text: summary } = await generateText({
    model: openai('gpt-4o-mini'),
    system: `You are a veteran news editor at a major broadcast network. 
Your job is to distill complex stories into clear, concise summaries 
that a news anchor can read on air. Write in an authoritative yet accessible tone.
Keep summaries to ${maxSentences} sentences maximum.`,
    prompt: `Summarize the following news article for a broadcast:\n\n${text}`,
  });
  return summary;
}

// ─── Day 2: Select & rank stories based on user interests ───
async function selectStories(articles, userInterests) {
  const interestList = userInterests.map(i => `${i.category} (weight: ${i.weight})`).join(', ');

  const { object } = await generateObject({
    model: openai('gpt-4o-mini'),
    system: `You are a news editor selecting the top stories for a personalized news briefing.
The user's interests are: ${interestList}.
Rank the articles by relevance to the user's interests. 
Select the top 5 most relevant stories.`,
    prompt: `Here are today's available articles:\n\n${articles.map((a, i) => 
      `${i + 1}. [${a.category}] ${a.title}: ${a.content.substring(0, 200)}...`
    ).join('\n\n')}`,
    schema: z.object({
      selected_stories: z.array(z.object({
        index: z.number().describe('1-based index of the article'),
        title: z.string().describe('Article title'),
        relevance_score: z.number().min(0).max(10).describe('Relevance score 0-10'),
        reason: z.string().describe('Why this story was selected'),
      })).describe('Top stories ranked by relevance'),
    }),
  });

  return object.selected_stories;
}

// ─── Generate a broadcast script from selected stories ───
async function generateBroadcastScript(stories) {
  const { text: script } = await generateText({
    model: openai('gpt-4o-mini'),
    system: `You are a professional news anchor writing a broadcast script.
Write a smooth, engaging script that transitions naturally between stories.
Start with a greeting, cover each story with clear transitions, and end with a sign-off.
Use a warm, professional broadcast tone. Each story segment should be 2-3 sentences.`,
    prompt: `Write a news broadcast script for these stories:\n\n${stories.map((s, i) => 
      `Story ${i + 1}: ${s.headline}\n${s.summary}`
    ).join('\n\n')}`,
  });
  return script;
}

module.exports = {
  summarizeText,
  selectStories,
  generateBroadcastScript,
};






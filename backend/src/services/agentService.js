/**
 * Agent Service — Sequential Agent Pipeline
 * Phase 3 Day 6: Newsroom Architecture
 * 
 * Pipeline: Curator → Journalist → Editor-in-Chief
 */
const { generateText, generateObject } = require('ai');
const { openai } = require('@ai-sdk/openai');
const { z } = require('zod');
const { verifyFact } = require('./tools/factChecker');
const { getWeather } = require('./tools/weatherEnricher');

// ─── Agent 1: CURATOR — Selects and prioritizes stories ───
async function curatorAgent(articles, userPreferences) {
  const prefs = userPreferences.map(p => `${p.category} (weight: ${p.weight})`).join(', ');

  const { object: curation } = await generateObject({
    model: openai('gpt-4o-mini'),
    system: `You are the News Curator. Your role is to:
1. Review all available articles
2. Select the top 5 stories that BEST MATCH user preferences: ${prefs}
3. PRIORITIZE articles that match user interests exactly or are semantically related:
   - "investment" matches: investment, stocks, finance, economy, business, personal-finance
   - "finance" matches: finance, investment, stocks, economy, business
   - "stocks" matches: stocks, investment, finance, economy, business
   - "cryptocurrency" matches: cryptocurrency, investment, finance, stocks
   - "real-estate" matches: real-estate, investment, finance, economy
   - "personal-finance" matches: personal-finance, finance, investment, economy
   - "economy" matches: economy, finance, investment, business, stocks
4. Order them for maximum audience engagement (lead with the strongest story matching user interests)
5. Flag any stories that need fact-checking
6. Suggest a weather city if any stories are location-specific

CRITICAL: If user has selected investment/finance/stocks interests, prioritize those categories heavily. Only include other categories if there are not enough matching articles.`,
    prompt: `User preferences (HIGHEST PRIORITY): ${prefs}

Review these articles and curate the best lineup that matches user interests:\n\n${articles.map((a, i) => 
      `[${i}] Category: ${a.category} | Title: ${a.title}\n${a.content.substring(0, 300)}...`
    ).join('\n\n')}`,
    schema: z.object({
      selected_indices: z.array(z.number()).describe('Indices of selected articles in broadcast order - MUST prioritize articles matching user preferences'),
      lineup_rationale: z.string().describe('Why this lineup works and how it matches user interests'),
      fact_check_needed: z.array(z.number()).describe('Indices of articles needing fact-checking'),
      weather_city: z.string().optional().describe('City for weather segment if relevant'),
    }),
  });

  return curation;
}

// ─── Agent 2: JOURNALIST — Writes broadcast scripts per story ───
async function journalistAgent(articles, factCheckResults) {
  const segments = [];

  for (let i = 0; i < articles.length; i++) {
    const article = articles[i];
    const factCheck = factCheckResults[i];

    let factNote = '';
    if (factCheck && factCheck.status === 'needs_review') {
      factNote = `\n[EDITORIAL NOTE: ${factCheck.flags.join('. ')}. Use cautious language.]`;
    }

    const { text: script } = await generateText({
      model: openai('gpt-4o-mini'),
      system: `You are a broadcast journalist writing a news script segment.
Write in a clear, engaging broadcast style. 2-3 sentences per story.
If there are editorial notes, adjust your language accordingly.
Do NOT include stage directions or labels — just the script text.`,
      prompt: `Write a broadcast segment for:\n\nTitle: ${article.title}\nContent: ${article.content}${factNote}`,
    });

    segments.push({
      article_id: article.id,
      headline: article.title,
      script_text: script,
      order: i + 1,
    });
  }

  return segments;
}

// ─── Agent 3: EDITOR-IN-CHIEF — Polishes and assembles final broadcast ───
async function editorInChiefAgent(segments, weatherSegment = null) {
  const segmentTexts = segments.map((s, i) => `[Segment ${i + 1}] ${s.headline}\n${s.script_text}`).join('\n\n');

  const weatherAddendum = weatherSegment 
    ? `\n\nWeather Segment:\n${weatherSegment}` 
    : '';

  const { text: finalScript } = await generateText({
    model: openai('gpt-4o-mini'),
    system: `You are the Editor-in-Chief assembling the final news broadcast.
Your job is to:
1. Write a professional opening greeting
2. Add smooth transitions between each story segment
3. Include the weather segment if provided
4. Write a professional sign-off
5. Ensure consistent tone throughout

Output the complete broadcast script ready for the anchor to read.
Keep the total broadcast under 2 minutes of reading time (~300 words).`,
    prompt: `Assemble the final broadcast from these segments:\n\n${segmentTexts}${weatherAddendum}`,
  });

  return finalScript;
}

// ─── FULL PIPELINE: Curator → Journalist → Editor-in-Chief ───
async function runNewsroomPipeline(articles, userPreferences) {
  console.log('🎬 Starting Newsroom Pipeline...');

  // Step 1: Curator selects and orders stories
  console.log('📋 Step 1: Curator selecting stories...');
  const curation = await curatorAgent(articles, userPreferences);

  // Get selected articles in broadcast order
  const selectedArticles = curation.selected_indices
    .filter(idx => idx >= 0 && idx < articles.length)
    .map(idx => articles[idx]);

  if (selectedArticles.length === 0) {
    throw new Error('Curator selected no valid articles');
  }

  // Step 2: Fact-check flagged articles
  console.log('🔍 Step 2: Fact-checking flagged stories...');
  const factCheckResults = await Promise.all(
    selectedArticles.map(async (article, i) => {
      if (curation.fact_check_needed.includes(curation.selected_indices[i])) {
        return verifyFact(article.content.substring(0, 500), article.category);
      }
      return null;
    })
  );

  // Step 3: Journalist writes scripts
  console.log('✍️  Step 3: Journalist writing scripts...');
  const segments = await journalistAgent(selectedArticles, factCheckResults);

  // Step 4: Weather enrichment (if applicable)
  let weatherSnippet = null;
  if (curation.weather_city) {
    console.log(`🌤️  Step 4: Getting weather for ${curation.weather_city}...`);
    const weather = await getWeather(curation.weather_city);
    weatherSnippet = weather.broadcast_snippet;
  }

  // Step 5: Editor-in-Chief assembles final broadcast
  console.log('🎙️  Step 5: Editor-in-Chief assembling broadcast...');
  const finalScript = await editorInChiefAgent(segments, weatherSnippet);

  console.log('✅ Pipeline complete!');

  return {
    curation,
    segments,
    final_script: finalScript,
    fact_checks: factCheckResults.filter(Boolean),
    weather: weatherSnippet,
  };
}

module.exports = {
  curatorAgent,
  journalistAgent,
  editorInChiefAgent,
  runNewsroomPipeline,
};





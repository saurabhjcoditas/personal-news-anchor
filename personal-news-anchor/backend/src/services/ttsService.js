/**
 * TTS Service — Text-to-Speech using Vercel AI SDK
 * Phase 5 Day 8: The Broadcast
 */
const { experimental_generateSpeech: generateSpeech } = require('ai');
const { openai } = require('@ai-sdk/openai');
const fs = require('fs');
const path = require('path');

const AUDIO_DIR = path.join(__dirname, '../../audio');

// Ensure audio directory exists
if (!fs.existsSync(AUDIO_DIR)) {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
}

// Available voices for different segment types
const VOICE_ASSIGNMENTS = {
  intro: 'alloy',       // Warm, welcoming
  news: 'nova',         // Clear, authoritative
  weather: 'shimmer',   // Friendly, upbeat
  signoff: 'alloy',     // Same as intro for consistency
};

/**
 * Generate speech audio for a text segment
 */
async function generateAudio(text, voice = 'alloy', filename = null) {
  const audioFileName = filename || `segment_${Date.now()}.mp3`;
  const audioPath = path.join(AUDIO_DIR, audioFileName);

  try {
    const result = await generateSpeech({
      model: openai.speech('tts-1'),
      text,
      voice,
    });

    // Write audio buffer to file
    const audioBuffer = Buffer.from(result.audio.uint8Array);
    fs.writeFileSync(audioPath, audioBuffer);

    return {
      filename: audioFileName,
      path: audioPath,
      url: `/audio/${audioFileName}`,
      voice,
      text_length: text.length,
    };
  } catch (error) {
    console.error('TTS generation failed:', error.message);
    throw new Error(`Failed to generate audio: ${error.message}`);
  }
}

/**
 * Generate audio for an entire broadcast (multiple segments)
 */
async function generateBroadcastAudio(segments) {
  const audioResults = [];

  for (const segment of segments) {
    const voice = segment.voice || VOICE_ASSIGNMENTS.news;
    const filename = `broadcast_${segment.broadcast_id || 'temp'}_seg${segment.order}.mp3`;

    const result = await generateAudio(segment.script_text, voice, filename);
    audioResults.push({
      ...result,
      segment_order: segment.order,
      headline: segment.headline,
    });
  }

  return audioResults;
}

/**
 * Generate full broadcast audio from a complete script
 */
async function generateFullBroadcastAudio(script, broadcastId) {
  const filename = `broadcast_${broadcastId}_full.mp3`;
  return generateAudio(script, VOICE_ASSIGNMENTS.news, filename);
}

module.exports = {
  generateAudio,
  generateBroadcastAudio,
  generateFullBroadcastAudio,
  VOICE_ASSIGNMENTS,
};


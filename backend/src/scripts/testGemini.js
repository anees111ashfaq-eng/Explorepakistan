import { env } from '../config/env.js';
import { testGeminiConnection } from '../services/geminiService.js';

async function main() {
  console.log(`[gemini-test] Testing real Gemini API connection using model: ${env.geminiModel}`);

  try {
    const result = await testGeminiConnection();
    console.log('[gemini-test] SUCCESS:', JSON.stringify(result, null, 2));
    process.exit(0);
  } catch (error) {
    console.error('[gemini-test] FAILED:', error.message);
    process.exit(1);
  }
}

main();

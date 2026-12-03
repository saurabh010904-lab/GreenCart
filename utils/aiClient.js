// Central AI helper. Uses OpenAI by default. To switch to Google Gemini,
// replace the body of `chatComplete` with a call to the Gemini SDK -
// every controller in this project only calls chatComplete(), so that's
// the single place you'd need to change.

const OpenAI = require('openai');

let client = null;
function getClient() {
  if (!client) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not set. Add it to your .env to enable AI features.');
    }
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return client;
}

/**
 * Generic chat helper. Pass a system prompt + user prompt, get back text.
 * If jsonMode is true, asks the model to return valid JSON only and parses it.
 */
async function chatComplete({ system, prompt, jsonMode = false, temperature = 0.7 }) {
  const openai = getClient();
  const messages = [
    { role: 'system', content: system },
    { role: 'user', content: prompt }
  ];

  const response = await openai.chat.completions.create({
    model: process.env.AI_MODEL || 'gpt-4o-mini',
    messages,
    temperature,
    ...(jsonMode && { response_format: { type: 'json_object' } })
  });

  const text = response.choices[0].message.content;
  if (jsonMode) {
    try {
      return JSON.parse(text);
    } catch (e) {
      throw new Error('AI returned invalid JSON: ' + text.slice(0, 200));
    }
  }
  return text;
}

module.exports = { chatComplete };

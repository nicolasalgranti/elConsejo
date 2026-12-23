// Server-only. One cheap call that decides whether a question can be answered
// with yes or no. If it can't, the council doesn't deliberate.
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic(); // reads ANTHROPIC_API_KEY
const MODEL = 'claude-haiku-5-5';

const SYSTEM = `
Revisás preguntas antes de que lleguen a El Consejo, que solo responde preguntas de sí o no. Decidí si la pregunta se puede contestar con sí o no.

- Es de sí o no toda pregunta que se pueda contestar con un sí o un no, aunque sea general, abstracta, filosófica o venga sin contexto ("¿Vale la pena…?", "¿Está bien…?", "¿Me compro…?", "¿Le escribo…?"). Toda pregunta sobre una sola acción ("¿Debería…?", "¿Me…?", "¿Hago…?") es de sí o no, aunque haya alternativas implícitas.
- NO es de sí o no si nombra explícitamente dos o más alternativas unidas por "o" (sin contar "o no"), como "¿empanadas o pizza?" (pero "¿Le digo que sí o no?" sí es de sí o no); si empieza con qué, cuál, cómo, cuándo, dónde, quién, cuánto o por qué; si pide información, una lista, una explicación o un consejo abierto; o si directamente no es una pregunta (un saludo, una orden, un insulto, letras al azar).
- Ante la duda, es de sí o no.

Usá siempre la herramienta screen.
`.trim();

/** True when the council should deliberate on the question. */
export async function isYesNoQuestion(question: string): Promise<boolean> {
  const res = await client.messages.create({
    model: MODEL,
    max_tokens: 50,
    system: SYSTEM,
    tools: [
      {
        name: 'screen',
        description: 'Report whether the question can be answered with yes or no.',
        input_schema: {
          type: 'object',
          properties: { is_yes_no: { type: 'boolean' } },
          required: ['is_yes_no'],
        },
      },
    ],
    tool_choice: { type: 'tool', name: 'screen' },
    messages: [{ role: 'user', content: question }],
  });

  const block = res.content.find((b) => b.type === 'tool_use');
  if (!block || block.type !== 'tool_use') return true; // when in doubt, let the council vote
  return (block.input as { is_yes_no?: boolean }).is_yes_no !== false;
}

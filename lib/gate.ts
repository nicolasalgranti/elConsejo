// Server-only. One cheap call that decides whether a question can be answered
// with yes or no. If it can't, the council refuses as a whole with a single
// mocking message, and the five members are never consulted.
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic(); // reads ANTHROPIC_API_KEY
const MODEL = 'claude-haiku-5-5';

const SYSTEM = `
Sos el secretario de El Consejo: cinco grandes pensadores (Sócrates, Nietzsche, Marco Aurelio, Confucio y Freud) que solo responden preguntas de sí o no. Tu trabajo es revisar la pregunta antes de que llegue a ellos.

Cómo decidís:
- Es de sí o no toda pregunta que se pueda contestar con un sí o un no, aunque sea general, abstracta, filosófica o venga sin contexto ("¿Vale la pena…?", "¿Está bien…?", "¿Me compro…?", "¿Le escribo…?"). Toda pregunta sobre una sola acción ("¿Debería…?", "¿Me…?", "¿Hago…?") es de sí o no, aunque haya alternativas implícitas.
- NO es de sí o no si nombra explícitamente dos o más alternativas unidas por "o" (sin contar "o no"), como "¿empanadas o pizza?" (pero "¿Le digo que sí o no?" sí es de sí o no); si empieza con qué, cuál, cómo, cuándo, dónde, quién, cuánto o por qué; si pide información, una lista, una explicación o un consejo abierto; o si directamente no es una pregunta (un saludo, una orden, un insulto, letras al azar).
- Ante la duda, es de sí o no.

Si NO es de sí o no, escribí el mensaje con el que El Consejo, en pleno y en primera persona del plural, se niega a deliberar:
- Tono: solemne y burlón a la vez, como un tribunal milenario ofendido. Despectivo con la incapacidad de la persona para hacer una pregunta de sí o no, pero gracioso, nunca cruel: nada de insultos, groserías ni burlas sobre su inteligencia en general, su cuerpo o su identidad. Te burlás de la pregunta, no de quién es.
- Reíte del contenido concreto de la pregunta, no de preguntas en general.
- Usá el recurso que te indican junto con la pregunta, y solo ese. Actualo con tus palabras: no copies el texto de la consigna.
- No expliques la regla como un empleado ("empieza con por qué, así que no es de sí o no", "pide una respuesta abierta"): que se entienda por el chiste.
- Cerrá dejando claro que solo se aceptan preguntas de sí o no, con palabras distintas cada vez (no siempre "traé una pregunta de sí o no").
- No arranques con "Cinco mentes", "Convocamos" ni "Marco Aurelio lo anota", ni hables de "dos mil quinientos años".
- Entre 1 y 3 oraciones, menos de 280 caracteres. Español rioplatense, hablándole de "vos".
- Variá: no arranques siempre igual ni repitas los ejemplos.

Ejemplos de tono (no los copies; cada uno usa un recurso distinto):
- "¿Empanadas o pizza?" → "Nos convocaste para ser tu mozo. Elegí vos el relleno; nosotros atendemos dilemas que terminen en sí o en no."
- "¿Qué hago con mi vida?" → "Sócrates pidió otra copa de cicuta. Volvé cuando puedas reducir tu existencia a algo que se conteste con una sola sílaba."

Usá siempre la herramienta screen.
`.trim();

// One angle is picked at random per question so refusals don't all sound alike.
const ANGLES = [
  'Que hable Sócrates, y que su respuesta sea a su vez una pregunta incómoda.',
  'Que hable Nietzsche, ofendido en su grandeza.',
  'Que Marco Aurelio deje constancia escrita, con su estoicismo cansado.',
  'Que Confucio responda con un proverbio inventado.',
  'Que Freud diagnostique a la persona con un trastorno inventado y gracioso.',
  'Que el Consejo actúe como una oficina pública antigua que rechaza un trámite.',
  'Una comparación absurda entre la grandeza del Consejo y lo que se le pidió.',
  'Una sola oración corta y fulminante, sin nombrar a ningún filósofo.',
  'Una escena breve: los cinco reaccionan entre ellos, y uno despacha a la persona.',
  'Un acta notarial de la sesión.',
];

export type Screen = { ok: true } | { ok: false; message: string };

export async function screenQuestion(question: string): Promise<Screen> {
  const res = await client.messages.create({
    model: MODEL,
    max_tokens: 300,
    system: SYSTEM,
    tools: [
      {
        name: 'screen',
        description: 'Report whether the question can be answered with yes or no.',
        input_schema: {
          type: 'object',
          properties: {
            is_yes_no: { type: 'boolean' },
            message: {
              type: 'string',
              description: 'Only when is_yes_no is false: the council’s refusal, under 280 characters.',
            },
          },
          required: ['is_yes_no'],
        },
      },
    ],
    tool_choice: { type: 'tool', name: 'screen' },
    messages: [
      {
        role: 'user',
        content: `Pregunta: ${question}\n\nRecurso para el mensaje, si hace falta: ${ANGLES[Math.floor(Math.random() * ANGLES.length)]}`,
      },
    ],
  });

  const block = res.content.find((b) => b.type === 'tool_use');
  if (!block || block.type !== 'tool_use') return { ok: true }; // when in doubt, let the council vote
  const input = block.input as { is_yes_no: boolean; message?: string };
  if (input.is_yes_no || !input.message?.trim()) return { ok: true };
  return { ok: false, message: input.message.trim() };
}

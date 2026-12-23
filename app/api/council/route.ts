import { askMember } from '@/lib/council';
import { isYesNoQuestion } from '@/lib/gate';
import { checkRateLimit } from '@/lib/ratelimit';
import { COUNCIL } from '@/lib/personas';
import type { StreamEvent } from '@/lib/members';

export const runtime = 'nodejs';

// Streams one NDJSON line per member, in the order they finish.
export async function POST(req: Request) {
  const { question } = await req.json().catch(() => ({}));
  if (typeof question !== 'string' || !question.trim() || question.length > 300) {
    return Response.json({ error: 'Escribí una pregunta (máximo 300 caracteres).' }, { status: 400 });
  }

  const limited = await checkRateLimit(req);
  if (limited) return Response.json({ error: limited }, { status: 429 });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: StreamEvent) =>
        controller.enqueue(encoder.encode(JSON.stringify(event) + '\n'));

      // Questions that aren't yes/no get no verdict.
      const valid = await isYesNoQuestion(question.trim()).catch((err) => {
        console.error('screen failed', err);
        return true;
      });
      if (!valid) {
        send({ type: 'refused' });
        controller.close();
        return;
      }

      await Promise.all(
        COUNCIL.map(async (persona) => {
          try {
            send({ type: 'vote', vote: await askMember(persona, question.trim()) });
          } catch (err) {
            console.error(`${persona.id} failed`, err);
            send({ type: 'error', member: persona.id });
          }
        }),
      );
      controller.close();
    },
  });

  return new Response(stream, {
    headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-cache' },
  });
}

import { askMember } from '@/lib/council';
import { COUNCIL } from '@/lib/personas';
import type { StreamEvent } from '@/lib/members';

export const runtime = 'nodejs';

// Streams one NDJSON line per member, in the order they finish.
export async function POST(req: Request) {
  const { question } = await req.json().catch(() => ({}));
  if (typeof question !== 'string' || !question.trim() || question.length > 300) {
    return Response.json({ error: 'Escribí una pregunta (máximo 300 caracteres).' }, { status: 400 });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: StreamEvent) =>
        controller.enqueue(encoder.encode(JSON.stringify(event) + '\n'));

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

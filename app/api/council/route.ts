import { after } from 'next/server';
import { askMember } from '@/lib/council';
import { isYesNoQuestion } from '@/lib/gate';
import { checkRateLimit } from '@/lib/ratelimit';
import { saveConsulta } from '@/lib/store';
import { COUNCIL } from '@/lib/personas';
import type { StreamEvent, Vote } from '@/lib/members';

export const runtime = 'nodejs';

// Streams one NDJSON line per member, in the order they finish.
export async function POST(req: Request) {
  const { question } = await req.json().catch(() => ({}));
  if (typeof question !== 'string' || !question.trim() || question.length > 300) {
    return Response.json({ error: 'Escribí una pregunta (máximo 300 caracteres).' }, { status: 400 });
  }

  const limited = await checkRateLimit(req);
  if (limited) return Response.json({ error: limited }, { status: 429 });

  const q = question.trim();
  // Resolves when the council is done, so the question can be saved after the response.
  let done!: (result: { valid: boolean; votes: Vote[] }) => void;
  const finished = new Promise<{ valid: boolean; votes: Vote[] }>((resolve) => (done = resolve));
  after(async () => {
    const { valid, votes } = await finished;
    await saveConsulta(q, valid, votes);
  });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: StreamEvent) =>
        controller.enqueue(encoder.encode(JSON.stringify(event) + '\n'));

      // Questions that aren't yes/no get no verdict.
      const valid = await isYesNoQuestion(q).catch((err) => {
        console.error('screen failed', err);
        return true;
      });
      if (!valid) {
        send({ type: 'refused' });
        controller.close();
        done({ valid: false, votes: [] });
        return;
      }

      const votes: Vote[] = [];
      await Promise.all(
        COUNCIL.map(async (persona) => {
          try {
            const vote = await askMember(persona, q);
            votes.push(vote);
            send({ type: 'vote', vote });
          } catch (err) {
            console.error(`${persona.id} failed`, err);
            send({ type: 'error', member: persona.id });
          }
        }),
      );
      controller.close();
      done({ valid: true, votes });
    },
  });

  return new Response(stream, {
    headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-cache' },
  });
}

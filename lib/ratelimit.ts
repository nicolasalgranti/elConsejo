// Server-only. Limits how many questions one visitor can ask, so a script
// can't run up the Anthropic bill. Needs an Upstash Redis database (Vercel →
// Storage → Upstash); without its env vars, there is no limit (e.g. locally).
import { createHash } from 'node:crypto';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

const MAX_PER_HOUR = 10;

const limiter =
  url && token
    ? new Ratelimit({
        redis: new Redis({ url, token }),
        limiter: Ratelimit.slidingWindow(MAX_PER_HOUR, '1 h'),
        prefix: 'consejo',
      })
    : null;

function clientIp(req: Request) {
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || req.headers.get('x-real-ip') || 'unknown';
}

/** Returns null when the request may go on, or a message for the visitor. */
export async function checkRateLimit(req: Request): Promise<string | null> {
  if (!limiter) return null;
  // Only a hash of the IP is stored, never the IP itself.
  const id = createHash('sha256').update(clientIp(req)).digest('hex').slice(0, 32);
  try {
    const { success, reset } = await limiter.limit(id);
    if (success) return null;
    const minutes = Math.max(1, Math.ceil((reset - Date.now()) / 60_000));
    return `Llegaste al límite de ${MAX_PER_HOUR} consultas por hora. Probá de nuevo en ${minutes} minuto${minutes === 1 ? '' : 's'}.`;
  } catch (err) {
    console.error('rate limit check failed', err); // if Redis is down, don't block people
    return null;
  }
}

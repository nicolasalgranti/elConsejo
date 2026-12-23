// Server-only. Saves every question and the council's answer to Postgres
// (Neon, created from Vercel → Storage). Nothing that identifies the visitor
// is stored. Without DATABASE_URL (e.g. locally) nothing is saved.
import { neon } from '@neondatabase/serverless';
import { verdict, type Vote } from './members';

const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
const sql = url ? neon(url) : null;

let tableReady: Promise<unknown> | null = null;
function ensureTable() {
  tableReady ??= sql!`
    CREATE TABLE IF NOT EXISTS consultas (
      id         bigserial PRIMARY KEY,
      created_at timestamptz NOT NULL DEFAULT now(),
      pregunta   text        NOT NULL,
      valida     boolean     NOT NULL,
      resultado  text,
      a_favor    int,
      en_contra  int,
      votos      jsonb
    )`;
  return tableReady;
}

export async function saveConsulta(question: string, valid: boolean, votes: Vote[] = []) {
  if (!sql) return;
  try {
    await ensureTable();
    const v = valid && votes.length ? verdict(votes) : null;
    await sql`
      INSERT INTO consultas (pregunta, valida, resultado, a_favor, en_contra, votos)
      VALUES (${question}, ${valid}, ${v?.result ?? null}, ${v?.yes ?? null}, ${v?.no ?? null},
              ${votes.length ? JSON.stringify(votes) : null})`;
  } catch (err) {
    tableReady = null; // retry creating the table next time
    console.error('saving consulta failed', err);
  }
}

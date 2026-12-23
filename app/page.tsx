'use client';

import { useRef, useState, type FormEvent } from 'react';
import { MEMBERS, VOTE_LABELS, verdict, type MemberId, type StreamEvent, type Vote } from '@/lib/members';
import styles from './page.module.css';

const REVEAL_GAP_MS = 900; // minimum time between two vote reveals

type Seat = { status: 'idle' | 'thinking' | 'done' | 'failed'; vote?: Vote };
const emptySeats = (status: Seat['status']) =>
  Object.fromEntries(MEMBERS.map((m) => [m.id, { status }])) as Record<MemberId, Seat>;

export default function Home() {
  const [question, setQuestion] = useState('');
  const [asked, setAsked] = useState('');
  const [seats, setSeats] = useState(() => emptySeats('idle'));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [refused, setRefused] = useState(false);
  const nextRevealAt = useRef(0);

  // Queue reveals so votes land one by one, even if several arrive at once.
  function reveal(id: MemberId, seat: Seat) {
    const now = Date.now();
    const at = Math.max(now, nextRevealAt.current);
    nextRevealAt.current = at + REVEAL_GAP_MS;
    setTimeout(() => setSeats((s) => ({ ...s, [id]: seat })), at - now);
  }

  async function ask(e: FormEvent) {
    e.preventDefault();
    const q = question.trim();
    if (!q || loading) return;

    setAsked(q);
    setError('');
    setRefused(false);
    setSeats(emptySeats('thinking'));
    setLoading(true);
    nextRevealAt.current = Date.now() + 500;

    try {
      const res = await fetch('/api/council', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q }),
      });
      if (!res.ok || !res.body) throw new Error((await res.json().catch(() => null))?.error);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as StreamEvent;
          if (event.type === 'refused') setRefused(true);
          else if (event.type === 'vote') reveal(event.vote.member, { status: 'done', vote: event.vote });
          else reveal(event.member, { status: 'failed' });
        }
      }
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : 'El consejo no pudo reunirse.');
      setSeats(emptySeats('idle'));
      setAsked('');
    } finally {
      setLoading(false);
    }
  }

  const received = MEMBERS.filter((m) => ['done', 'failed'].includes(seats[m.id].status)).length;
  const finished = received === MEMBERS.length;
  const votes = MEMBERS.map((m) => seats[m.id].vote).filter((v): v is Vote => !!v);
  const v = verdict(votes);

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <h1 className={styles.logo}>EL CONSEJO</h1>
      </header>

      <div className={styles.body}>
        {/* ---------- main ---------- */}
        <main className={styles.main}>
          <form onSubmit={ask}>
            <table className={`${styles.table} ${styles.formTable}`}>
              <tbody>
                <tr>
                  <th className={styles.labelCell}>Consulta</th>
                  <td>
                    <input
                      className={styles.input}
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="Ej.: ¿Debería adoptar un gato?"
                      maxLength={300}
                      disabled={loading}
                      autoComplete="off"
                    />
                  </td>
                  <td className={styles.buttonCell}>
                    <button className={styles.button} disabled={loading || !question.trim()}>
                      {loading ? 'Procesando' : 'Enviar'}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </form>
          <p className={styles.hint}>Solo se responden preguntas de sí o no.</p>
          {error && <p className={styles.error}>※ {error}</p>}

          {asked && (
            <>
              <table className={styles.table}>
                <tbody>
                  <tr>
                    <th className={styles.labelCell}>Consulta</th>
                    <td>{asked}</td>
                  </tr>
                  <tr>
                    <th className={styles.labelCell}>Resultado</th>
                    <td className={styles.resultCell}>
                      {refused ? (
                        <>
                          <span className={`${styles.resultBig} ${styles.refused}`}>SIN DICTAMEN</span>
                          <span className={styles.resultNote}>
                            Pregunta inválida: el consejo solo responde preguntas de sí o no.
                          </span>
                        </>
                      ) : finished && votes.length > 0 ? (
                        <>
                          <span className={`${styles.resultBig} ${styles[v.result]}`}>
                            {v.result === 'yes' ? 'SÍ' : v.result === 'no' ? 'NO' : 'EMPATE'}
                          </span>
                          <span className={styles.resultNote}>
                            {v.yes} a favor / {v.no} en contra
                            {v.result === 'tie' && ' — la decisión queda a su criterio'}
                          </span>
                        </>
                      ) : (
                        <span className={styles.pending}>
                          Deliberando… ({received}/{MEMBERS.length} votos recibidos)
                        </span>
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>

              {!refused && (
                <>
                  {/* ---------- 2. votes ---------- */}
                  <table className={`${styles.table} ${styles.grid}`}>
                    <thead>
                      <tr>
                        <th>N°</th>
                        <th>Miembro</th>
                        <th>Voto</th>
                      </tr>
                    </thead>
                    <tbody>
                      {MEMBERS.map((m, i) => {
                        const seat = seats[m.id];
                        return (
                          <tr key={m.id}>
                            <td className={styles.center}>{String(i + 1).padStart(3, '0')}</td>
                            <td>{m.name}</td>
                            <td className={styles.center}>
                              {seat.vote ? (
                                <strong className={styles[seat.vote.vote]}>{VOTE_LABELS[seat.vote.vote]}</strong>
                              ) : seat.status === 'failed' ? (
                                <span className={styles.pending}>Sin respuesta</span>
                              ) : (
                                <span className={styles.pending}>Procesando…</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  {/* ---------- 3. reasoning ---------- */}
                  <table className={`${styles.table} ${styles.grid}`}>
                    <thead>
                      <tr>
                        <th className={styles.memberCol}>Miembro</th>
                        <th>Fundamento del voto</th>
                      </tr>
                    </thead>
                    <tbody>
                      {MEMBERS.map((m) => {
                        const seat = seats[m.id];
                        return (
                          <tr key={m.id}>
                            <td className={styles.memberCol}>{m.name}</td>
                            <td>{seat.vote ? seat.vote.reason : <span className={styles.pending}>—</span>}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

// Client-safe: no prompts, no SDK. Imported by both the UI and the server.

export type MemberId = 'socrates' | 'nietzsche' | 'marcus' | 'confucius' | 'freud';
export type VoteValue = 'yes' | 'no' | 'refuse';

export interface Vote {
  member: MemberId;
  vote: VoteValue;
  reason: string;
}

export interface Member {
  id: MemberId;
  name: string;
  title: string;
  initial: string;
}

export const MEMBERS: Member[] = [
  { id: 'socrates', name: 'Sócrates', title: 'El Preguntón', initial: 'Σ' },
  { id: 'nietzsche', name: 'Nietzsche', title: 'El Martillo', initial: 'N' },
  { id: 'marcus', name: 'Marco Aurelio', title: 'El Emperador', initial: 'M' },
  { id: 'confucius', name: 'Confucio', title: 'El Maestro', initial: '孔' },
  { id: 'freud', name: 'Freud', title: 'El Analista', initial: 'F' },
];

export const VOTE_LABELS: Record<VoteValue, string> = {
  yes: 'SÍ',
  no: 'NO',
  refuse: 'SE NIEGA',
};

export type StreamEvent =
  | { type: 'vote'; vote: Vote }
  | { type: 'error'; member: MemberId };

export function verdict(votes: Vote[]) {
  const yes = votes.filter((v) => v.vote === 'yes').length;
  const no = votes.filter((v) => v.vote === 'no').length;
  const refused = votes.filter((v) => v.vote === 'refuse').length;
  // If most members refuse, the question wasn't a yes/no one: no verdict.
  const result =
    refused > votes.length / 2 ? 'refused' : yes > no ? 'yes' : no > yes ? 'no' : 'tie';
  return { yes, no, refused, result } as const;
}

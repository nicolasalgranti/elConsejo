import Anthropic from '@anthropic-ai/sdk';
import { COUNCIL, type Persona } from './personas';
import type { Vote, VoteValue } from './members';

const client = new Anthropic(); // reads ANTHROPIC_API_KEY
const MODEL = 'claude-haiku-5-5';

export async function askMember(persona: Persona, question: string): Promise<Vote> {
  const voteOptions: VoteValue[] = ['yes', 'no', 'refuse'];

  const res = await client.messages.create({
    model: MODEL,
    max_tokens: 300,
    system: persona.systemPrompt,
    tools: [
      {
        name: 'cast_vote',
        description: 'Submit your vote on the dilemma.',
        input_schema: {
          type: 'object',
          properties: {
            vote: { type: 'string', enum: voteOptions },
            reason: { type: 'string', description: '1-2 sentences, under 200 characters' },
          },
          required: ['vote', 'reason'],
        },
      },
    ],
    tool_choice: { type: 'tool', name: 'cast_vote' },
    messages: [{ role: 'user', content: question }],
  });

  const block = res.content.find((b) => b.type === 'tool_use');
  if (!block || block.type !== 'tool_use') throw new Error(`${persona.id} returned no vote`);
  const input = block.input as { vote: VoteValue; reason: string };
  return { member: persona.id, vote: input.vote, reason: input.reason };
}

export async function askCouncil(question: string): Promise<Vote[]> {
  return Promise.all(COUNCIL.map((p) => askMember(p, question)));
}

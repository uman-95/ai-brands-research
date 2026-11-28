import OpenAI from 'openai';
import { PermanentError } from '@ai-brands/shared';
import type { AnswersRepo, MentionsRepo } from '@ai-brands/db';
import { extractMentions } from '../extract/extract-mentions.js';

export async function processExtractionJob(
  answerId: number,
  deps: { answers: AnswersRepo; mentions: MentionsRepo; openai: OpenAI; model: string },
): Promise<void> {
  const answer = await deps.answers.getById(answerId);
  if (!answer) {
    throw new PermanentError(`Answer ${answerId} not found`);
  }
  const mentions = await extractMentions(deps.openai, deps.model, answer.answerText);
  await deps.mentions.replaceForAnswer(answerId, mentions);
}

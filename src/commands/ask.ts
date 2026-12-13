import { runEmberStreaming } from '../lib/ember.js';

export async function ask(question: string, model?: string) {
  await runEmberStreaming(question, model);
}

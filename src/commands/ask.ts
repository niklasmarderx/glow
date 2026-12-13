import { runEmberStreaming } from '../lib/ember.js';

export async function ask(question: string) {
  await runEmberStreaming(question);
}

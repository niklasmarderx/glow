import { recallSearch } from '../lib/recall.js';

export async function memory(query: string) {
  await recallSearch(query);
}

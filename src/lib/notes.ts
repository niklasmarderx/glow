import { mkdir, writeFile } from 'fs/promises';
import { join } from 'path';
import { config } from './config.js';

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
}

export async function saveResearchNote(topic: string, content: string): Promise<string> {
  await mkdir(config.notesDir, { recursive: true });
  const date = new Date().toISOString().slice(0, 10);
  const slug = slugify(topic);
  const filename = `${date}-${slug}.md`;
  const filepath = join(config.notesDir, filename);
  const header = `# Research: ${topic}\n\n> Generated: ${new Date().toLocaleString()}\n\n---\n\n`;
  await writeFile(filepath, header + content, 'utf8');
  return filepath;
}

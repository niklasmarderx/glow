import { homedir } from 'os';
import { join } from 'path';

export const config = {
  ember: process.env.CLAW_EMBER_BIN ?? 'ember',
  recall: process.env.CLAW_RECALL_BIN ?? 'recall',
  agentcron: process.env.CLAW_AGENTCRON_BIN ?? 'agentcron',
  notesDir: process.env.CLAW_NOTES_DIR ?? join(homedir(), 'notes', 'research'),
  defaultDigestJob: process.env.CLAW_DIGEST_JOB ?? 'daily-github-digest',
};

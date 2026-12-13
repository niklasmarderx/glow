import { homedir } from 'os';
import { join } from 'path';

export const config = {
  ember: process.env.GLOW_EMBER_BIN ?? 'ember',
  recall: process.env.GLOW_RECALL_BIN ?? 'recall',
  agentcron: process.env.GLOW_AGENTCRON_BIN ?? 'agentcron',
  agentcronConfig: process.env.GLOW_AGENTCRON_CONFIG ?? join(homedir(), '.config', 'agentcron', 'agentcron.yaml'),
  notesDir: process.env.GLOW_NOTES_DIR ?? join(homedir(), 'notes', 'research'),
  defaultDigestJob: process.env.GLOW_DIGEST_JOB ?? 'daily-github-digest',
};

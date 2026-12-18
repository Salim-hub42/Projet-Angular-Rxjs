// Hook PostToolUse (Edit|Write) : formate avec Prettier le fichier que Claude vient de modifier.
// Claude Code envoie l'événement en JSON sur stdin, ex. { "tool_input": { "file_path": "..." } }.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

let raw = '';
for await (const chunk of process.stdin) raw += chunk;

const filePath = JSON.parse(raw).tool_input?.file_path;
const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const prettierBin = path.join(projectDir, 'node_modules', 'prettier', 'bin', 'prettier.cjs');

// On ne formate que les fichiers du projet (pas la mémoire de Claude, pas les fichiers système).
const relative = filePath ? path.relative(projectDir, filePath) : '';
const insideProject = relative && !relative.startsWith('..') && !path.isAbsolute(relative);

if (insideProject && existsSync(prettierBin)) {
  // --ignore-unknown : ignore les extensions que Prettier ne sait pas formater.
  const result = spawnSync(process.execPath, [prettierBin, '--write', '--ignore-unknown', filePath], {
    cwd: projectDir,
    encoding: 'utf8',
  });
  if (result.status !== 0) process.stderr.write(result.stderr);
}

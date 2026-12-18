// Hook PreToolUse : en mode exercice, interdit à Claude de lancer tests, build ou serveur de dev
// (les erreurs affichées révéleraient la solution — règle du CLAUDE.md).
// Activer le mode exercice : créer le fichier .claude/exercise-mode ; le désactiver : le supprimer.
import { existsSync } from 'node:fs';
import path from 'node:path';

let raw = '';
for await (const chunk of process.stdin) raw += chunk;

const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
if (!existsSync(path.join(projectDir, '.claude', 'exercise-mode'))) process.exit(0);

const { tool_name: toolName, tool_input: toolInput = {} } = JSON.parse(raw);

// Outils MCP Angular qui compilent ou testent le projet.
const blockedMcpTools = ['mcp__angular-cli__run_target', 'mcp__angular-cli__devserver_start'];

// Commandes shell qui compilent ou testent le projet.
const blockedCommand =
  /\b(ng|vitest)\s+(test|build|serve|t|b|s)\b|\bnpm\s+(run\s+)?(test|build|start)\b|\bnpx\s+(ng\s+)?(test|build|serve|vitest)\b/;

const isBlocked =
  blockedMcpTools.includes(toolName) ||
  (['Bash', 'PowerShell'].includes(toolName) && blockedCommand.test(toolInput.command ?? ''));

if (isBlocked) {
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason:
          "Mode exercice actif (.claude/exercise-mode) : pas de tests, build ni serveur de dev sur le code de l'apprenant. Supprimer ce fichier pour désactiver.",
      },
    }),
  );
}

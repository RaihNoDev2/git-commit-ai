/**
 * git-commit-ai — analisa um git diff e sugere uma mensagem de commit
 * no padrão Conventional Commits. Heurística offline, sem IA externa.
 */

export type CommitType =
  | "feat"
  | "fix"
  | "docs"
  | "test"
  | "style"
  | "refactor"
  | "chore"
  | "perf"
  | "build"
  | "ci";

export interface DiffStats {
  files: string[];
  added: number;
  removed: number;
  newFiles: string[];
  deletedFiles: string[];
}

export interface CommitSuggestion {
  type: CommitType;
  scope?: string;
  subject: string;
  body: string;
  files: string[];
  added: number;
  removed: number;
}

type Category = "docs" | "test" | "config" | "style" | "code";

function categorize(file: string): Category {
  if (
    /\.(md|mdx|rst|txt)$/i.test(file) ||
    /(^|\/)docs?\//i.test(file) ||
    /(^|\/)README/i.test(file)
  ) {
    return "docs";
  }
  if (
    /\.(test|spec)\.(ts|tsx|js|jsx|mjs|cjs)$/i.test(file) ||
    /(^|\/)(__tests__|tests?)\//i.test(file)
  ) {
    return "test";
  }
  if (
    /\.(json|ya?ml|toml|ini|lock)$/i.test(file) ||
    /(^|\/)(Dockerfile|\.?eslintrc.*|\.?prettierrc.*|tsconfig.*\.json)$/i.test(file)
  ) {
    return "config";
  }
  if (/\.(css|scss|sass|less)$/i.test(file)) {
    return "style";
  }
  return "code";
}

const basename = (path: string): string => path.split("/").pop() ?? path;

/** Extrai estatísticas de um git diff unificado. */
export function parseDiff(diff: string): DiffStats {
  const files: string[] = [];
  const newFiles: string[] = [];
  const deletedFiles: string[] = [];
  let added = 0;
  let removed = 0;
  let currentFile: string | undefined;

  for (const line of diff.split("\n")) {
    const header = line.match(/^diff --git a\/(.+?) b\/(.+)$/);
    if (header) {
      currentFile = header[2];
      files.push(currentFile);
      continue;
    }
    if (line.startsWith("new file mode") && currentFile) {
      newFiles.push(currentFile);
      continue;
    }
    if (line.startsWith("deleted file mode") && currentFile) {
      deletedFiles.push(currentFile);
      continue;
    }
    if (line.startsWith("+++") || line.startsWith("---")) continue;
    if (line.startsWith("+")) added++;
    else if (line.startsWith("-")) removed++;
  }

  return { files, added, removed, newFiles, deletedFiles };
}

function inferType(stats: DiffStats): CommitType {
  if (stats.files.length === 0) return "chore";

  const counts: Record<Category, number> = {
    docs: 0,
    test: 0,
    config: 0,
    style: 0,
    code: 0,
  };
  for (const file of stats.files) counts[categorize(file)]++;

  const total = stats.files.length;

  if (counts.code === 0) {
    if (counts.docs === total) return "docs";
    if (counts.test === total) return "test";
    if (counts.style === total) return "style";
    if (counts.config === total) return "chore";

    const dominant = (Object.keys(counts) as Category[]).reduce((a, b) =>
      counts[a] >= counts[b] ? a : b
    );
    if (dominant === "docs") return "docs";
    if (dominant === "test") return "test";
    if (dominant === "style") return "style";
    return "chore";
  }

  if (stats.newFiles.length > 0) return "feat";
  if (stats.removed > stats.added) return "refactor";
  return "feat";
}

function commonScope(files: string[]): string | undefined {
  if (files.length === 0) return undefined;
  const dirs = files.map((f) => f.split("/").slice(0, -1));
  const first = dirs[0];
  let len = first.length;
  for (const dir of dirs) {
    let i = 0;
    while (i < len && i < dir.length && dir[i] === first[i]) i++;
    len = i;
  }
  if (len === 0) return undefined;
  return first[len - 1];
}

function buildSubject(stats: DiffStats): string {
  const items = stats.newFiles.length
    ? stats.newFiles
    : stats.deletedFiles.length
      ? stats.deletedFiles
      : stats.files;
  const verb = stats.newFiles.length
    ? "add"
    : stats.deletedFiles.length
      ? "remove"
      : "update";

  const shown = items.slice(0, 3).map(basename);
  const extra = items.length - shown.length;
  const list = shown.join(", ") + (extra > 0 ? ` (+${extra} more)` : "");
  return `${verb} ${list}`;
}

function buildBody(stats: DiffStats): string {
  const lines = stats.files.map((f) => `- ${f}`);
  const summary = `Changes: ${stats.files.length} file(s), +${stats.added} -${stats.removed}`;
  return [summary, "", ...lines].join("\n");
}

/** Gera a sugestão de commit a partir de um diff. */
export function generateCommitMessage(diff: string): CommitSuggestion {
  const stats = parseDiff(diff);
  return {
    type: inferType(stats),
    scope: commonScope(stats.files),
    subject: buildSubject(stats),
    body: buildBody(stats),
    files: stats.files,
    added: stats.added,
    removed: stats.removed,
  };
}

/** Formata a sugestão no padrão Conventional Commits. */
export function formatCommitMessage(suggestion: CommitSuggestion): string {
  const header = suggestion.scope
    ? `${suggestion.type}(${suggestion.scope}): ${suggestion.subject}`
    : `${suggestion.type}: ${suggestion.subject}`;
  return suggestion.body ? `${header}\n\n${suggestion.body}` : header;
}

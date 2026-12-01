#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { generateCommitMessage, formatCommitMessage } from "./analyzer.js";

const VERSION = "1.0.0";

function printHelp(): void {
  console.log(
    [
      "",
      "git-commit-ai — sugere mensagens de commit convencionais do diff staged",
      "",
      "Uso:",
      "  git-commit-ai [opções]",
      "",
      "Opções:",
      "  --commit    Cria o commit com a mensagem sugerida",
      "  --json      Imprime a sugestão em JSON",
      "  -h, --help  Mostra esta ajuda",
      "  -v, --version",
      "",
    ].join("\n")
  );
}

function getStagedDiff(): string {
  return execFileSync("git", ["diff", "--cached", "--no-color"], {
    encoding: "utf8",
    maxBuffer: 50 * 1024 * 1024,
  });
}

function main(): void {
  const args = process.argv.slice(2);
  if (args.includes("-h") || args.includes("--help")) return printHelp();
  if (args.includes("-v") || args.includes("--version")) {
    console.log(VERSION);
    return;
  }

  let diff: string;
  try {
    diff = getStagedDiff();
  } catch {
    console.error("Erro: não foi possível executar `git diff --cached`. Você está em um repositório git?");
    process.exit(1);
  }

  if (!diff.trim()) {
    console.error("Nada staged. Use `git add` antes de rodar o git-commit-ai.");
    process.exit(1);
  }

  const suggestion = generateCommitMessage(diff);
  const message = formatCommitMessage(suggestion);

  if (args.includes("--json")) {
    console.log(JSON.stringify(suggestion, null, 2));
    return;
  }

  console.log("\n📝 Mensagem sugerida:\n");
  console.log(message + "\n");

  if (args.includes("--commit")) {
    execFileSync("git", ["commit", "-m", message], { stdio: "inherit" });
    console.log("✅ Commit criado!");
  } else {
    console.log("Dica: rode com --commit para commitar direto, ou --json para ver os dados.");
  }
}

main();

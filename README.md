<div align="center">

# git-commit-ai

**Gera mensagens de commit convencionais a partir do `git diff` staged — offline, sem IA externa.**

[![CI](https://img.shields.io/github/actions/workflow/status/RaihNoDev2/git-commit-ai/ci.yml?style=for-the-badge&labelColor=0D1117&logo=github)](../../actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-DC5368?style=for-the-badge&labelColor=0D1117)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white&labelColor=0D1117)](https://www.typescriptlang.org)
[![Offline](https://img.shields.io/badge/offline-100%25-9F3047?style=for-the-badge&labelColor=0D1117)](#)
[![Tests](https://img.shields.io/badge/tests-node%3Atest-9F3047?style=for-the-badge&labelColor=0D1117)](#)

</div>

---

## ✨ O que faz

- 🔍 Analisa o `git diff --cached` (o que está staged)
- 🏷️ Infere o **tipo** do commit (`feat`, `fix`, `docs`, `test`, `style`, `refactor`, `chore`...)
- 🎯 Detecta o **escopo** a partir do diretório comum dos arquivos
- ✍️ Gera um **subject** e um **body** descritivos
- 📐 Segue o padrão [Conventional Commits](https://www.conventionalcommits.org/)
- 🪶 **Zero dependências** · funciona 100% offline

## 📦 Instalação

```bash
npm install -g @raihnodev/git-commit-ai
```

## 🚀 Uso

```bash
git add .
git-commit-ai
```

Saída:

```
📝 Mensagem sugerida:

feat(auth): add login.ts

Changes: 1 file(s), +3 -0

- src/auth/login.ts

Dica: rode com --commit para commitar direto, ou --json para ver os dados.
```

### Opções

| Flag | Descrição |
|------|-----------|
| `--commit` | Cria o commit com a mensagem sugerida |
| `--json` | Imprime a sugestão em JSON |
| `-h, --help` | Ajuda |
| `-v, --version` | Versão |

## 🧩 Uso programático

```ts
import { generateCommitMessage, formatCommitMessage } from "@raihnodev/git-commit-ai";

const suggestion = generateCommitMessage(diffString);
console.log(suggestion.type);     // "feat"
console.log(suggestion.scope);    // "auth"
console.log(formatCommitMessage(suggestion));
// feat(auth): add login.ts
```

## 🔎 Heurística

| Situação | Tipo inferido |
|----------|---------------|
| Só arquivos de docs | `docs` |
| Só testes | `test` |
| Só configs | `chore` |
| Só estilos | `style` |
| Arquivo novo de código | `feat` |
| Mais remoções que adições | `refactor` |
| Caso geral | `feat` |

## 🧪 Testes

```bash
npm install
npm test
```

## 📄 Licença

MIT © [RaihNoDev](https://github.com/RaihNoDev2)

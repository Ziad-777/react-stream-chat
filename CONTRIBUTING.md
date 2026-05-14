# Contributing to react-stream-chat

Thank you for taking the time to contribute! Here's how to get started.

## Setting up locally

```bash
git clone https://github.com/Ziad-777/react-stream-chat.git
cd react-stream-chat
npm install
npm run dev        # watch mode build
npm run typecheck  # verify types
```

## Branching

- `main` — stable, always releasable
- `feat/<name>` — new features
- `fix/<name>` — bug fixes
- `docs/<name>` — documentation only

## Opening a pull request

1. Fork the repo and create your branch from `main`
2. Make your changes with clear commit messages (`fix: handle empty stream body`)
3. Ensure `npm run typecheck` passes
4. Open a PR with a description of what you changed and why

## Reporting bugs

Use the [bug report template](.github/ISSUE_TEMPLATE/bug_report.md).
Include your React version, the LLM API you're using, and a minimal repro.

## Suggesting features

Use the [feature request template](.github/ISSUE_TEMPLATE/feature_request.md).
Explain the problem you're solving, not just the solution.

## Code style

- TypeScript strict mode — no `any`
- Functional components and hooks only
- Keep the library zero-dependency (peer dep on React only)

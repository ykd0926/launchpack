# RTK Windows Notes

- RTK is optional for this repository.
- On native Windows, prefer explicit commands such as `powershell -File .github/skills/token-optimized-terminal/scripts/use-rtk.ps1 git status`.
- Auto-rewrite is strongest in WSL or Unix-like shells.
- Good RTK targets: `git status`, `git diff`, `rg`, file reads, test runners, linting, and build logs.
- If RTK is not installed, the wrapper script falls back to the original command.
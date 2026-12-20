# Publish FORWARD 2027 to GitHub

**Target repository:** https://github.com/AkashBommidi27/Forward-2027

## Before publishing

1. Confirm you have write access to this repository.
2. Verify the remote is empty (or inspect its contents before merging). **Do not force-push or delete remote files.**
3. Extract this ZIP into a folder, open Git Bash / terminal at the folder root.
4. Check the files: `npm run check` (requires Node.js 22 or a compatible recent release).
5. Check Git identity: `git config --global user.name` and `git config --global user.email`. Set them yourself if blank.

## If the remote repository is empty

```bash
git init
git branch -M main
git add .
git commit -m "feat: bootstrap FORWARD 2027 local-first app"
git remote add origin https://github.com/AkashBommidi27/Forward-2027.git
git push -u origin main
```

GitHub authentication may prompt you to log in or authorize a credential manager.

## If the remote repository already contains commits

Do **not** run a blind `git push --force`. Clone the existing repository first, inspect its README, branches and files, then copy in the starter files and commit them on a feature branch. Resolve any overlapping changes deliberately.

```bash
git clone https://github.com/AkashBommidi27/Forward-2027.git
cd Forward-2027
git switch -c feature/initial-app
# Copy starter files into this folder, preserving .git/
git add .
git commit -m "feat: add FORWARD 2027 local-first app"
git push -u origin feature/initial-app
```

Open a pull request to `main` and merge after review.

## After pushing

- Open the repository's **Actions** tab and ensure `Validate` passes.
- Use `docs/GIT_WORKFLOW.md` and `AGENTS.md` for all future iterations.
- Optional: enable GitHub Pages via **Settings → Pages**, deploy from `main`/root; this publishes the application files, **not** your private localStorage data. GitHub Pages/publication availability depends on your repo plan and visibility.
- Continue to export your local JSON backups regularly. Git does not store them.
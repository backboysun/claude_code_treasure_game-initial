Deploy this project to GitHub Pages and return the live URL.

Follow these steps in order:

## 1. Check git repository
Run `git status`. If this is not a git repo, run `git init`, create a `.gitignore` that ignores `node_modules/`, `build/`, and `.env*`, then stage all files and make an initial commit.

## 2. Check GitHub CLI
Run `gh --version` (try both Bash and PowerShell). If not installed:
- **Windows**: Run `winget install --id GitHub.cli -e` and restart the shell
- **macOS**: Run `brew install gh`
- **Linux**: Run `sudo apt install gh` or see https://cli.github.com
Tell the user to confirm once installed before continuing.

## 3. Authenticate with GitHub
Run `gh auth status`. If not authenticated, tell the user to run `gh auth login` in their terminal (it is interactive and requires browser input). Wait for the user to confirm they are logged in before continuing.

## 4. Fix base path for GitHub Pages
GitHub Pages serves from `https://<user>.github.io/<repo>/`, not `/`. Open `vite.config.ts` (or `vite.config.js`) and set `base: './'` inside `defineConfig`. This makes all asset paths relative so they resolve correctly under the repo sub-path. Skip this step if the project uses a custom domain or is a user/org site (where base stays `/`).

## 5. Check for existing remote
Run `git remote -v`. If an `origin` remote already exists, skip to step 7.

## 6. Create GitHub repository
Run:
```
gh repo create <project-folder-name> --public --source=. --remote=origin --push
```
Replace `<project-folder-name>` with the basename of the current directory. This creates the repo, sets it as `origin`, and pushes the initial commit in one command.

## 7. Push latest source code
If a remote already existed, commit any uncommitted changes and run `git push origin main` (or `master`, whichever branch is active).

## 8. Build the project
Run `npm run build` and confirm it succeeds. If it fails, report the error and stop.

## 9. Install gh-pages
Check if `gh-pages` is already in devDependencies. If not, run `npm install -D gh-pages`.

## 10. Deploy the build folder to GitHub Pages
Run:
```
npx gh-pages -d build
```
This pushes the `build/` folder to a `gh-pages` branch on the remote.

## 11. Enable GitHub Pages via API
Run:
```
gh api repos/{owner}/{repo}/pages --method POST -f source[branch]=gh-pages -f source[path]=/ 2>/dev/null || true
```
This enables Pages if it isn't already. It may return a 409 if Pages is already enabled — that is fine.

## 12. Get the live URL
Run `gh repo view --json name,owner --jq '"https://"+.owner.login+".github.io/"+.name+"/"'` to construct the URL.

## 13. Report to the user
Return the live URL. Note that GitHub Pages can take **1–3 minutes** to publish after the first deployment. If the page shows a 404 immediately, tell the user to wait a moment and refresh.

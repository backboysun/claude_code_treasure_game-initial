Deploy this project to Vercel and return the live URL.

Follow these steps in order:

1. Run `npm run build` and confirm it succeeds. If it fails, report the error and stop.

2. Check if the Vercel CLI is installed by running `vercel --version`. If it is not installed, run `npm install -g vercel` to install it.

3. Check if the user is logged in to Vercel by running `vercel whoami`. If they are not logged in, tell them to run `vercel login` in their terminal and wait for them to confirm before continuing.

4. Deploy to Vercel production by running `vercel --prod --yes` from the project root. Pass `--yes` to skip interactive prompts and accept defaults.

5. Parse the deployment output to find the production URL (it will look like `https://<project>.vercel.app`).

6. Report the production URL to the user so they can open it in a browser.

# Claude Code — Project Documentation Prompt

## Use this prompt when the project is complete and ready to be fully documented.

---

We use a full automation pipeline for screenshots and documentation on this project. There is a `CLAUDE.md` file in the root — read it fully before doing anything. Once read, work through the following steps in order and do not skip any:

**Step 1 — Environment check**
Check if `capture.js`, `seed-demo-users.js`, `generate-readme.js`, and `package.json` exist in the project root. If any are missing, create them following the exact spec in `CLAUDE.md`. Check if `.env` exists — if not, create it from `.env.example` and ask me to fill in any missing values like DB password before continuing.

**Step 2 — Discover everything from source, do not assume**
- Find the router config file and extract every single route path and its page component name
- Find the backend route files and extract every single API endpoint — method, path, description, and whether auth is required — or fetch the OpenAPI JSON from the Swagger URL if available
- Find the correct dev server port from `vite.config.js` and the backend port from the backend config
- Find the login route and the exact form field selectors (name or id attributes) from the login component
- Find the Swagger UI URL from the backend config

**Step 3 — Update scripts**
Update `capture.js` with all the correct routes, ports, login selectors, and Swagger URL for this project. Update `seed-demo-users.js` to use the correct table names, column names, password hashing method, and role values for this project. Update `generate-readme.js` with the correct project name, tech stack, and any project-specific details.

**Step 4 — Seed the database**
Run `npm run seed`. Seed demo admin and demo user accounts. Also seed enough sample content so every page renders with realistic data in screenshots — no empty states. Report what was created and what already existed.

**Step 5 — Take all screenshots**
Make sure the dev server and backend are both running. Run `npm run capture`. This must capture every frontend page and every Swagger UI endpoint group. Report exactly which screenshots were saved and flag anything that failed.

**Step 6 — Generate the README**
Run `npm run generate-readme`. This generates the complete `README.md` including project overview, setup instructions, demo credentials, every frontend page with its screenshot embedded, and every API endpoint group with its Swagger screenshot and endpoint table embedded. Report how many pages and how many API endpoints were documented.

**Step 7 — Final report**
Tell me:
- How many frontend pages were screenshotted and documented
- How many API endpoints were documented across how many groups
- Any pages or endpoints that failed or were skipped and why
- The full path to the generated `README.md`

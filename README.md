# Dammy Plagiarism Checker

Works immediately in **demo mode** (sample results). To go live:

1. Sign up at copyleaks.com, open the API dashboard, copy your account email and API key.
2. Put this folder in a GitHub repo and import it in Netlify (or run `netlify deploy --prod`).
   Drag-and-drop deploys do not build functions, so use one of these.
3. In Netlify > Site configuration > Environment variables add:
   - `COPYLEAKS_EMAIL` and `COPYLEAKS_API_KEY`
   - `WEBHOOK_SECRET` (any long random string)
   - `COPYLEAKS_SANDBOX` = `true` while testing (free, returns sample results); remove it to go live.
4. Redeploy. Users now get real scans, and Download PDF saves the report.

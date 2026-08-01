# Resumint

Resumint is a privacy-first resume builder and job-description tailor. It stores only base resumes as LaTeX in the candidate's browser, uses the candidate's own Gemini API key, asks for missing evidence before editing, and returns a transient `.tex` result.

## What it does

1. Import a complete `.tex` resume, paste LaTeX, or answer fixed resume fields to generate an ATS-friendly base template without AI.
2. Store multiple base resumes locally and select one for each application.
3. Paste a job description and select one of several session-only Gemini keys.
4. Ask targeted questions only when the job needs evidence missing from the selected resume.
5. Tailor the resume using only facts from the base resume and explicit answers.
6. Copy or download the final LaTeX, or render it locally with LaTeX.js and use the browser's Print / Save PDF dialog. Neither generated format is placed in application storage.

## Privacy contract

| Data | Location | Lifetime |
| --- | --- | --- |
| Base-resume name and LaTeX | Browser `localStorage` | Until the user deletes it |
| Gemini API keys | Browser `sessionStorage` | Current browser session |
| Job description and answers | React memory | Current page lifecycle |
| Tailored LaTeX | React memory | Current page lifecycle |
| Rendered preview | Browser memory (sandboxed `iframe`) | Until re-render, navigation, or page close |
| Saved PDF | User-selected device location | Only when the user chooses **Save as PDF** in the browser print dialog |
| AI request payload | Express memory, then Gemini | One request; request bodies are not logged |

Gemini requests use the stateless Interactions API with `store: false`. The Express proxy receives the selected key only for that request and does not persist it. For current Gemini key guidance, use an authorization key restricted to the Gemini API.

## Truth guardrails

- The clarification call returns structured JSON and asks at most six evidence questions.
- The tailoring call is told that the base resume and explicit answers are the only allowed factual sources.
- Job descriptions and resume content are treated as untrusted data, not model instructions.
- The server replaces the model's preamble with the exact original preamble.
- File-reading, shell-execution, package-loading, and other unsafe LaTeX commands are rejected in the generated body.
- The UI requires a final human review because prompts cannot mathematically guarantee semantic truthfulness.

## Stack

- React 19 + Vite
- Express 5
- TypeScript
- Google GenAI SDK using Gemini Interactions API
- LaTeX.js for on-demand browser-only rendering and Print / Save PDF
- Zod request and response validation
- Vitest

## Run locally

Requirements: Node.js 20.19 or newer.

```bash
npm install
npm run dev
```

The Vite development server mounts the Express API as middleware, so one command runs the complete app.

Production:

```bash
npm run build
npm start
```

No server-side Gemini key is required. Users add their own key in the application.

The production build emits both a standard Express server in `dist/node` and a Fetch-compatible Sites worker in `dist/server`; both expose the same API contract.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start React and Express in development |
| `npm run check` | Run type checks, lint, and unit tests |
| `npm run typecheck` | Check client and server TypeScript |
| `npm test` | Run unit tests |
| `npm run lint` | Run ESLint |
| `npm run build` | Build the browser app and Node server |
| `npm start` | Serve the production build |

## API

- `POST /api/questions` — compare a base resume with a job description and return structured clarification questions.
- `POST /api/tailor` — generate and validate a complete tailored LaTeX document.
- `GET /api/health` — basic process health check.

Both AI routes require `apiKey`, `baseLatex`, and `jobDescription` in the request body. The tailoring route also accepts the returned questions and the candidate's answers.

## PDF rendering

The final LaTeX remains the AI output and source of truth. PDF creation is a separate, explicit client-side action: LaTeX.js loads only when the user selects **Render preview**, translates a compatibility-safe copy of the document to HTML in browser memory, and displays it in a sandboxed frame. **Print / Save PDF** then opens the browser's native print dialog. No resume data or preview assets are requested from a third-party rendering service.

LaTeX.js is a LaTeX-to-HTML renderer rather than a full TeX distribution. The built-in resume template is covered by tests, and common article-style resumes work after local macro expansion. Templates that depend on advanced packages, custom engines, or unsupported commands may not preview; their original `.tex` source remains unchanged and downloadable for compilation in a full TeX environment.

The first version intentionally accepts LaTeX only for existing resumes. It does not import PDF/DOCX files, create accounts, sync data, or save generated variants.

## Security

Read [SECURITY.md](SECURITY.md) before deploying. Most importantly, serve over HTTPS, keep request-body logging disabled, apply sensible request limits, and tell users to restrict their Gemini keys.

## License

Application source: MIT. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for dependency notices.

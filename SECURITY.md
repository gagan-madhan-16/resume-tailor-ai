# Security policy

## Data-handling guarantees

- Base resumes are stored only in browser `localStorage` as LaTeX plus minimal library metadata.
- Gemini keys are stored only in browser `sessionStorage` and sent in the request body to the same-origin Express API.
- Job descriptions, clarification answers, and tailored resumes are never intentionally written to browser storage, a database, a file, or an application log.
- LaTeX.js previews exist only as an in-memory, sandboxed `iframe` document until the user re-renders, navigates, or closes the page.
- The preview frame uses a restrictive Content Security Policy and does not request scripts, fonts, images, packages, or resume data from a remote rendering service.
- A PDF is created only through the browser's native Print / Save PDF dialog and is saved only to a location the user chooses.
- Gemini Interactions API calls set `store: false`.
- API responses use `Cache-Control: no-store`.

## Deployment requirements

1. Serve the application over HTTPS.
2. Do not add request-body logging, session replay, analytics capture, or error reporting that records API bodies.
3. Redact `apiKey`, `baseLatex`, `jobDescription`, `answers`, and `latex` from observability tooling.
4. Keep the existing body-size limits and same-origin API design.
5. Tell users to create a Gemini authorization key restricted to the Gemini API and revoke any exposed key.
6. Review and update the default Gemini model as model availability changes.
7. Keep LaTeX.js pinned through `package-lock.json`, review its release notes when upgrading, and keep the preview frame's sandbox and Content Security Policy intact.

## Important limitation

The application uses strict prompts, structured clarification output, exact preamble restoration, and LaTeX command checks. These controls reduce unsupported claims but cannot prove that every semantic statement is true. Candidates must review the final result before use.

## Reporting a vulnerability

Open a private security advisory in the repository. Do not include real resumes, job descriptions, or API keys in a report.

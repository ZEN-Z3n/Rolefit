# Rolefit

**[Open the résumé editor →](https://zen-z3n.github.io/Rolefit/)** · [Download the project for Windows](https://github.com/ZEN-Z3n/Rolefit/archive/refs/heads/main.zip) · [Template references](SOURCES.md)

Match your résumé to a job description, check which skills have evidence, and export a clean application. No account or installation is needed for the web editor.

![Rolefit editor with fictional sample data and a live A4 résumé](preview.png)

## Start with your own résumé

1. Click **Import résumé** to load a text-based PDF, DOCX, TXT or Markdown file. You can also click **Clear example** and paste your text.
2. Paste the job description. In **Analysis → Compare job evidence**, check where each requirement appears. Add examples only when they reflect work you actually did.
3. Pick one of ten **Templates**. Use **Layout** to tune spacing, font size and section order. On a phone, tap **Preview** to see the page.
4. Use **Quick polish** for instant edits, or choose **Tailor with AI**. Check the original and proposed wording. Only selected edits are applied.
5. **Export** as PDF, DOCX or TXT. For PDF, choose Save as PDF in the print dialog, A4, 100% scale, no margins and no headers or footers. Choose **Save → Download JSON** to keep an editable backup, including the job description.

## Choose how to edit

| Option | Requirements | What it does |
| --- | --- | --- |
| Web editor and Quick polish | A modern browser | Import, edit, prioritize existing skills, check job terms, preview and export. |
| Browser AI | WebGPU, enough GPU memory and a one-time model download per browser cache | Choose Qwen3 0.6B, 1.7B, 4B or 8B. Try the smallest model first. |
| Desktop AI | Python 3.11+, Ollama and a downloaded text model | Run the local edition, including Qwen3 8B, without a website or internet connection after setup. |

The hosted editor runs on your device. WebLLM downloads model data separately from Ollama. Browser storage limits, GPU support and network policies vary. The editor and Quick polish work without AI.

## What the estimate measures

The local rubric assigns up to 50 points for matched job terms, 20 for examples in context, 18 for contact and section structure, and 12 for bullet quality. Review auto-detected terms before interpreting the result. A wording change can leave the score unchanged. Employers use different criteria and the estimate cannot predict an interview.

Check every suggestion. Rolefit detects some changes to figures, tools and scope, including dropped plus signs and swapped measurements. A failed check locks the proposal until corrected. Where available, **Retry this line with original numbers** asks the model to rewrite only the original statement.

## Privacy and limits

- The editor processes files, job text and exports in your browser. There is no résumé upload endpoint, sign-in or analytics script.
- GitHub Pages serves the app. Optional AI loads the WebLLM runtime from jsDelivr and model assets from GitHub and Hugging Face. These hosts receive normal network requests. Rolefit runs inference locally. In the web version each rewrite uses one résumé statement and only the job terms already found in that statement. The full job description stays out of the model prompt.
- Browser drafts are unencrypted and share the GitHub Pages origin with other projects under this account. Keep JSON backups private and avoid saving browser drafts on shared computers. Closing the tab discards unsaved work.
- The editor targets English résumés. Imports support files up to 10 MB and PDFs up to 15 pages. Scans require OCR. Inspect reading order, line breaks and contact details after importing.
- When reporting a bug, use fictional examples. Never post a personal résumé, JSON backup or private job description in an issue.

## Desktop edition

Extract the **entire** project. Keep `docs` and `desktop` next to each other. Open [desktop/START.cmd](desktop/START.cmd) on Windows or run `python desktop/studio.py` from the project root. See [the setup guide](desktop/README.md) for offline AI.

## Development

The static web app is served from `docs/` on the main branch. No build step is needed.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [localhost](http://127.0.0.1:8000/). Run the scoring and review tests with `node tests/core.cjs`. Both editions share the template, parser, scoring and review code in [core.js](docs/core.js).

## Dependencies

[PDF.js](https://github.com/mozilla/pdf.js) 5.6.205 ([Apache 2.0](docs/vendor/PDFjs-LICENSE.txt)), [JSZip](https://github.com/Stuk/jszip) 3.10.1 ([MIT](docs/vendor/JSZip-LICENSE.md)), [pypdf](https://github.com/py-pdf/pypdf) 6.21.4 ([license](desktop/PYPDF-LICENSE.txt)) and optional [WebLLM](https://github.com/mlc-ai/web-llm) 0.2.89. Model weights are downloaded separately and remain subject to their respective terms.

# Rolefit desktop

1. Download the project from GitHub and select **Extract All**. Keep the `desktop` and `docs` folders together.
2. Install [Python 3.11 or newer](https://www.python.org/downloads/) if needed. Double-click **START.cmd** on Windows. On macOS or Linux run `python3 desktop/studio.py` from the project root.
3. Keep the terminal open. If the browser does not open, copy the local address printed by the launcher. If the usual address is busy, the launcher selects a free port.
4. Use **Quick polish** immediately. For AI, install [Ollama](https://ollama.com/download) and download a model once with `ollama pull qwen3:8b`. The model takes roughly 5.2 GB of disk space. Alternatively run **REPAIR-QWEN.cmd** on Windows and confirm the download. Use a smaller installed model if memory is limited.
5. Restart Rolefit or refresh models. The desktop app starts its own loopback-only Ollama process with cloud features disabled. The Python PDF reader ships in `pdf-reader.zip` and requires no separate pip install.
6. To move between the website and desktop, use **Save → Download JSON** followed by **My drafts → Open JSON**. Drafts include résumé and job text. Review all details before export.
7. When finished, save your draft, then use **Help → Exit studio**.

**Hinglish quick start**  
Poora ZIP extract karo. Dono folders saath rakho. **desktop** folder mein **START.cmd** kholo. Model pehle se installed hai to dobara download karne ki zaroorat nahi hai. Web version aur desktop ke drafts alag hain. Transfer ke liye JSON backup use karo.

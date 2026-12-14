/* Perry Qiu — ePortfolio scripts (vanilla JS, no dependencies) */
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Hero terminal: replay the static lines as typing ---------- */
  const term = document.querySelector("[data-terminal]");
  if (term && !reduceMotion) {
    const lines = [...term.querySelectorAll(".line")];
    const caret = document.createElement("span");
    caret.className = "caret";
    lines.forEach(l => (l.style.display = "none"));

    const sleep = ms => new Promise(r => setTimeout(r, ms));
    (async () => {
      await sleep(350);
      for (const line of lines) {
        line.style.display = "";
        const cmd = line.querySelector(".cmd");
        if (cmd) {
          const full = cmd.textContent;
          cmd.textContent = "";
          cmd.after(caret);
          for (const ch of full) {
            cmd.textContent += ch;
            await sleep(28 + Math.random() * 40);
          }
          await sleep(260);
        } else {
          await sleep(70);
        }
      }
      term.querySelector(".line:last-child")?.appendChild(caret);
    })();
  }

  /* ---------- Lightweight Java / TS syntax highlighter ---------- */
  const KW = "abstract|boolean|break|case|catch|class|const|continue|default|do|double|else|enum|export|extends|final|finally|for|if|implements|import|instanceof|int|interface|let|long|new|null|package|private|protected|public|return|static|super|switch|this|throw|throws|true|false|try|var|void|while|record|yield|async|await|function|readonly";
  const TOKEN = new RegExp(
    String.raw`(\/\/.*$|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(@\w+)|\b(${KW})\b|\b([A-Z][A-Za-z0-9_]*)\b|\b(\d+(?:\.\d+)?)\b`,
    "gm"
  );
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  document.querySelectorAll("pre.code code").forEach(el => {
    const src = el.textContent;
    let out = "", last = 0, m;
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(src))) {
      out += esc(src.slice(last, m.index));
      const cls = m[1] ? "com" : m[2] ? "str" : m[3] ? "ann" : m[4] ? "kw" : m[5] ? "type" : "num";
      out += `<span class="tok-${cls}">${esc(m[0])}</span>`;
      last = TOKEN.lastIndex;
    }
    el.innerHTML = out + esc(src.slice(last));
  });

  /* ---------- Active link highlighting (top nav on home, TOC on artifacts) ---------- */
  const watch = (links, attr = "href") => {
    const map = new Map();
    links.forEach(a => {
      const id = a.getAttribute(attr).split("#")[1];
      const target = id && document.getElementById(id);
      if (target) map.set(target, a);
    });
    if (!map.size) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          links.forEach(l => l.classList.remove("active"));
          map.get(e.target)?.classList.add("active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    map.forEach((_, t) => io.observe(t));
  };
  watch([...document.querySelectorAll(".nav-links a[href^='#'], .nav-links a[href*='index.html#']")]);
  watch([...document.querySelectorAll(".toc a")]);

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(el => el.classList.add("in"));
  } else {
    const rio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(el => rio.observe(el));
  }

  /* ---------- Annotation word counter (helps hit the ~250-word target) ---------- */
  const counter = document.querySelector("[data-wordcount]");
  if (counter) {
    const text = [...document.querySelectorAll("[data-annotation] p, [data-annotation] li")]
      .filter(el => !el.classList.contains("todo"))
      .map(el => el.textContent).join(" ");
    const n = (text.match(/\b[\w'’-]+\b/g) || []).length;
    counter.textContent = `annotation: ${n} words · target ≈ 250`;
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(el => (el.textContent = new Date().getFullYear()));

  /* ---------- Print button ---------- */
  document.querySelectorAll("[data-print]").forEach(b => b.addEventListener("click", () => window.print()));
})();

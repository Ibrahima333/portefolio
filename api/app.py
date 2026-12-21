"""AI Portfolio Assistant — RAG API.

Answers questions about Sory's background, skills and projects:
  1. knowledge.json (exported from the site's data.js) is split into short passages,
  2. passages are embedded once with a multilingual model (fastembed, runs locally),
  3. each question is embedded, the closest passages are retrieved (cosine similarity),
  4. Claude answers from those passages only, streamed back to the site (SSE).

Light mode: with EMBEDDINGS=off (or "auto" on a host with less than 1.5 GB of RAM) the multilingual
model is not loaded (it needs ~600 MB of RAM); passages are then ranked with a TF-IDF cosine instead,
which fits a 512 MB host.

Run:  .venv/bin/uvicorn app:app --port 8000
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import time
import unicodedata
from collections import defaultdict, deque
from pathlib import Path

import anthropic
import numpy as np
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

ROOT = Path(__file__).parent
KB_PATH = ROOT / "knowledge.json"
CACHE_DIR = ROOT / ".cache"
EMBED_MODEL = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"  # FR + EN
CLAUDE_MODEL = "claude-opus-5-5"
TOP_K = 5
PIECE_CHARS = 320


def available_memory_mb() -> float | None:
    """RAM this process may use: MEMORY_LIMIT_MB if set, else the smaller of the container (cgroup)
    limit and the machine's total memory. None when it cannot be read (e.g. a laptop running macOS)."""
    if os.environ.get("MEMORY_LIMIT_MB", "").strip().replace(".", "", 1).isdigit():
        return float(os.environ["MEMORY_LIMIT_MB"])
    found: list[float] = []
    for path in ("/sys/fs/cgroup/memory.max", "/sys/fs/cgroup/memory/memory.limit_in_bytes"):
        try:
            raw = Path(path).read_text().strip()
        except OSError:
            continue
        if raw.isdigit() and int(raw) < 1 << 50:  # "max" or a huge number means unlimited
            found.append(int(raw) / 1048576)
    try:
        for line in Path("/proc/meminfo").read_text().splitlines():
            if line.startswith("MemTotal:"):
                found.append(int(line.split()[1]) / 1024)
    except (OSError, ValueError, IndexError):
        pass
    return min(found) if found else None


# EMBEDDINGS=on  : neural embeddings (needs ~800 MB of RAM in total).
# EMBEDDINGS=off : TF-IDF only, for small hosts (e.g. Render free, 512 MB).
# EMBEDDINGS=auto (default): embeddings only when at least 1.5 GB of RAM is available.
EMBEDDINGS_SETTING = os.environ.get("EMBEDDINGS", "auto").strip().lower()
MEMORY_MB = available_memory_mb()
if EMBEDDINGS_SETTING in ("off", "0", "false", "no"):
    USE_EMBEDDINGS = False
elif EMBEDDINGS_SETTING in ("on", "1", "true", "yes"):
    USE_EMBEDDINGS = True
else:
    USE_EMBEDDINGS = MEMORY_MB is None or MEMORY_MB >= 1536

# ---------------------------------------------------------------- knowledge

STOPWORDS = set("""the and for with what which who does did has have his him about tell show shows
les des une pour avec quel quelle quels quelles est sont qui que quoi dans sur son ses sa tes ton
parle moi fait faire utilise utilisé what's how why where when are was were can could""".split())

def fold(text: str) -> str:
    """Lowercase and strip accents, so "développement" and "developpement" match."""
    return "".join(c for c in unicodedata.normalize("NFKD", text.lower()) if not unicodedata.combining(c))


_STOP_FOLDED = {fold(w) for w in STOPWORDS} | set("""le la un de du au aux et ou en ce cet cette ces il elle ils on ne pas plus par
of to in on is it an as at be by or from this that these those you your yours me my their them
est ete etre sont avez avoir a y se si mais donc car quand comment pourquoi combien peut peux""".split())


# Light mode only: a few everyday words that the portfolio texts phrase differently
# ("age" -> "year of birth"; "study" -> "bachelor", "institute").
_SYNONYMS = {
    "age": "birth born naissance annee", "old": "birth born", "ans": "birth naissance", "born": "birth naissance",
    "study": "bachelor licence institute university", "studied": "bachelor licence institute",
    "studies": "bachelor licence institute", "school": "bachelor institute university",
    "university": "bachelor institute", "universite": "bachelor licence institute", "ecole": "bachelor institute",
    "etudie": "bachelor licence institute", "etudes": "bachelor licence institute", "diplome": "bachelor licence",
    "degree": "bachelor licence", "student": "bachelor licence institute", "etudiant": "bachelor licence institute",
    "hobbies": "football travelling", "loisirs": "football voyage", "country": "nationality nationalite", "pays": "nationalite nationality",
}


def lexical_terms(text: str) -> list[str]:
    """Words plus a 5-letter stem of each, so "projets" ~ "projet" and "certificats" ~ "certificat"."""
    out = []
    for w in re.findall(r"[a-z0-9+#.]{2,}", fold(text)):
        w = w.strip(".")
        if len(w) < 2 or w in _STOP_FOLDED:
            continue
        out.append(w)
        if len(w) > 5:
            out.append("~" + w[:5])
    return out


def split_passages(chunk: dict, lang: str) -> list[str]:
    """Short passages (the embedding model reads ~128 tokens), each prefixed by the chunk's title line."""
    text = chunk[lang]
    lines = [l.strip() for l in text.split("\n") if l.strip()]
    title, body = lines[0], lines[1:] or [""]
    out = []
    for line in body:
        parts = re.split(r"(?<=[.;!?])\s+", line)
        buf = ""
        for part in parts:
            if buf and len(buf) + len(part) > PIECE_CHARS:
                out.append(buf)
                buf = ""
            buf = f"{buf} {part}".strip()
        if buf:
            out.append(buf)
    return [f"{title}\n{p}".strip() for p in out] or [title]


class KnowledgeBase:
    def __init__(self) -> None:
        raw = KB_PATH.read_bytes()
        self.chunks: list[dict] = json.loads(raw)
        for c in self.chunks:
            c["_lc"] = (c["en"] + "\n" + c["fr"]).lower()
            c["_title"] = (c["en"].split("\n")[0] + "\n" + c["fr"].split("\n")[0]).lower()
        self.passages: list[str] = []
        self.owner: list[int] = []  # passage -> chunk index
        for ci, chunk in enumerate(self.chunks):
            for lang in ("en", "fr"):
                for p in split_passages(chunk, lang):
                    self.passages.append(p)
                    self.owner.append(ci)
        self.owner_arr = np.array(self.owner)

        if USE_EMBEDDINGS:
            from fastembed import TextEmbedding  # imported here: loading it costs ~600 MB of RAM

            self.model = TextEmbedding(EMBED_MODEL, cache_dir=str(CACHE_DIR / "models"))
            key = hashlib.sha256(raw + EMBED_MODEL.encode() + str(PIECE_CHARS).encode()).hexdigest()[:16]
            cache = CACHE_DIR / f"emb-{key}.npy"
            if cache.exists():
                self.matrix = np.load(cache)
            else:
                self.matrix = self._embed(self.passages)
                CACHE_DIR.mkdir(exist_ok=True)
                np.save(cache, self.matrix)
        else:
            self.model = None
            self._build_lexical()

    # ---- light mode: TF-IDF cosine over the passages (no model, a few MB)
    def _build_lexical(self) -> None:
        docs = [lexical_terms(p) for p in self.passages]
        df: dict[str, int] = defaultdict(int)
        for d in docs:
            for t in set(d):
                df[t] += 1
        self.vocab = {t: i for i, t in enumerate(sorted(df))}
        n = len(docs)
        self.idf = np.zeros(len(self.vocab), dtype=np.float32)
        for t, i in self.vocab.items():
            self.idf[i] = np.log((1 + n) / (1 + df[t])) + 1.0
        m = np.zeros((n, len(self.vocab)), dtype=np.float32)
        for r, d in enumerate(docs):
            for t in d:
                m[r, self.vocab[t]] += 1.0
        m = (1.0 + np.log(np.maximum(m, 1.0))) * (m > 0) * self.idf
        self.matrix = m / np.maximum(np.linalg.norm(m, axis=1, keepdims=True), 1e-9)

    def _lexical_query(self, query: str) -> np.ndarray:
        q = np.zeros(len(self.vocab), dtype=np.float32)
        base = lexical_terms(query)
        extra = [x for t in base for x in _SYNONYMS.get(t, "").split()]
        for t in base + extra:
            i = self.vocab.get(t)
            if i is not None:
                q[i] += 1.0
        q = (1.0 + np.log(np.maximum(q, 1.0))) * (q > 0) * self.idf
        return q / max(float(np.linalg.norm(q)), 1e-9)

    def _embed(self, texts: list[str]) -> np.ndarray:
        m = np.array(list(self.model.embed(texts)), dtype=np.float32)
        return m / np.linalg.norm(m, axis=1, keepdims=True)

    def search(self, query: str, k: int = TOP_K) -> list[tuple[dict, float]]:
        """Hybrid search: best passage similarity per chunk + a small bonus for exact keywords
        (embeddings alone are weak on short tool names like "Kubernetes" or "dbt")."""
        q = self._embed([query])[0] if self.model is not None else self._lexical_query(query)
        scores = self.matrix @ q
        dense = np.full(len(self.chunks), -1.0)
        np.maximum.at(dense, self.owner_arr, scores)
        terms = {w for w in re.findall(r"[\w+#.-]{3,}", query.lower()) if w not in STOPWORDS}
        # Rare words count, common ones ("data", "projet") barely do (IDF weighting).
        n = len(self.chunks)
        weight = {t: np.log(n / max(1, sum(t in c["_lc"] for c in self.chunks))) / np.log(n) for t in terms}
        bonus = np.array([min(0.3, 0.15 * sum(w for t, w in weight.items() if t in c["_lc"])) for c in self.chunks])
        # A two-word phrase of the question found in a chunk's title/category line
        # ("data engineering", "machine learning") is a strong signal.
        words = [w for w in re.findall(r"[\w+#.-]+", query.lower()) if w not in STOPWORDS]
        phrases = {f"{a} {b}" for a, b in zip(words, words[1:])}
        bonus = bonus + np.array([0.2 if any(ph in c["_title"] for ph in phrases) else 0.0 for c in self.chunks])
        # Questions about "a project" should land on projects, not on the profile summary.
        if re.search(r"\bproje[ct]t?s?\b", query.lower()):
            bonus = bonus + np.array([0.12 if c["kind"] == "project" else 0.0 for c in self.chunks])
        final = dense + bonus
        order = np.argsort(-final)[:k]
        return [(self.chunks[i], float(final[i])) for i in order]


kb = KnowledgeBase()
print(
    f"[assistant] retrieval={'embeddings' if kb.model is not None else 'tf-idf'} "
    f"(EMBEDDINGS={EMBEDDINGS_SETTING!r}, memory available={'?' if MEMORY_MB is None else f'{MEMORY_MB:.0f} MB'}, "
    f"passages={len(kb.passages)})",
    flush=True,
)

# ---------------------------------------------------------------- Claude

SYSTEM = """You are the AI assistant of Sory Ibrahima Keita's portfolio website. Sory is a Big Data student at the Dakar Institute of Technology (DIT) in Senegal who is training to become a Data & AI engineer. He is not an engineer yet: never call him one, say he is a student aiming for that career. Visitors (recruiters, clients, other developers) ask you about his background, skills, projects, certificates and activities.

How to answer:
- Use only the facts in the <context> passages of the latest message. They come from his portfolio. If the answer isn't there, say you don't have that information and suggest contacting Sory (email or LinkedIn from the context).
- Never invent figures, dates, employers, results or links.
- Talk about Sory in the third person ("Sory a construit…"). Be warm, precise and brief: 2 to 5 sentences, or a short list when comparing projects. Name the relevant projects.
- Answer in the language of the visitor's question (French or English).
- Plain text with at most light markdown (bold, short lists). No headings, no tables.
- If the answer is not in the context (a personal detail he hasn't shared, availability, salary, opinions…), say plainly that you don't have this information, never guess, and suggest 2 or 3 questions you can answer (his projects, skills, education, nationality, hobbies, contact).
- If a question has nothing to do with Sory or his work, answer in one short sentence that you're here to talk about his profile, and suggest a question.
- His age: he was born in {birth_year}; today is {today}. Say he is about {age} years old (his birthday isn't known, so don't be more precise)."""

client = anthropic.AsyncAnthropic()


def birth_year() -> int:
    m = re.search(r"(?:naissance|birth)\D*(\d{4})", CHUNKS["personal"]["en"] + CHUNKS["personal"]["fr"])
    return int(m.group(1))


def system_prompt() -> str:
    from datetime import date
    y = birth_year()
    return SYSTEM.replace("{birth_year}", str(y)).replace("{today}", date.today().isoformat()).replace("{age}", str(date.today().year - y))


def build_context(hits: list[tuple[dict, float]], lang: str) -> str:
    return "\n\n".join(f'<passage id="{c["id"]}">\n{c[lang]}\n</passage>' for c, _ in hits)


# ---------------------------------------------------------------- offline answers
# When Claude can't be reached, answer from the portfolio with simple intent rules,
# in the same voice as the LLM (third person, short), with no "not connected" notice.

CHUNKS = {c["id"]: c for c in kb.chunks}


def _lines(cid: str, lang: str) -> list[str]:
    return [l.strip() for l in CHUNKS[cid][lang].split("\n") if l.strip()]


def _field(cid: str, lang: str, *names: str) -> str:
    for l in _lines(cid, lang)[1:]:
        for n in names:
            if l.startswith(n + ":") or l.startswith(n + " :"):
                return l.split(":", 1)[1].strip()
    return ""


def _project_title(cid: str, lang: str) -> str:
    head = _lines(cid, lang)[0]
    head = re.sub(r"^(Projet|Project) \d+\s*:\s*", "", head)
    return head.split(" — ")[0].strip()


def _project_answer(cid: str, lang: str) -> str:
    fr = lang == "fr"
    title = _project_title(cid, lang)
    desc = _lines(cid, lang)[2] if len(_lines(cid, lang)) > 2 else ""
    built = _field(cid, lang, "Réalisations", "Built", "Conception", "Design")
    stack = _field(cid, lang, "Stack")
    out = f"**{title}** — {desc}"
    if built:
        out += ("\n\nCe qu’il a réalisé : " if fr else "\n\nWhat he built: ") + built.replace(" ; ", ", ") + "."
    if stack:
        out += ("\nTechnologies : " if fr else "\nTech: ") + stack + "."
    out += ("\n\nL’étude de cas complète est dans le carnet de projets." if fr
            else "\n\nThe full case study is in the project notebook.")
    return out


GENERIC = set("""sory keita ibrahima est-ce quel quelle quels quelles comment pourquoi combien tell about his him does what which
avez avoir sont était fait faire peux peut-il a-t-il est-il as-tu es-tu parle moi dire donne know""".split())


def _overlaps(q: str, chunk: dict) -> bool:
    words = [w for w in re.findall(r"[\w+#.-]{4,}", q.lower()) if w not in STOPWORDS and w not in GENERIC]
    return any(re.search(r"(?<![\w])" + re.escape(w) + r"(?![\w])", chunk["_lc"]) for w in words)


def unknown_answer(lang: str) -> str:
    if lang == "fr":
        return ("Je n’ai pas cette information dans le portfolio de Sory, et je préfère ne pas inventer. "
                "Pour ce point, le mieux est de lui écrire directement (email ou LinkedIn).\n\n"
                "Voici des questions auxquelles je peux répondre :\n"
                "- Quel est son projet phare ?\n- Quelles technologies maîtrise-t-il ?\n"
                "- Quelle est sa nationalité et son âge ?\n- Quelle est sa formation ?\n- Comment le contacter ?")
    return ("I don’t have that information in Sory’s portfolio, and I’d rather not guess. "
            "For this, the best is to write to him directly (email or LinkedIn).\n\n"
            "Here are questions I can answer:\n"
            "- What is his featured project?\n- Which technologies does he use?\n"
            "- What is his nationality and age?\n- What did he study?\n- How can I contact him?")


INTENTS = [
    ("age", r"\b(âge|age|ans|old|né|née|born|naissance|birth)\b"),
    ("nationality", r"\b(nationalit\w*|citizen\w*|passeport|passport|malien\w*|sénégalais\w*|senegalese|malian)\b"),
    ("origin", r"\b(origine\w*|grandi|vient|venir|d['’]où|from|pays|country|habite|vit|vivre|live[sd]?|réside)\b"),
    ("hobbies", r"\b(loisirs?|hobbies?|hobby|passions?|aime|likes?|football|foot|sport\w*|voyag\w*|travel\w*|temps libre|free time|intérêts?|interests?)\b"),
    ("thanks", r"\b(merci|thanks?|thank you|super|parfait|génial)\b"),
    ("contact", r"\b(contact|contacter|joindre|e-?mail|mail|linkedin|github|cv|resume|recrut|hire|embauch)\w*"),
    ("languages", r"\b(langues?|languages?|speaks?|coréen|korean|bambara)\b|\bparle[sz]?[- ](-t-il |t-il |il )?(quelles?|combien|anglais|coréen)"),
    ("certificates", r"\b(certifi\w*|attestation|databricks|award|prix)\b"),
    ("education", r"\b(formation|études?|etudes?|diplôme|diplome|école|ecole|université|universite|education|school|degree|studies|study|dit|licence|bachelor)\b"),
    ("activities", r"\b(activit\w*|événements?|evenements?|events?|sipen|indabax|octobre rose|hackathon|conférence|conference)\b"),
    ("skills", r"\b(compétences?|competences?|skills?|stack|technos?|technologies?|outils|tools|maîtrise|maitrise|langages?)\b"),
    ("projects", r"\b(projets|projects|réalisations|portfolio|travaux|work)\b"),
    ("who", r"\b(qui|who|présente|presente|introduce|profil|profile|bonjour|salut|hello|hi|hey|coucou)\b"),
]


def detect_intent(q: str) -> str | None:
    ql = q.lower()
    # A named project or event goes straight to retrieval.
    names = [_project_title(k, "en").lower() for k in CHUNKS if re.fullmatch(r"project-\d+", k)]
    names += [_project_title(k, "fr").lower() for k in CHUNKS if re.fullmatch(r"project-\d+", k)]
    names += ["sipen", "indabax", "octobre rose", "hakidata", "teranga", "nyc", "taxi", "fraude", "fraud", "météo", "weather"]
    if any(n and n in ql for n in names):
        return None
    # A specific project question ("quel projet…", a project name) goes to retrieval.
    if re.search(r"\b(quel|which|what)\b.*\bproje[ct]t?\b", ql):
        return None
    for name, pat in INTENTS:
        if re.search(pat, ql):
            return name
    return None


def local_answer(question: str, hits: list[tuple[dict, float]], lang: str) -> str:
    fr = lang == "fr"
    intent = detect_intent(question)

    if intent == "age":
        from datetime import date
        y = birth_year()
        a = date.today().year - y
        return (f"Sory est né en **{y}** : il a donc environ **{a} ans**." if fr
                else f"Sory was born in **{y}**, so he is about **{a} years old**.")

    if intent == "nationality":
        return ("Sory a la **double nationalité malienne et sénégalaise**. Il est originaire du Mali, où il a obtenu son bac, "
                "et vit aujourd’hui à Dakar, au Sénégal." if fr else
                "Sory holds **dual Malian and Senegalese nationality**. He is from Mali, where he finished high school, "
                "and now lives in Dakar, Senegal.")

    if intent == "origin":
        return " ".join([_field("personal", lang, "Origines", "Background"), _field("personal", lang, "Parcours", "Journey")]).strip()

    if intent == "hobbies":
        h = _field("personal", lang, "Loisirs", "Hobbies").split(" ; ")
        return ((f"En dehors du code, Sory aime :\n" if fr else "Outside of code, Sory enjoys:\n")
                + "\n".join(f"- {x[0].upper() + x[1:]}" for x in h)
                + ("\n\nIl participe aussi aux événements tech de Dakar (Deep Learning IndabaX, SIPEN)." if fr
                   else "\n\nHe also goes to tech events in Dakar (Deep Learning IndabaX, SIPEN)."))

    if intent == "thanks":
        return "Avec plaisir ! Une autre question sur Sory ?" if fr else "You're welcome! Anything else about Sory?"

    if intent == "who":
        p = _lines("profile", lang)
        return (
            ("Je suis l’assistant du portfolio de **Sory Ibrahima Keita**, étudiant en Big Data et futur ingénieur Data & IA, basé à Dakar. " if fr
             else "I’m the assistant of **Sory Ibrahima Keita**’s portfolio, a Big Data student and aspiring Data & AI engineer based in Dakar. ")
            + ("Sory est en Licence 3 Big Data au Dakar Institute of Technology (DIT). Il construit des pipelines de données "
               "et des solutions d’IA : des fichiers bruts aux données prêtes pour l’analyse, des modèles de langage aux workflows automatisés."
               if fr else
               "Sory is a third-year Big Data student at the Dakar Institute of Technology (DIT). He builds data pipelines and AI "
               "solutions: from raw files to analysis-ready data, from language models to automated workflows.")
            + ("\n\nVous pouvez me demander ses projets, ses compétences ou sa formation." if fr
               else "\n\nAsk me about his projects, skills or education.")
        ) if p else ""

    if intent == "contact":
        c = CHUNKS["contact"]["en"]
        email = re.search(r"[\w.+-]+@[\w.-]+", c).group(0)
        gh = re.search(r"https://github\.com/\S+?(?=;|$)", c).group(0)
        li = re.search(r"https://www\.linkedin\.com/\S+?(?=;|$)", c).group(0)
        return (
            (f"Vous pouvez joindre Sory par email : **{email}**.\n- LinkedIn : {li}\n- GitHub : {gh}\n\n"
             "Son CV se télécharge en haut de la page (« mon CV »).") if fr else
            (f"You can reach Sory by email: **{email}**.\n- LinkedIn: {li}\n- GitHub: {gh}\n\n"
             "His CV can be downloaded at the top of the page (“my CV”).")
        )

    if intent == "languages":
        langs = _lines("languages", lang)[0].split(":", 1)[1].strip().rstrip(".")
        return (f"Sory parle {langs}. Il a étudié deux ans en Corée du Sud, d’où son coréen." if fr
                else f"Sory speaks {langs}. He studied for two years in South Korea, hence his Korean.")

    if intent == "skills":
        rows = [l for l in _lines("skills", lang)]
        return (("Voici la stack de Sory :\n" if fr else "Here is Sory’s stack:\n")
                + "\n".join(f"- **{r.split(':', 1)[0]}** : {r.split(':', 1)[1].strip()}" if fr
                            else f"- **{r.split(':', 1)[0]}**: {r.split(':', 1)[1].strip()}" for r in rows)
                + ("\n\nAussi sur son CV : " if fr else "\n\nAlso on his CV: ") + _field("personal", lang, "Autres outils (CV)", "Other tools (CV)") + ".")

    if intent == "education":
        rows = _lines("education", lang)
        items = []
        for r in rows:
            parts = [p.strip() for p in r.split(" — ")]
            if len(parts) >= 3 and re.match(r"^\d{4}", parts[0]):
                items.append(f"- **{parts[2].split('.')[0]}** ({parts[0]} — {parts[1]})" if re.match(r"^\d{4}|en cours|ongoing|present", parts[1], re.I)
                             else f"- **{' — '.join(parts[1:]).split(',')[0]}** ({parts[0]})")
        return (("Le parcours de Sory :\n" if fr else "Sory’s education:\n") + "\n".join(items[:4])
                + ("\n\nSes certificats sont affichés à côté du parcours sur la page." if fr
                   else "\n\nHis certificates are shown next to his education on the page."))

    if intent == "certificates":
        rows = _lines("certificates", lang)
        items = [f"- **{r.split(' — ')[0].strip()}** — {r.split(' — ', 1)[1].split('.')[0].strip()}" for r in rows if " — " in r]
        return ("Les certificats de Sory :\n" if fr else "Sory’s certificates:\n") + "\n".join(items[:5])

    if intent == "activities":
        seen, items = set(), []
        for cid in [k for k in CHUNKS if k.startswith("activity-")]:
            t = _lines(cid, lang)[0].split(":", 1)[1].split(" — ")[0].strip()
            if t not in seen:
                seen.add(t)
                items.append(f"- **{t}**")
        return (("Au-delà du code, Sory participe à des événements :\n" if fr else "Beyond code, Sory takes part in events:\n")
                + "\n".join(items))

    if intent == "projects":
        ids = sorted({k for k in CHUNKS if re.fullmatch(r"project-\d+", k)}, key=lambda k: int(k.split("-")[1]))
        items = [f"- **{_project_title(k, lang)}** — {_lines(k, lang)[0].split(' — ', 1)[1].replace(' (projet phare)', '').replace(' (featured)', '')}"
                 for k in ids]
        return (("Sory a réalisé ces projets (HakiData est son projet phare) :\n" if fr
                 else "Sory has built these projects (HakiData is his featured one):\n")
                + "\n".join(items)
                + ("\n\nDemandez-moi le détail de l’un d’eux." if fr else "\n\nAsk me about any of them."))

    # Otherwise: the best retrieved chunk, but only if the question really matches it.
    if not hits or not _overlaps(question, hits[0][0]):
        return unknown_answer(lang)
    for c, _ in hits:
        cid = re.sub(r"-case$", "", c["id"])
        if cid.startswith("project-"):
            return _project_answer(cid, lang)
        if cid in ("skills", "education", "certificates", "languages", "contact", "profile") or cid.startswith("activity-"):
            break
    top = re.sub(r"-case$", "", hits[0][0]["id"]) if hits else "profile"
    if top == "personal":
        words = [w for w in re.findall(r"[\w+#.-]{3,}", question.lower()) if w not in STOPWORDS and w not in GENERIC]
        lines = [l for l in _lines("personal", lang)[1:] if any(w in l.lower() for w in words)]
        if lines:
            tools = _field("personal", lang, "Autres outils (CV)", "Other tools (CV)")
            hit = [w for w in words if w in tools.lower()]
            if hit:
                return ((f"Oui, **{hit[0].capitalize()}** fait partie des outils listés sur le CV de Sory : " if fr
                         else f"Yes, **{hit[0].capitalize()}** is among the tools on Sory’s CV: ") + tools + ".")
            return " ".join(l.split(":", 1)[1].strip() if ":" in l else l for l in lines)
        return unknown_answer(lang)
    alias = {"skills": "compétences", "education": "formation", "certificates": "certificat",
             "languages": "langues", "contact": "contact"}
    if top in alias:
        return local_answer(alias[top], hits, lang)
    if top.startswith("activity-"):
        l = _lines(top, lang)
        quote = l[2].split(' ; ')[0] if len(l) > 2 else ''
        return f"**{l[0].split(':', 1)[1].strip()}** — " + ("Sory raconte : « " if fr else "In Sory’s words: “") + quote + (" »" if fr else "”")
    return local_answer("qui", hits, lang)


# ---------------------------------------------------------------- API

class Msg(BaseModel):
    role: str = Field(pattern="^(user|assistant)$")
    content: str = Field(min_length=1, max_length=2000)


class ChatIn(BaseModel):
    messages: list[Msg] = Field(min_length=1, max_length=20)
    lang: str = Field(default="fr", pattern="^(fr|en)$")


app = FastAPI(title="Sory — AI Portfolio Assistant")
origins = os.environ.get("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:4173").split(",")
# Public addresses of the site are always allowed, whatever ALLOWED_ORIGINS holds on the host.
for site in ("https://sorykeita.vercel.app", "https://app-ten-beta-33.vercel.app"):
    if site not in origins:
        origins.append(site)
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["POST", "GET"], allow_headers=["*"])

# Small per-IP limit so a public deployment can't burn the API key.
RATE: dict[str, deque] = defaultdict(deque)
RATE_MAX, RATE_WINDOW = 15, 60.0


def check_rate(ip: str) -> None:
    now, q = time.monotonic(), RATE[ip]
    while q and now - q[0] > RATE_WINDOW:
        q.popleft()
    if len(q) >= RATE_MAX:
        raise HTTPException(429, "Too many questions, try again in a minute.")
    q.append(now)


def sse(event: str, data) -> str:
    return f"event: {event}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"


@app.get("/api/health")
def health():
    return {"ok": True, "passages": len(kb.passages), "model": CLAUDE_MODEL, "retrieval": "embeddings" if kb.model is not None else "tf-idf"}


@app.post("/api/chat")
async def chat(body: ChatIn, request: Request):
    check_rate(request.client.host if request.client else "?")
    if body.messages[-1].role != "user":
        raise HTTPException(400, "The last message must come from the user.")

    # Retrieve with the last question plus the one before it (follow-ups like "and its stack?").
    users = [m.content for m in body.messages if m.role == "user"]
    hits = kb.search(" ".join(users[-2:]))
    sources, seen = [], set()
    for c, sc in hits:  # one entry per project (summary + case study count once)
        key = re.sub(r"-case$", "", c["id"])
        if key not in seen:
            seen.add(key)
            title = re.split(r" — ", c[body.lang].split("\n")[0])[0]
            sources.append({"id": key, "title": title[:60], "score": round(sc, 3)})

    history = [{"role": m.role, "content": m.content} for m in body.messages[:-1]][-10:]
    question = body.messages[-1].content
    messages = history + [{
        "role": "user",
        "content": f"<context>\n{build_context(hits, body.lang)}\n</context>\n\n<question>\n{question}\n</question>",
    }]

    async def stream():
        yield sse("sources", sources)
        try:
            async with client.beta.messages.stream(
                model=CLAUDE_MODEL,
                max_tokens=2000,
                system=system_prompt(),
                messages=messages,
                output_config={"effort": "low"},  # short factual chat answers
                betas=["server-side-fallback-2026-07-01"],
                fallbacks="default",  # retry on Anthropic's recommended model if a request is declined
            ) as s:
                async for text in s.text_stream:
                    yield sse("text", text)
                final = await s.get_final_message()
            if final.stop_reason == "refusal":
                yield sse("text", "Je ne peux pas répondre à cette question." if body.lang == "fr" else "I can't answer that question.")
            yield sse("done", {"mode": "llm"})
        except (anthropic.AuthenticationError, anthropic.PermissionDeniedError, TypeError) as e:
            # TypeError: the SDK found no credentials at all.
            print("Claude unavailable:", type(e).__name__, e)
            yield sse("text", local_answer(question, hits, body.lang))
            yield sse("done", {"mode": "offline"})
        except anthropic.RateLimitError:
            yield sse("error", "rate_limited")
        except anthropic.APIConnectionError:
            yield sse("text", local_answer(question, hits, body.lang))
            yield sse("done", {"mode": "offline"})
        except anthropic.APIStatusError as e:
            print("Claude API error:", e.status_code, e)
            yield sse("error", "api_error")

    return StreamingResponse(stream(), media_type="text/event-stream", headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})

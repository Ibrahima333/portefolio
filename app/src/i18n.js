import { createContext, useContext } from 'react'

/*
 * Tiny i18n: any text can be a plain string or { en, fr }.
 * t(value) returns the right language (falls back to English).
 * The provider lives in LangProvider.jsx; this file holds the context, the hook and the strings.
 */

export const LangContext = createContext({ lang: 'en', setLang: () => {}, t: (v) => v })

export const useLang = () => useContext(LangContext)

// Interface strings.
export const ui = {
  nav: {
    about: { en: 'About', fr: 'À propos' },
    stack: { en: 'Skills', fr: 'Compétences' },
    work: { en: 'Projects', fr: 'Projets' },
    education: { en: 'Education', fr: 'Formation' },
    activities: { en: 'Activities', fr: 'Activités' },
    contact: { en: 'Contact', fr: 'Contact' },
    cv: { en: 'Download CV', fr: 'Télécharger le CV' },
    cvShort: { en: 'CV', fr: 'CV' },
    menu: { en: 'Menu', fr: 'Menu' },
  },
  hero: { scroll: { en: 'Scroll', fr: 'Défiler' } },
  about: { eyebrow: { en: '(01) — About', fr: '(01) — À propos' } },
  work: {
    eyebrow: { en: '(02) — Projects', fr: '(02) — Projets' },
    heading: { en: 'Projects I’m proud of', fr: 'Les projets dont je suis fier' },
  },
  book: {
    scribble: { en: '—— notes / data · big data · AI ——', fr: '—— notes / data · big data · IA ——' },
    hi: { en: 'Hi! I’m', fr: 'Salut ! Moi c’est' },
    student: { en: 'Big Data student at DIT,', fr: 'Étudiant en Big Data au DIT,' },
    circled: { en: 'future data & AI engineer.', fr: 'futur ingénieur data & IA.' },
    welcome1: { en: 'Welcome to my', fr: 'Bienvenue dans' },
    welcome2: { en: 'projects', fr: 'mes projets' },
    titleEm: { en: 'Work', fr: 'Pro' },
    titleRest: { en: 'book', fr: 'jets' },
    count: { en: 'projects', fr: 'projets' },
    how: { en: 'how it works ↓', fr: 'comment ça marche ↓' },
    built: { en: 'built →', fr: 'réalisé →' },
    result: { en: 'result →', fr: 'résultat →' },
    stack: { en: 'stack →', fr: 'stack →' },
    live: { en: 'see it live ↗', fr: 'voir en ligne ↗' },
    caseStudy: { en: 'read the full case study', fr: 'lire l’étude de cas complète' },
    read: { en: 'Read', fr: 'Lire' },
    featured: { en: 'Featured project', fr: 'Projet phare' },
    me: { en: 'that’s me →', fr: 'c’est moi →' },
    endScribble: { en: '—— the end · thanks for reading ——', fr: '—— fin · merci de votre lecture ——' },
    endCaption: { en: 'see you soon!', fr: 'à très vite !' },
    endTitleEm: { en: 'The end', fr: 'Fin' },
    endTitleRest: { en: '… or the beginning?', fr: '… ou le début ?' },
    endText: { en: 'Thanks for flipping through my workbook. Have a data or AI project in mind? Let’s build it together.', fr: 'Merci d’avoir feuilleté mon carnet. Un projet data ou IA en tête ? Construisons-le ensemble.' },
    endContact: { en: 'Contact me', fr: 'Me contacter' },
    endCv: { en: 'Download my CV', fr: 'Télécharger mon CV' },
    endBack: { en: '↺ back to the first page', fr: '↺ revenir à la première page' },
    page: { en: 'page', fr: 'page' },
    next: { en: 'turn the page • turn the page • ', fr: 'tourner la page • tourner la page • ' },
    prev: { en: 'previous • previous • previous • ', fr: 'précédent • précédent • précédent • ' },
    nextAria: { en: 'Next project', fr: 'Projet suivant' },
    prevAria: { en: 'Previous project', fr: 'Projet précédent' },
  },
  cs: {
    problem: { en: 'The problem', fr: 'Le problème' },
    objective: { en: 'Objective', fr: 'Objectif' },
    architecture: { en: 'Architecture', fr: 'Architecture' },
    built: { en: 'What I built', fr: 'Ce que j’ai réalisé' },
    design: { en: 'Planned design', fr: 'Conception prévue' },
    results: { en: 'Results', fr: 'Résultats' },
    challenges: { en: 'Challenges & solutions', fr: 'Difficultés & solutions' },
    nextSteps: { en: 'Next steps', fr: 'Prochaines étapes' },
    stack: { en: 'Technologies', fr: 'Technologies' },
    status: { en: 'Status', fr: 'Statut' },
    note: { en: 'Good to know', fr: 'À savoir' },
    close: { en: 'Close', fr: 'Fermer' },
    caseStudy: { en: 'Case study', fr: 'Étude de cas' },
    prevProject: { en: '← Previous project', fr: '← Projet précédent' },
    nextProject: { en: 'Next project →', fr: 'Projet suivant →' },
  },
  footer: {
    top: { en: 'Back to top', fr: 'Retour en haut' },
  },
  assistant: {
    open: { en: 'Open the AI assistant', fr: 'Ouvrir l’assistant IA' },
    close: { en: 'Close the assistant', fr: 'Fermer l’assistant' },
    title: { en: 'Sory’s AI assistant', fr: 'L’assistant IA de Sory' },
    subtitle: { en: 'Online · answers from his portfolio', fr: 'En ligne · répond à partir de son portfolio' },
    hello: {
      en: 'Hi! I know Sory’s background, skills and projects. Ask me anything about his work.',
      fr: 'Salut ! Je connais le parcours, les compétences et les projets de Sory. Posez-moi vos questions sur son travail.',
    },
    teaser: { en: 'Hi 👋 Any question about my work?', fr: 'Salut 👋 Une question sur mon parcours ?' },
    placeholder: { en: 'Ask a question…', fr: 'Posez votre question…' },
    send: { en: 'Send', fr: 'Envoyer' },
    thinking: { en: 'Thinking…', fr: 'Réflexion…' },
    waking: {
      en: '⏳ The server is waking up (free hosting). Please be patient, the first answer can take up to a minute.',
      fr: '⏳ Le serveur est en train de se réveiller (hébergement gratuit). Merci de patienter, la première réponse peut prendre jusqu’à une minute.',
    },
    justNow: { en: 'Just now', fr: 'À l’instant' },
    sources: { en: 'Sources:', fr: 'Sources :' },
    foot: { en: 'RAG · embeddings · FastAPI · Claude', fr: 'RAG · embeddings · FastAPI · Claude' },
    errOffline: { en: 'The assistant is offline right now. You can write to Sory:', fr: 'L’assistant est hors ligne pour le moment. Vous pouvez écrire à Sory :' },
    errRate: { en: 'Too many questions in a row, try again in a minute.', fr: 'Trop de questions d’affilée, réessayez dans une minute.' },
    suggestions: {
      en: ['Which project shows his Data Engineering skills?', 'Tell me about HakiData', 'What is his nationality?', 'What are his hobbies?'],
      fr: ['Quel projet démontre ses compétences en Data Engineering ?', 'Parle-moi de HakiData', 'Quelle est sa nationalité ?', 'Quels sont ses loisirs ?'],
    },
  },
  stack: {
    eyebrow: { en: '(—) Skills', fr: '(—) Compétences' },
    heading: { en: 'My tech stack', fr: 'Ma stack technique' },
    count: { en: 'technologies I work with', fr: 'technologies que j’utilise' },
  },
  act: {
    eyebrow: { en: '(—) Activities', fr: '(—) Activités' },
    title1: { en: 'Beyond', fr: 'Au-delà' },
    title2: { en: 'the code', fr: 'du code' },
    sub: { en: 'Events, causes and communities I take part in.', fr: 'Événements, causes et communautés auxquels je participe.' },
    soon: { en: 'Coming soon', fr: 'Bientôt' },
    hint: { en: 'scroll to turn the wheel', fr: 'défilez pour tourner la roue' },
  },
  edu: {
    eyebrow: { en: '(03) — Education', fr: '(03) — Formation' },
    heading: { en: 'Education & certifications', fr: 'Formation & certifications' },
    languages: { en: 'Languages', fr: 'Langues' },
    certs: { en: 'Certificates', fr: 'Certificats' },
    view: { en: 'View', fr: 'Agrandir' },
    close: { en: 'Close', fr: 'Fermer' },
  },
  contact: {
    eyebrow: { en: '(04) — Contact', fr: '(04) — Contact' },
    title: { en: 'Let’s work with data together', fr: 'Travaillons ensemble sur vos données' },
    cta: { en: 'Get in touch', fr: 'Me contacter' },
    cv: { en: 'Download my CV (PDF)', fr: 'Télécharger mon CV (PDF)' },
    built: { en: 'Built with React & Framer Motion', fr: 'Conçu avec React & Framer Motion' },
  },
}

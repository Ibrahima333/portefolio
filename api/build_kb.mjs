// Builds knowledge.json for the assistant from the site's own content (app/src/data.js),
// so the assistant always answers from the same facts as the portfolio.
// Run: node build_kb.mjs
import { writeFileSync } from 'node:fs'
import * as d from '../app/src/data.js'

const L = (v, lang) => (v == null ? '' : typeof v === 'object' && !Array.isArray(v) && ('en' in v || 'fr' in v) ? v[lang] ?? v.en : v)
const list = (v, lang) => {
  const x = L(v, lang)
  return Array.isArray(x) ? x.map((i) => L(i, lang)).join(' ; ') : x || ''
}
const chunks = []
const add = (id, kind, build) => chunks.push({ id, kind, en: build('en').trim(), fr: build('fr').trim() })

const p = d.profile
add('profile', 'profile', (l) => `${p.firstName} ${p.lastName} — ${L(p.role, l)}. ${L(p.location, l)}.
${L(p.intro, l)}
${p.about.map((a) => L(a, l)).join('\n')}`)
add('contact', 'contact', (l) => `${l === 'fr' ? 'Contact' : 'Contact'}: email ${p.email}; ${p.socials.map((s) => `${s.label} ${s.href}`).join('; ')}; CV (PDF) ${p.cv}`)

add('skills', 'skills', (l) => d.skillGroups.map((g) => `${L(g.title, l)}: ${g.items.map((i) => i.name).join(', ')}`).join('\n'))

d.projects.forEach((pr, i) => {
  const base = (l) => `${l === 'fr' ? 'Projet' : 'Project'} ${i + 1}: ${L(pr.title, l)} — ${L(pr.tag, l)}${pr.featured ? (l === 'fr' ? ' (projet phare)' : ' (featured project)') : ''}
${l === 'fr' ? 'Statut' : 'Status'}: ${L(pr.status, l)}
${L(pr.desc, l)}
${l === 'fr' ? 'Réalisations' : 'Built'}: ${list(pr.built, l)}
Stack: ${(pr.stack || []).join(', ')}
${pr.flow ? (l === 'fr' ? 'Architecture' : 'Pipeline') + ': ' + pr.flow.join(' → ') : ''}`
  add(`project-${i + 1}`, 'project', base)
  if (pr.cs) {
    add(`project-${i + 1}-case`, 'project', (l) => `${l === 'fr' ? 'Projet' : 'Project'} ${i + 1}: ${L(pr.title, l)} — ${L(pr.tag, l)} — ${l === 'fr' ? 'étude de cas' : 'case study'}
${Object.entries(pr.cs).map(([k, v]) => `${k}: ${list(v, l)}`).join('\n')}`)
  }
})

add('education', 'education', (l) => d.experience.map((e) => `${L(e.period, l)} — ${L(e.role, l)}, ${L(e.company, l)}. ${L(e.text, l)}`).join('\n'))
add('certificates', 'certificates', (l) => d.certificates.map((c) => `${L(c.title, l)} — ${L(c.issuer, l)}, ${L(c.date, l)}. ${L(c.text, l)}`).join('\n'))
add('languages', 'languages', (l) => (l === 'fr' ? 'Langues : ' : 'Languages: ') + d.languages.map((x) => `${L(x.name, l)} (${L(x.level, l)})`).join(', '))
const me = d.personal
add('personal', 'personal', (l) => (l === 'fr' ? `Informations personnelles sur Sory Ibrahima Keita
Nationalité : ${L(me.nationality, l)}
Année de naissance : ${me.birthYear}
Origines : ${L(me.origin, l)}
Parcours : ${L(me.journey, l)}
Loisirs : ${list(me.hobbies, l)}
Centres d’intérêt : ${L(me.interests, l)}
Autres outils (CV) : ${me.moreTools.join(', ')}` : `Personal information about Sory Ibrahima Keita
Nationality: ${L(me.nationality, l)}
Year of birth: ${me.birthYear}
Background: ${L(me.origin, l)}
Journey: ${L(me.journey, l)}
Hobbies: ${list(me.hobbies, l)}
Interests: ${L(me.interests, l)}
Other tools (CV): ${me.moreTools.join(', ')}`))
d.activities.forEach((a, i) => add(`activity-${i + 1}`, 'activity', (l) => `${l === 'fr' ? 'Activité' : 'Activity'}: ${L(a.title, l)}${a.part ? ' — ' + L(a.part, l) : ''}
${L(a.org, l)} · ${L(a.date, l)} · ${L(a.place, l)}
${list(a.text, l)}`))

writeFileSync(new URL('./knowledge.json', import.meta.url), JSON.stringify(chunks, null, 1))
console.log(`${chunks.length} chunks written to knowledge.json`)

// Real technology logos from Simple Icons (CC0), imported one by one so the
// bundle only carries the ones used. Logos the library no longer ships
// (AWS, Power BI, Microsoft Fabric) and generic ones (SQL, LLM) become a
// clean text badge in the brand colour.
import {
  siPython, siPandas, siNumpy, siApachespark, siApachehadoop, siApacheairflow, siDatabricks,
  siPostgresql, siMysql, siMongodb, siDocker, siKubernetes, siGitlab, siScikitlearn,
  siN8n, siJupyter, siFastapi, siDjango, siReact, siStreamlit, siPlotly,
} from 'simple-icons'

const svg = (i) => ({ path: i.path, hex: `#${i.hex}` })

export const skillIcons = {
  python: svg(siPython),
  pandas: svg(siPandas),
  numpy: svg(siNumpy),
  spark: svg(siApachespark),
  hadoop: svg(siApachehadoop),
  airflow: svg(siApacheairflow),
  databricks: svg(siDatabricks),
  postgresql: svg(siPostgresql),
  mysql: svg(siMysql),
  mongodb: svg(siMongodb),
  docker: svg(siDocker),
  kubernetes: svg(siKubernetes),
  gitlab: svg(siGitlab),
  sklearn: svg(siScikitlearn),
  n8n: svg(siN8n),
  jupyter: svg(siJupyter),
  fastapi: svg(siFastapi),
  django: svg(siDjango),
  react: svg(siReact),
  streamlit: svg(siStreamlit),
  plotly: svg(siPlotly),
  // text badges
  sql: { badge: 'SQL', hex: '#4f9fd6' },
  llm: { badge: 'LLM', hex: '#a78bfa' },
  aws: { badge: 'AWS', hex: '#FF9900' },
  powerbi: { badge: 'BI', hex: '#F2C811' },
  fabric: { badge: 'Fab', hex: '#1FA9A0' },
}

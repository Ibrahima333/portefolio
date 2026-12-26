// ✏️  Edit everything about your portfolio content here.
// Any text can be a plain string (same in both languages) or { en: '…', fr: '…' }.
// Facts come from the CV and the project context document: no invented metrics.

export const profile = {
  firstName: 'Sory',
  lastName: 'Ibrahima Keita',
  role: { en: 'Aspiring Data & AI Engineer', fr: 'Futur ingénieur Data & IA' },
  location: { en: 'Based in Dakar, Senegal', fr: 'Basé à Dakar, Sénégal' },
  email: 'keitasoryibrahima123@gmail.com',
  // one CV per language: the site serves the one that matches the chosen language
  cv: { en: '/cv-sory-ibrahima-keita-en.pdf', fr: '/cv-sory-ibrahima-keita.pdf' },
  intro: {
    en: 'I build data pipelines and AI solutions: from raw files to analysis-ready data, from language models to automated workflows.',
    fr: 'Je construis des pipelines de données et des solutions d’IA : des fichiers bruts aux données prêtes pour l’analyse, des modèles de langage aux workflows automatisés.',
  },
  about: [
    {
      en: 'I’m a third-year Big Data student at the Dakar Institute of Technology (DIT), training as a data engineer and AI engineer. I use Python, SQL, databases and Big Data technologies, and I grow these skills through concrete projects.',
      fr: 'Étudiant en Licence 3 Informatique Big Data au Dakar Institute of Technology (DIT), je me forme au métier d’ingénieur Data et d’ingénieur IA. J’utilise Python, SQL, les bases de données et les technologies Big Data, que je développe à travers des projets concrets.',
    },
    {
      en: 'My projects cover data pipelines, distributed processing with Apache Spark, data lakes, databases and application deployment on Kubernetes, as well as data science, visualisation and practical uses of AI.',
      fr: 'Mes projets couvrent les pipelines de données, le traitement distribué avec Apache Spark, les data lakes, les bases de données et le déploiement d’applications sur Kubernetes, ainsi que la data science, la visualisation et les usages concrets de l’IA.',
    },
  ],
  socials: [
    { label: 'GitHub', href: 'https://github.com/Ibrahima333' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sory-keita-59a966333/' },
  ],
}

// Text that appears over the scroll animation, in order.
export const heroChapters = [
  {
    kicker: { en: 'Hello, I’m', fr: 'Bonjour, je suis' },
    title: 'Sory Ibrahima Keita',
    sub: { en: 'Aspiring Data Engineer · AI Engineer', fr: 'Futur ingénieur Data · ingénieur IA' },
  },
  {
    kicker: { en: 'I build', fr: 'Je construis' },
    title: { en: 'Data pipelines that scale', fr: 'Des pipelines de données qui passent à l’échelle' },
    sub: { en: 'Spark · Data lakes · Cloud & applied AI', fr: 'Spark · Data lakes · Cloud & IA appliquée' },
  },
  {
    kicker: { en: 'Let’s', fr: 'Ensemble,' },
    title: { en: 'Turn raw data into answers', fr: 'Transformons les données en réponses' },
    sub: { en: 'Scroll to explore my work', fr: 'Défilez pour découvrir mon travail' },
  },
]

export const skills = [
  'Python', 'SQL', 'Apache Spark', 'PySpark', 'Apache Airflow', 'Pandas', 'NumPy', 'Scikit-learn',
  'PostgreSQL', 'MongoDB', 'MySQL', 'Docker', 'Kubernetes', 'GitLab CI/CD', 'AWS', 'FastAPI',
  'Django', 'React', 'Plotly', 'Streamlit', 'LLM', 'n8n',
]

// Skills section: groups of technologies. `icon` = key in src/skillIcons.js.
export const skillGroups = [
  {
    title: { en: 'Languages & data', fr: 'Langages & données' },
    items: [
      { name: 'Python', icon: 'python' },
      { name: 'SQL', icon: 'sql' },
      { name: 'Pandas', icon: 'pandas' },
      { name: 'NumPy', icon: 'numpy' },
    ],
  },
  {
    title: { en: 'Big Data & pipelines', fr: 'Big Data & pipelines' },
    items: [
      { name: 'Apache Spark', icon: 'spark' },
      { name: 'PySpark', icon: 'spark' },
      { name: 'Hadoop', icon: 'hadoop' },
      { name: 'Airflow', icon: 'airflow' },
      { name: 'Databricks', icon: 'databricks' },
      { name: 'Microsoft Fabric', icon: 'fabric' },
    ],
  },
  {
    title: { en: 'Databases', fr: 'Bases de données' },
    items: [
      { name: 'PostgreSQL', icon: 'postgresql' },
      { name: 'MySQL', icon: 'mysql' },
      { name: 'MongoDB', icon: 'mongodb' },
    ],
  },
  {
    title: { en: 'DevOps & Cloud', fr: 'DevOps & Cloud' },
    items: [
      { name: 'Docker', icon: 'docker' },
      { name: 'Kubernetes', icon: 'kubernetes' },
      { name: 'GitLab CI/CD', icon: 'gitlab' },
      { name: 'AWS', icon: 'aws' },
    ],
  },
  {
    title: { en: 'AI & Machine Learning', fr: 'IA & Machine Learning' },
    items: [
      { name: 'Scikit-learn', icon: 'sklearn' },
      { name: 'LLM', icon: 'llm' },
      { name: 'n8n', icon: 'n8n' },
      { name: 'Jupyter', icon: 'jupyter' },
    ],
  },
  {
    title: { en: 'Web & visualisation', fr: 'Web & visualisation' },
    items: [
      { name: 'FastAPI', icon: 'fastapi' },
      { name: 'Django', icon: 'django' },
      { name: 'React', icon: 'react' },
      { name: 'Streamlit', icon: 'streamlit' },
      { name: 'Plotly', icon: 'plotly' },
      { name: 'Power BI', icon: 'powerbi' },
    ],
  },
]

/* -------------------------------------------------------------------------- */
/* Projects — one spread each in the flip-book, plus a full case study.        */
/*  status / tone : stamp ('done' | 'progress' | 'proto')                      */
/*  desc, built, fact : short version printed in the book                      */
/*  flow          : architecture steps drawn on the left page                  */
/*  cs            : the detailed case study (opens from the book)              */
/*  link          : only when a public demo or repository exists               */
/* -------------------------------------------------------------------------- */
export const projects = [
  {
    title: 'HakiData',
    featured: true,
    tag: { en: 'Business Intelligence · AI · Full-stack', fr: 'Business Intelligence · IA · Full-stack' },
    status: { en: 'Completed', fr: 'Terminé' },
    tone: 'done',
    desc: {
      en: 'A Business Intelligence platform to explore and analyse data with plain-language questions, no SQL to write by hand.',
      fr: 'Une plateforme de Business Intelligence pour explorer et analyser des données avec des questions en langage naturel, sans écrire de SQL à la main.',
    },
    built: {
      en: ['Natural-language questions → SQL queries', 'Data collection, preparation and transformation', 'Results as tables and interactive charts'],
      fr: ['Questions en langage naturel → requêtes SQL', 'Collecte, préparation et transformation des données', 'Résultats en tableaux et graphiques interactifs'],
    },
    stack: ['React', 'FastAPI', 'Python', 'SQL', 'Docker Compose'],
    flow: ['Question · React', 'FastAPI backend', 'AI → SQL query', 'Database', 'Tables & charts'],
    cs: {
      problem: {
        en: 'Data is valuable, but exploring it usually requires writing SQL by hand. Many people who need answers from the data don’t have that skill, so access to the data stays limited.',
        fr: 'Les données ont de la valeur, mais pour les explorer il faut en général écrire des requêtes SQL à la main. Beaucoup de personnes qui ont besoin de réponses n’ont pas cette compétence, et l’accès aux données reste limité.',
      },
      objective: {
        en: 'Make data easy to access: users phrase their request simply, in natural language, and the platform turns it into a query, then shows the answer as tables and visualisations.',
        fr: 'Faciliter l’accès aux données : l’utilisateur formule sa demande simplement, en langage naturel, et la plateforme la transforme en requête, puis affiche la réponse en tableaux et en visualisations.',
      },
      architecture: {
        en: 'A React frontend sends the user’s question to a FastAPI backend. The backend uses artificial intelligence to turn the business question into an SQL query, runs it against the database with Python, and returns the results, which the frontend displays as tables and interactive charts. The whole stack runs with Docker Compose.',
        fr: 'Un frontend React envoie la question de l’utilisateur à un backend FastAPI. Le backend utilise l’intelligence artificielle pour transformer la question métier en requête SQL, l’exécute sur la base de données avec Python, puis renvoie les résultats, que le frontend affiche en tableaux et en graphiques interactifs. L’ensemble tourne avec Docker Compose.',
      },
      built: {
        en: [
          'Data exploration from natural-language questions.',
          'Automatic generation of SQL queries.',
          'Data collection, preparation and transformation.',
          'Results displayed as tables.',
          'Interactive visualisations to make analysis easier.',
          'React frontend and FastAPI backend, containerised with Docker Compose.',
        ],
        fr: [
          'Exploration des données à partir de questions en langage naturel.',
          'Génération automatique de requêtes SQL.',
          'Collecte, préparation et transformation des données.',
          'Affichage des résultats sous forme de tableaux.',
          'Visualisations interactives pour faciliter l’analyse.',
          'Frontend React et backend FastAPI, conteneurisés avec Docker Compose.',
        ],
      },
      resultsTitle: { en: 'What the project demonstrates', fr: 'Ce que le projet démontre' },
      results: {
        en: [
          'Design of a data-driven application, from the question to the chart.',
          'Integration between a frontend and a backend.',
          'Interaction between artificial intelligence and databases.',
          'Business questions turned into usable queries.',
          'Results delivered as visualisations.',
        ],
        fr: [
          'Conception d’une application orientée données, de la question au graphique.',
          'Intégration entre un frontend et un backend.',
          'Interaction entre intelligence artificielle et bases de données.',
          'Transformation de questions métier en requêtes exploitables.',
          'Restitution des résultats sous forme de visualisations.',
        ],
      },
    },
  },
  {
    title: { en: 'WhatsApp AI Chatbot', fr: 'Chatbot WhatsApp IA' },
    tag: { en: 'AI Automation · n8n', fr: 'Automatisation IA · n8n' },
    status: { en: 'Completed', fr: 'Terminé' },
    tone: 'done',
    desc: {
      en: 'An AI assistant on WhatsApp that answers customers and remembers every conversation.',
      fr: 'Un assistant IA sur WhatsApp qui répond aux clients et se souvient de chaque conversation.',
    },
    built: {
      en: ['WhatsApp API → n8n webhook', 'Memory stored in Supabase', 'Replies by Llama 3.3 70B (Groq)'],
      fr: ['API WhatsApp → webhook n8n', 'Mémoire dans Supabase', 'Réponses de Llama 3.3 70B (Groq)'],
    },
    stack: ['n8n', 'WhatsApp Business API', 'Groq · Llama 3.3 70B', 'Supabase', 'PostgreSQL', 'JavaScript'],
    flow: ['Customer · WhatsApp', 'Meta API · webhook', 'n8n workflow', 'Supabase · memory', 'Groq LLM · reply'],
    cs: {
      problem: {
        en: 'A language model remembers nothing by default: each call starts from zero. A WhatsApp assistant that talks to customers has to keep the thread of every conversation, receive messages in real time and answer back inside WhatsApp itself.',
        fr: 'Un modèle de langage ne se souvient de rien par défaut : chaque appel repart de zéro. Un assistant WhatsApp qui parle à des clients doit garder le fil de chaque conversation, recevoir les messages en temps réel et répondre directement dans WhatsApp.',
      },
      objective: {
        en: 'Build a working WhatsApp chatbot from end to end, with AI replies and persistent memory, as a first step towards AI-automation solutions for small businesses (starting in Senegal).',
        fr: 'Construire de bout en bout un chatbot WhatsApp fonctionnel, avec des réponses par IA et une mémoire persistante, comme première étape vers des solutions d’automatisation par IA pour les PME (à commencer par le Sénégal).',
      },
      architecture: {
        en: 'The WhatsApp Business API (Meta) calls an n8n webhook for every incoming message. The workflow extracts the sender and the text, stores the message in a Supabase table, then fetches that sender’s last messages to rebuild the conversation. A JavaScript node formats them for the model, Groq (Llama 3.3 70B) generates a contextual answer, the answer is stored in turn, and it is sent back to the customer through the Meta API. A separate workflow handles the one-time webhook verification requested by Meta.',
        fr: 'L’API WhatsApp Business (Meta) appelle un webhook n8n pour chaque message reçu. Le workflow extrait l’expéditeur et le texte, enregistre le message dans une table Supabase, puis récupère les derniers messages de cet expéditeur pour reconstituer la conversation. Un nœud JavaScript les met au format attendu par le modèle, Groq (Llama 3.3 70B) génère une réponse contextualisée, elle est enregistrée à son tour, puis renvoyée au client via l’API Meta. Un workflow à part gère la vérification unique du webhook demandée par Meta.',
      },
      built: {
        en: [
          'Webhook verification (Meta handshake) and real-time reception of WhatsApp messages.',
          'Persistent memory: every message, from the customer and from the bot, stored in a Supabase table; the last 10 messages of the conversation are sent to the model at each turn.',
          'AI replies from Llama 3.3 70B through the Groq API, in an OpenAI-compatible format.',
          'Reply sent back to the customer through the Meta Graph API, with an acknowledgement returned to Meta.',
          'Document-based answers: embeddings (Gemini) and a vector search in Supabase, fed by an ingestion workflow.',
          'Multi-client groundwork: a client onboarding workflow (form, Excel/CSV files or web pages, chunking, vectorisation) and a clients table.',
        ],
        fr: [
          'Vérification du webhook (handshake Meta) et réception en temps réel des messages WhatsApp.',
          'Mémoire persistante : chaque message, du client comme du bot, est enregistré dans une table Supabase ; les 10 derniers messages de la conversation sont envoyés au modèle à chaque tour.',
          'Réponses par IA avec Llama 3.3 70B via l’API Groq, au format compatible OpenAI.',
          'Réponse renvoyée au client via l’API Graph de Meta, avec un accusé de réception renvoyé à Meta.',
          'Réponses à partir de documents : embeddings (Gemini) et recherche vectorielle dans Supabase, alimentée par un workflow d’ingestion.',
          'Base multi-clients : un workflow d’onboarding (formulaire, fichiers Excel/CSV ou pages web, découpage, vectorisation) et une table de clients.',
        ],
      },
      resultsTitle: { en: 'What the project demonstrates', fr: 'Ce que le projet démontre' },
      results: {
        en: [
          'Workflow automation with n8n: webhooks, HTTP calls, JavaScript nodes and expressions.',
          'Giving a stateless LLM a memory with an external database.',
          'Integrating a real messaging API (Meta WhatsApp Business) and a hosted LLM API.',
          'Real debugging: webhooks silent because the app was not subscribed to the business account, an app still in development mode, and model output breaking the JSON body (fixed with JSON.stringify).',
          'A first retrieval-augmented (RAG) setup built from embeddings and vector search.',
        ],
        fr: [
          'Automatisation de workflows avec n8n : webhooks, appels HTTP, nœuds JavaScript et expressions.',
          'Donner une mémoire à un LLM sans état grâce à une base de données externe.',
          'Intégration d’une vraie API de messagerie (Meta WhatsApp Business) et d’une API de LLM hébergée.',
          'Du vrai débogage : webhooks muets car l’application n’était pas abonnée au compte WhatsApp Business, application encore en mode développement, et sortie du modèle qui cassait le corps JSON (corrigé avec JSON.stringify).',
          'Une première architecture RAG construite à partir d’embeddings et d’une recherche vectorielle.',
        ],
      },
    },
  },
  {
    title: 'NYC Taxi Analytics',
    tag: { en: 'Data Engineering · Big Data', fr: 'Data Engineering · Big Data' },
    status: { en: 'Completed', fr: 'Terminé' },
    tone: 'done',
    desc: {
      en: 'Personal project: a distributed pipeline taking raw NYC yellow-taxi Parquet files (TLC) to analysis-ready data.',
      fr: 'Projet personnel : un pipeline distribué qui transforme les fichiers Parquet bruts des taxis de New York (TLC) en données prêtes pour l’analyse.',
    },
    built: {
      en: ['Spark cluster in Docker: 1 master, 2 workers', 'RustFS (S3) data lake, Medallion layout', 'Spark ↔ S3 through S3A'],
      fr: ['Cluster Spark sous Docker : 1 master, 2 workers', 'Data lake RustFS (S3), Medallion', 'Spark ↔ S3 via S3A'],
    },
    fact: { en: '3,724,889 rows × 20 columns profiled', fr: '3 724 889 lignes × 20 colonnes profilées' },
    stack: ['PySpark', 'Spark 4.3', 'Hadoop 3.5', 'Docker', 'RustFS', 'boto3'],
    flow: ['NYC TLC · Parquet', 'RustFS · S3 Bronze', 'Spark cluster · S3A', 'Jupyter · profiling'],
    cs: {
      problem: {
        en: 'New York publishes millions of taxi trips every month as Parquet files. Raw, these files are too large and too heterogeneous to analyse comfortably on a single machine: they need distributed processing, organised storage and clean, analysis-ready tables.',
        fr: 'New York publie chaque mois des millions de courses de taxi au format Parquet. Bruts, ces fichiers sont trop volumineux et trop hétérogènes pour être analysés confortablement sur une seule machine : il faut un traitement distribué, un stockage organisé et des tables propres, prêtes pour l’analyse.',
      },
      objective: {
        en: 'Build an end-to-end data platform: collect the NYC TLC files, store them in an S3-compatible data lake organised in Bronze, Silver and Gold layers, process them with Spark, and expose the results for dashboards.',
        fr: 'Construire une plateforme de données de bout en bout : collecter les fichiers NYC TLC, les stocker dans un data lake compatible S3 organisé en couches Bronze, Silver et Gold, les traiter avec Spark et exposer les résultats pour des tableaux de bord.',
      },
      architecture: {
        en: 'The raw Parquet trip files and the taxi-zone reference file land in RustFS, an S3-compatible object store used as the Bronze layer of the data lake. A Spark cluster running in Docker (one master, two workers) reads them through the Hadoop S3A connector, and a Jupyter environment is used for exploration and profiling. The Silver and Gold layers hold the cleaned and aggregated data.',
        fr: 'Les fichiers Parquet de courses et le fichier de référence des zones de taxi arrivent dans RustFS, un stockage objet compatible S3 qui sert de couche Bronze au data lake. Un cluster Spark sous Docker (un master, deux workers) les lit via le connecteur Hadoop S3A, et un environnement Jupyter sert à l’exploration et au profilage. Les couches Silver et Gold contiennent les données nettoyées et agrégées.',
      },
      built: {
        en: [
          'Docker Compose environment with an Apache Spark 4.3 cluster: one master, two workers and a Jupyter notebook server.',
          'RustFS deployed as an S3-compatible object store, accessed from Python with boto3.',
          'Spark connected to S3 through S3A, with hadoop-aws 3.5.0 and the AWS SDK bundle 2.35.4.',
          'Data lake organised following the Medallion architecture (Bronze, Silver, Gold).',
          'Incremental loading strategy for new data files.',
          'Exploration and profiling of the January 2026 yellow-taxi file (yellow_tripdata_2026-01.parquet).',
        ],
        fr: [
          'Environnement Docker Compose avec un cluster Apache Spark 4.3 : un master, deux workers et un serveur Jupyter.',
          'Déploiement de RustFS comme stockage objet compatible S3, utilisé depuis Python avec boto3.',
          'Connexion de Spark au stockage S3 via S3A, avec hadoop-aws 3.5.0 et le bundle AWS SDK 2.35.4.',
          'Organisation du data lake selon l’architecture Medallion (Bronze, Silver, Gold).',
          'Stratégie de chargement incrémental des nouveaux fichiers.',
          'Exploration et profilage du fichier des taxis jaunes de janvier 2026 (yellow_tripdata_2026-01.parquet).',
        ],
      },
      results: {
        en: ['Profiling run on 3,724,889 rows and 20 columns.', 'S3AFileSystem loaded and verified: Spark reads directly from the object store.'],
        fr: ['Profilage réalisé sur 3 724 889 lignes et 20 colonnes.', 'Chargement de S3AFileSystem vérifié : Spark lit directement dans le stockage objet.'],
      },
      challenges: {
        en: ['Spark does not talk to an S3-compatible store out of the box. I had to add the matching hadoop-aws and AWS SDK versions and configure S3A before Spark could load S3AFileSystem.'],
        fr: ['Spark ne communique pas nativement avec un stockage compatible S3. Il a fallu ajouter les bonnes versions de hadoop-aws et du SDK AWS, puis configurer S3A, avant que Spark puisse charger S3AFileSystem.'],
      },
    },
  },
  {
    title: 'Teranga Ticket',
    tag: { en: 'DevOps · Cloud · Team project', fr: 'DevOps · Cloud · Projet de groupe' },
    status: { en: 'Deployed & tested', fr: 'Déployé & testé' },
    tone: 'done',
    desc: {
      en: 'Deploying a ticketing app (frontend, FastAPI backend, PostgreSQL) on Kubernetes with a GitLab CI/CD pipeline. Built as a team.',
      fr: 'Déploiement d’une application de billetterie (frontend, backend FastAPI, PostgreSQL) sur Kubernetes avec une chaîne GitLab CI/CD. Projet de groupe.',
    },
    built: {
      en: ['k3s cluster on AWS EC2 (Paris), Ubuntu 24.04', 'PostgreSQL 16 on a 5 GiB persistent volume', 'API checked on /health, frontend on NodePort 30080'],
      fr: ['Cluster k3s sur AWS EC2 (Paris), Ubuntu 24.04', 'PostgreSQL 16 sur un volume persistant de 5 Gio', 'API testée sur /health, frontend sur NodePort 30080'],
    },
    stack: ['k3s', 'AWS EC2', 'GitLab CI/CD', 'Docker', 'FastAPI', 'PostgreSQL 16'],
    flow: ['git push', 'GitLab CI/CD · Runner', 'Docker Hub images', 'k3s on AWS EC2', 'Front · API · DB'],
    cs: {
      problem: {
        en: 'A ticketing application made of a frontend, a backend and a database has to run reliably in the cloud, keep its data between restarts, and be updated without manual, error-prone deployments.',
        fr: 'Une application de billetterie composée d’un frontend, d’un backend et d’une base de données doit tourner de façon fiable dans le cloud, conserver ses données entre les redémarrages et être mise à jour sans déploiements manuels sources d’erreurs.',
      },
      objective: {
        en: 'Deploy the whole application on Kubernetes on AWS and automate its delivery with a GitLab CI/CD pipeline.',
        fr: 'Déployer l’application complète sur Kubernetes chez AWS et automatiser sa livraison avec une chaîne GitLab CI/CD.',
      },
      architecture: {
        en: 'Code pushed to GitLab triggers the pipeline on a self-hosted GitLab Runner. Docker images are published on Docker Hub, then deployed to a k3s cluster on an AWS EC2 instance (Paris region), in the teranga-ticket namespace: frontend, FastAPI backend and PostgreSQL 16 with persistent storage.',
        fr: 'Un push sur GitLab déclenche le pipeline sur un GitLab Runner auto-hébergé. Les images Docker sont publiées sur Docker Hub, puis déployées sur un cluster k3s installé sur une instance AWS EC2 (région Paris), dans le namespace teranga-ticket : frontend, backend FastAPI et PostgreSQL 16 avec stockage persistant.',
      },
      built: {
        en: [
          'Ubuntu 24.04 EC2 instance (x86_64) running a k3s cluster, control-plane node Ready.',
          'Kubernetes manifests for the namespace, Deployments and Services (deployment-cd repository).',
          'PostgreSQL 16 in Kubernetes with a 5 GiB PersistentVolumeClaim (local-path provisioner).',
          'FastAPI backend deployed and tested on the /health route, database connection verified.',
          'Frontend exposed through a NodePort Service on port 30080.',
          'GitLab Runner 19.6.1 installed with the shell executor.',
          'Images on Docker Hub: ibrahima123/terangaticketfront and ibrahima123/terangaticketback.',
        ],
        fr: [
          'Instance EC2 Ubuntu 24.04 (x86_64) avec un cluster k3s, nœud control-plane à l’état Ready.',
          'Manifestes Kubernetes pour le namespace, les Deployments et les Services (dépôt deployment-cd).',
          'PostgreSQL 16 dans Kubernetes avec un PersistentVolumeClaim de 5 Gio (provisionneur local-path).',
          'Backend FastAPI déployé et testé sur la route /health, connexion à la base vérifiée.',
          'Frontend exposé via un Service NodePort sur le port 30080.',
          'GitLab Runner 19.6.1 installé avec l’exécuteur shell.',
          'Images sur Docker Hub : ibrahima123/terangaticketfront et ibrahima123/terangaticketback.',
        ],
      },
      results: {
        en: ['Application deployed and tested on the cluster: API healthy, database connected, frontend reachable.'],
        fr: ['Application déployée et testée sur le cluster : API opérationnelle, base connectée, frontend accessible.'],
      },
      note: {
        en: 'Group project: the application and its deployment were built as a team.',
        fr: 'Projet de groupe : l’application et son déploiement ont été réalisés en équipe.',
      },
    },
  },
  {
    title: { en: 'Fraud Detection', fr: 'Détection de fraude' },
    tag: { en: 'Data Science · Machine Learning', fr: 'Data Science · Machine Learning' },
    status: { en: 'Completed', fr: 'Terminé' },
    tone: 'done',
    desc: {
      en: 'A transaction-simulation environment to study potential fraud situations and the features that set them apart.',
      fr: 'Un environnement de simulation de transactions pour étudier des situations potentielles de fraude et les caractéristiques qui les distinguent.',
    },
    built: {
      en: ['Simulation of transactions, including potential fraud', 'Data preparation with Python', 'Exploration of transaction features'],
      fr: ['Simulation de transactions, dont des fraudes potentielles', 'Préparation des données avec Python', 'Exploration des caractéristiques des transactions'],
    },
    stack: ['Python', 'Pandas', 'Machine learning'],
    flow: ['Transaction simulator', 'Data preparation', 'Exploration', 'ML experiments'],
    cs: {
      problem: {
        en: 'Fraudulent transactions are rare and hidden among normal ones, and real payment data is seldom available to students.',
        fr: 'Les transactions frauduleuses sont rares et noyées parmi les transactions normales, et les vraies données de paiement sont rarement accessibles aux étudiants.',
      },
      objective: {
        en: 'Build a simulation environment that generates transactions, including potential fraud situations, to study them and practise analysis and machine learning.',
        fr: 'Construire un environnement de simulation qui génère des transactions, dont des situations potentielles de fraude, pour les étudier et pratiquer l’analyse de données et le machine learning.',
      },
      architecture: {
        en: 'A Python simulator produces transaction data. The data is then prepared, explored and analysed to identify the characteristics associated with suspicious transactions, as a basis for machine-learning experiments.',
        fr: 'Un simulateur en Python produit des données de transactions. Elles sont ensuite préparées, explorées et analysées pour identifier les caractéristiques associées aux transactions suspectes, comme base pour des expériences de machine learning.',
      },
      built: {
        en: [
          'A transaction-simulation environment to study potential fraud situations.',
          'Data manipulation and preparation with Python.',
          'Data exploration and analysis of the characteristics of transactions.',
          'Hands-on practice of data-analysis and machine-learning concepts.',
        ],
        fr: [
          'Un environnement de simulation de transactions pour étudier des situations potentielles de fraude.',
          'La manipulation et la préparation des données avec Python.',
          'L’exploration des données et l’analyse des caractéristiques des transactions.',
          'La mise en pratique de notions d’analyse de données et de machine learning.',
        ],
      },
    },
  },
  {
    title: { en: 'ML Prediction Apps', fr: 'Applications de prédiction ML' },
    tag: { en: 'Data Science · Machine Learning', fr: 'Data Science · Machine Learning' },
    status: { en: 'Completed', fr: 'Terminé' },
    tone: 'done',
    desc: {
      en: 'Three Streamlit apps that put machine-learning models behind a simple interface. Learning projects, not validated medical tools.',
      fr: 'Trois applications Streamlit qui rendent des modèles de machine learning utilisables via une interface simple. Projets d’apprentissage, pas des outils médicaux validés.',
    },
    builtLabel: { en: 'apps →', fr: 'apps →' },
    built: {
      en: ['Obesity prediction from input variables', 'Breast cancer classification', 'Wheat seed classification'],
      fr: ['Prédiction de l’obésité à partir de variables', 'Classification du cancer du sein', 'Classification de grains de blé'],
    },
    stack: ['Python', 'Streamlit', 'Machine learning'],
    flow: ['Dataset', 'Data preparation', 'Model', 'Streamlit app', 'Prediction'],
    cs: {
      problem: {
        en: 'A model that only lives in a notebook is hard to show or test for people who don’t code.',
        fr: 'Un modèle qui ne vit que dans un notebook est difficile à montrer ou à tester pour quelqu’un qui ne code pas.',
      },
      objective: {
        en: 'Wrap machine-learning models in simple web apps where a user enters values and immediately gets a prediction.',
        fr: 'Intégrer des modèles de machine learning dans des applications web simples, où l’utilisateur saisit des valeurs et obtient immédiatement une prédiction.',
      },
      architecture: {
        en: 'For each app: a dataset is prepared, a model is trained, and a Streamlit interface collects the input variables, passes them to the model and displays the prediction.',
        fr: 'Pour chaque application : un jeu de données est préparé, un modèle est entraîné, puis une interface Streamlit recueille les variables d’entrée, les transmet au modèle et affiche la prédiction.',
      },
      built: {
        en: [
          'Obesity prediction: a model produces a prediction from a set of input variables.',
          'Breast cancer prediction: a classification app based on variables associated with the diagnosis.',
          'Wheat seed classification: an app around a dataset of wheat-grain characteristics and their classification.',
          'For each app: data preparation, prediction and a user interface.',
        ],
        fr: [
          'Prédiction de l’obésité : un modèle produit une prédiction à partir de variables d’entrée.',
          'Prédiction du cancer du sein : une application de classification basée sur des variables associées au diagnostic.',
          'Classification de grains de blé : une application autour d’un jeu de données de caractéristiques de grains et de leur classification.',
          'Pour chaque application : préparation des données, prédiction et interface utilisateur.',
        ],
      },
      note: {
        en: 'These are learning projects. They are not validated medical tools and must not be used for a real diagnosis.',
        fr: 'Ce sont des projets d’apprentissage. Ce ne sont pas des outils médicaux validés et ils ne doivent pas servir à un diagnostic réel.',
      },
    },
  },
  {
    title: { en: 'Dakar Weather ETL', fr: 'ETL météo de Dakar' },
    tag: { en: 'Data Engineering · ETL · API', fr: 'Data Engineering · ETL · API' },
    status: { en: 'Completed', fr: 'Terminé' },
    tone: 'done',
    desc: {
      en: 'An ETL pipeline pulling Dakar weather data from the Open-Meteo API, cleaning and validating it, then loading it into PostgreSQL.',
      fr: 'Un pipeline ETL qui récupère la météo de Dakar via l’API Open-Meteo, la nettoie et la valide, puis la charge dans PostgreSQL.',
    },
    built: {
      en: ['Extraction from the Open-Meteo API', 'Cleaning and validation with Pandas', 'Upsert loading into PostgreSQL, in Docker'],
      fr: ['Extraction depuis l’API Open-Meteo', 'Nettoyage et validation avec Pandas', 'Chargement en upsert dans PostgreSQL, sous Docker'],
    },
    stack: ['Python', 'Pandas', 'PostgreSQL', 'Docker'],
    flow: ['Open-Meteo API', 'Python · Pandas', 'Validation', 'PostgreSQL · upsert'],
    cs: {
      problem: {
        en: 'Weather data is available through APIs, but analysing it requires collecting it regularly, cleaning it and storing it in a database without duplicates.',
        fr: 'Les données météo sont disponibles via des API, mais pour les analyser il faut les collecter régulièrement, les nettoyer et les stocker dans une base sans doublons.',
      },
      objective: {
        en: 'Build an ETL pipeline that extracts Dakar weather data from Open-Meteo, transforms and validates it, then loads it into PostgreSQL.',
        fr: 'Construire un pipeline ETL qui extrait les données météo de Dakar depuis Open-Meteo, les transforme et les valide, puis les charge dans PostgreSQL.',
      },
      architecture: {
        en: 'Python extraction from the Open-Meteo API → cleaning and transformation with Pandas → validation → loading into PostgreSQL with upsert logic, all in a Docker environment.',
        fr: 'Extraction en Python depuis l’API Open-Meteo → nettoyage et transformation avec Pandas → validation → chargement dans PostgreSQL avec une logique d’upsert, le tout dans un environnement Docker.',
      },
      built: {
        en: ['Ingestion from an external API (Open-Meteo).', 'Transformation and validation of the data.', 'Loading into a relational database (PostgreSQL).', 'Updates handled with upsert logic to avoid duplicates.'],
        fr: ['Ingestion depuis une API externe (Open-Meteo).', 'Transformation et validation des données.', 'Chargement dans une base relationnelle (PostgreSQL).', 'Gestion des mises à jour avec une logique d’upsert pour éviter les doublons.'],
      },
    },
  },
  {
    title: { en: 'AI Portfolio Assistant', fr: 'AI Portfolio Assistant' },
    tag: { en: 'Generative AI · RAG · API', fr: 'IA générative · RAG · API' },
    status: { en: 'Live', fr: 'En ligne' },
    tone: 'done',
    desc: {
      en: 'An intelligent assistant that answers questions about my background, skills and projects. Try it: the round button with my avatar, bottom right.',
      fr: 'Un assistant intelligent qui répond aux questions sur mon parcours, mes compétences et mes projets. Essayez-le : le bouton rond avec mon avatar, en bas à droite.',
    },
    built: {
      en: ['RAG over the portfolio’s own content', 'Multilingual embeddings + keyword (hybrid) search', 'FastAPI API streaming the LLM’s answer'],
      fr: ['RAG sur le contenu même du portfolio', 'Embeddings multilingues + recherche par mots-clés (hybride)', 'API FastAPI qui diffuse la réponse du LLM en streaming'],
    },
    stack: ['Python', 'FastAPI', 'Embeddings', 'RAG', 'LLM API', 'React'],
    flow: ['Question · React', 'FastAPI', 'Embeddings · search', 'Top passages', 'LLM · streamed answer'],
    link: '#assistant',
    linkLabel: { en: 'try it now →', fr: 'essayer maintenant →' },
    cs: {
      problem: {
        en: 'A recruiter or a client rarely has time to read a whole portfolio. They have one precise question about a skill or a project, and want a direct answer.',
        fr: 'Un recruteur ou un client a rarement le temps de lire tout un portfolio. Il a une question précise sur une compétence ou un projet, et veut une réponse directe.',
      },
      objective: {
        en: 'An assistant that answers questions about my background, skills and projects, only from facts in the portfolio, in French or English.',
        fr: 'Un assistant qui répond aux questions sur mon parcours, mes compétences et mes projets, uniquement à partir des faits du portfolio, en français ou en anglais.',
      },
      architecture: {
        en: 'The site’s content is exported to a knowledge base and split into short passages, embedded once with a multilingual model. For each question, the FastAPI backend embeds it, ranks the passages (cosine similarity + a rarity-weighted keyword bonus) and sends the best ones to an LLM API, whose answer is streamed back to the React chat window.',
        fr: 'Le contenu du site est exporté vers une base de connaissances, découpée en courts passages vectorisés une fois avec un modèle multilingue. Pour chaque question, le backend FastAPI la vectorise, classe les passages (similarité cosinus + bonus de mots-clés pondéré par leur rareté) et envoie les meilleurs à une API de LLM, dont la réponse est diffusée en streaming dans la fenêtre de chat React.',
      },
      built: {
        en: [
          'Knowledge base generated from the site’s data, so the assistant and the portfolio always say the same thing.',
          'Local multilingual embeddings (French and English) with a cached index.',
          'Hybrid retrieval: embeddings + keyword bonus, tested on a set of reference questions.',
          'Light mode (TF-IDF, no model to load) so the API also runs on a small 512 MB host; the embedding model alone needs about 600 MB.',
          'FastAPI endpoint streaming the answer (Server-Sent Events), with the sources used.',
          'Guardrails: answers only from the retrieved passages, input limits and per-visitor rate limiting.',
          'Chat window with my mini avatar, suggested questions and a typing indicator.',
        ],
        fr: [
          'Base de connaissances générée à partir des données du site : l’assistant et le portfolio disent toujours la même chose.',
          'Embeddings multilingues locaux (français et anglais) avec un index mis en cache.',
          'Recherche hybride : embeddings + bonus de mots-clés, testée sur un jeu de questions de référence.',
          'Mode léger (TF-IDF, aucun modèle à charger) pour que l’API tourne aussi sur un petit hébergeur de 512 Mo ; le modèle d’embeddings seul demande environ 600 Mo.',
          'Endpoint FastAPI qui diffuse la réponse en streaming (Server-Sent Events), avec les sources utilisées.',
          'Garde-fous : réponses uniquement à partir des passages trouvés, limites sur les messages et limite de requêtes par visiteur.',
          'Fenêtre de chat avec mon mini avatar, des questions suggérées et un indicateur de saisie.',
        ],
      },
    },
  },
  {
    title: { en: 'This portfolio', fr: 'Ce portfolio' },
    tag: { en: 'Web · Design & development', fr: 'Web · Design & développement' },
    status: { en: 'Live', fr: 'En ligne' },
    tone: 'done',
    desc: {
      en: 'The site you are on: a scroll-driven video hero drawn on canvas, a 3D photo reveal and this flip-book, in English and French.',
      fr: 'Le site que vous parcourez : une vidéo pilotée par le scroll et dessinée sur canvas, une photo révélée en 3D et ce carnet, en anglais et en français.',
    },
    built: {
      en: ['192-frame video sequence scrubbed by scroll', '3D page-turn animation in React', 'English / French switch'],
      fr: ['Séquence vidéo de 192 images pilotée par le scroll', 'Animation 3D de pages en React', 'Bascule anglais / français'],
    },
    stack: ['React', 'Framer Motion', 'Lenis', 'Canvas'],
    image: '/portfolio-shot.jpg',
    caption: { en: 'scroll-driven hero', fr: 'hero piloté par le scroll' },
    link: '#home',
    cs: {
      problem: {
        en: 'A CV lists skills; a portfolio has to show them, quickly and in a memorable way.',
        fr: 'Un CV liste des compétences ; un portfolio doit les montrer, rapidement et de façon mémorable.',
      },
      objective: {
        en: 'A fast, animated single-page site presenting my profile and projects, in English and French.',
        fr: 'Un site d’une page, rapide et animé, qui présente mon profil et mes projets, en anglais et en français.',
      },
      architecture: {
        en: 'React and Vite single-page app. An 8-second video is split into 192 WebP frames (1080p and 720p), drawn on a canvas according to the scroll position. Lenis handles smooth scrolling and Framer Motion the animations.',
        fr: 'Application React et Vite d’une seule page. Une vidéo de 8 secondes est découpée en 192 images WebP (1080p et 720p), dessinées sur un canvas selon la position du scroll. Lenis gère le défilement fluide et Framer Motion les animations.',
      },
      built: {
        en: [
          'Scroll-driven video hero: 192 frames drawn on canvas, resolution chosen by screen size.',
          'A 3D "shatter" reveal of the About photo.',
          'This ring-binder flip-book with 3D page turns, and detailed case studies.',
          'An elastic custom cursor and magnetic buttons.',
          'A full English / French version with a language switch.',
        ],
        fr: [
          'Hero vidéo piloté par le scroll : 192 images dessinées sur canvas, résolution adaptée à l’écran.',
          'Une révélation 3D « en éclats » de la photo À propos.',
          'Ce carnet à anneaux avec des pages qui tournent en 3D, et des études de cas détaillées.',
          'Un curseur élastique personnalisé et des boutons magnétiques.',
          'Une version complète anglais / français avec un bouton de langue.',
        ],
      },
      results: {
        en: ['Works on desktop and mobile, and respects the reduced-motion setting.'],
        fr: ['Fonctionne sur ordinateur et mobile, et respecte le réglage « réduire les animations ».'],
      },
    },
  },
]

// Only verifiable facts. Use `text` for values that aren't numbers.
export const stats = [
  { value: 3.7, decimals: 1, suffix: 'M', label: { en: 'Rows profiled with Spark', fr: 'Lignes profilées avec Spark' } },
  { value: projects.length, label: { en: 'Projects documented', fr: 'Projets documentés' } },
  { text: 'L3', label: { en: 'Big Data degree, DIT', fr: 'Licence Big Data, DIT' } },
  { value: 4, label: { en: 'Languages spoken', fr: 'Langues parlées' } },
]

// Education & certifications (timeline section), from the CV.
export const experience = [
  {
    period: { en: '2024 — now', fr: '2024 — en cours' },
    role: { en: 'Bachelor in Computer Science, Big Data (L3)', fr: 'Licence 3 Informatique Big Data' },
    company: 'Dakar Institute of Technology (DIT), Senegal',
    text: { en: 'In progress. Data engineering, Big Data, databases and artificial intelligence.', fr: 'Formation en cours. Data engineering, Big Data, bases de données et intelligence artificielle.' },
  },
  {
    period: { en: 'Certificate', fr: 'Certificat' },
    role: 'Get Started With Data Engineering',
    company: 'Databricks',
    text: { en: 'Introduction to data engineering on the Databricks platform.', fr: 'Introduction au data engineering sur la plateforme Databricks.' },
  },
  {
    period: { en: 'Certificate', fr: 'Certificat' },
    role: 'Microsoft Fabric',
    company: 'Microsoft Learn',
    text: { en: 'Learning path on the analytics process and Microsoft Fabric.', fr: 'Parcours sur le processus d’analyse et Microsoft Fabric.' },
  },
  {
    period: '2018 — 2019',
    role: { en: 'Bachelor in Computer Animation (one semester)', fr: 'Bachelor en Computer Animation (un semestre suivi)' },
    company: { en: 'Yewon Arts University, South Korea', fr: 'Yewon Arts University, Corée du Sud' },
    text: { en: 'One semester completed.', fr: 'Un semestre suivi.' },
  },
  {
    period: '2016 — 2018',
    role: { en: 'University Korean language programme', fr: 'Formation universitaire en langue coréenne' },
    company: { en: 'Yewon Arts University, South Korea', fr: 'Yewon Arts University, Corée du Sud' },
    text: { en: 'Two years of Korean language studies in South Korea.', fr: 'Deux ans d’études de la langue coréenne en Corée du Sud.' },
  },
  {
    period: '2016',
    role: { en: 'Scientific baccalaureate', fr: 'Baccalauréat — Série scientifique' },
    company: { en: 'Lycée Wa-Kamissoko, Mali', fr: 'Lycée Wa-Kamissoko, Mali' },
    text: { en: 'High-school diploma, science track.', fr: 'Diplôme de fin d’études secondaires, filière scientifique.' },
  },
]

// Certificates shown beside the education timeline. Ordered by relevance to the data & AI career, most valuable first.
// image: full size (opens in the viewer), thumb: small card. Hide personal data (birth date…) in the images.
export const certificates = [
  {
    title: { en: 'Get Started with Databricks for Data Engineering', fr: 'Get Started with Databricks for Data Engineering' },
    issuer: 'Databricks Academy',
    date: { en: 'December 2026', fr: 'Décembre 2026' },
    image: '/certificates/databricks-2026.webp',
    thumb: '/certificates/databricks-2026-sm.webp',
    text: {
      en: 'Databricks Academy course completed, including its knowledge check: getting started with data engineering on Databricks.',
      fr: 'Cours Databricks Academy terminé, avec son test de connaissances : premiers pas en data engineering sur Databricks.',
    },
  },
  {
    title: { en: 'Claude Code 101 — course completion badge', fr: 'Claude Code 101 — badge de fin de formation' },
    issuer: 'Claude Academy (Anthropic)',
    date: { en: 'December 2026', fr: 'Décembre 2026' },
    image: '/certificates/claude-code-101-2026.webp',
    thumb: '/certificates/claude-code-101-2026-sm.webp',
    text: {
      en: 'Completed the Claude Code 101 course (issued 25 December 2026): working with an AI coding assistant in the terminal.',
      fr: 'Formation Claude Code 101 terminée (délivré le 25 décembre 2026) : travailler avec un assistant IA de programmation dans le terminal.',
    },
  },
  {
    title: { en: 'Certificate of participation', fr: 'Attestation de participation' },
    issuer: 'Deep Learning IndabaX Sénégal',
    date: { en: 'December 2026', fr: 'Décembre 2026' },
    image: '/certificates/indabax-2026.webp',
    thumb: '/certificates/indabax-2026-sm.webp',
    text: {
      en: 'Took part in Deep Learning IndabaX Senegal 2026 (18–19 Dec., Université Rose Dieng, Dakar): Day 1 “AI for All” and Day 2 “Research, Innovation & Community”.',
      fr: 'Participation au Deep Learning IndabaX Sénégal 2026 (18 et 19 déc., Université Rose Dieng, Dakar) : Jour 1 « AI for All » et Jour 2 « Research, Innovation & Community ».',
    },
  },
  {
    title: { en: 'Academic Excellence Award', fr: 'Prix d’excellence académique' },
    issuer: { en: 'Yewon Arts University, South Korea', fr: 'Yewon Arts University, Corée du Sud' },
    date: { en: 'March 2018', fr: 'Mars 2018' },
    image: '/certificates/yewon-2018.webp',
    thumb: '/certificates/yewon-2018-sm.webp',
    text: {
      en: 'Awarded by the International Exchange Education Center for excellent results in the 2017 winter term (Dec. 2017 – Mar. 2018).',
      fr: 'Décerné par le centre d’éducation et d’échanges internationaux pour d’excellents résultats au trimestre d’hiver 2017 (déc. 2017 – mars 2018).',
    },
  },
  {
    title: { en: 'Certificate of achievement — Ethical Hacking: Know the OS', fr: 'Certificat de réussite — Ethical Hacking : Know the OS' },
    issuer: 'HackerX',
    date: { en: 'March 2026', fr: 'Mars 2026' },
    image: '/certificates/hackerx-ethical-hacking-2026.webp',
    thumb: '/certificates/hackerx-ethical-hacking-2026-sm.webp',
    text: {
      en: 'Completed the “Know the OS” lesson of the Ethical Hacking course, proving mastery of its concepts (granted 09/03/2026).',
      fr: 'Leçon « Know the OS » du cours Ethical Hacking terminée, avec validation de la maîtrise de ses concepts (délivré le 09/03/2026).',
    },
  },
  {
    title: { en: 'Certificate of completion — Korean, level 4', fr: 'Certificat de fin de formation — coréen, niveau 4' },
    issuer: { en: 'Yewon Arts University, South Korea', fr: 'Yewon Arts University, Corée du Sud' },
    date: { en: 'Winter term 2017', fr: 'Trimestre d’hiver 2017' },
    image: '/certificates/yewon-level4-2018.webp',
    thumb: '/certificates/yewon-level4-2018-sm.webp',
    text: {
      en: 'Certifies completion of the level 4 course of the 2017 winter term. Issued by the university’s international exchange and cooperation office.',
      fr: 'Atteste la fin du cours de niveau 4 du trimestre d’hiver 2017. Délivré par le service des échanges et de la coopération internationale de l’université.',
    },
  },
]

export const languages = [
  { name: { en: 'French', fr: 'Français' }, level: { en: 'Fluent', fr: 'Courant' } },
  { name: 'Bambara', level: { en: 'Native', fr: 'Langue maternelle' } },
  { name: { en: 'English', fr: 'Anglais' }, level: { en: 'Intermediate', fr: 'Intermédiaire' } },
  { name: { en: 'Korean', fr: 'Coréen' }, level: { en: 'Intermediate', fr: 'Intermédiaire' } },
]

// Personal facts for the AI assistant (given by Sory or taken from his CV).
// Only facts listed here are answered; anything else gets "I don't know".
export const personal = {
  birthYear: 1999,
  nationality: { en: 'Malian and Senegalese (dual nationality)', fr: 'Malienne et sénégalaise (double nationalité)' },
  origin: {
    en: 'From Mali, where he earned his scientific baccalaureate (Lycée Wa-Kamissoko, 2016).',
    fr: 'Originaire du Mali, où il a obtenu son baccalauréat scientifique (Lycée Wa-Kamissoko, 2016).',
  },
  journey: {
    en: 'Studied in South Korea from 2016 to 2019 (Korean language program, then a semester of Computer Animation at Yewon Arts University). Now lives in Dakar, Senegal, where he studies Big Data at DIT.',
    fr: 'A étudié en Corée du Sud de 2016 à 2019 (formation en langue coréenne, puis un semestre de Computer Animation à Yewon Arts University). Vit aujourd’hui à Dakar, au Sénégal, où il étudie le Big Data au DIT.',
  },
  hobbies: {
    en: ['Football', 'Travelling and discovering new cultures', 'Digital technology and innovation'],
    fr: ['Le football', 'Les voyages et la découverte de nouvelles cultures', 'Les technologies numériques et l’innovation'],
  },
  moreTools: ['Flask', 'SQLite', 'Supabase', 'Requests', 'BeautifulSoup (web scraping)', 'Matplotlib', 'Seaborn', 'HTML', 'CSS', 'JavaScript', 'Git', 'GitHub', 'Docker Compose'],
  interests: {
    en: 'Data Engineering and Artificial Intelligence; takes part in tech events in Dakar (Deep Learning IndabaX, SIPEN) and in health awareness (Octobre Rose).',
    fr: 'Le Data Engineering et l’intelligence artificielle ; participe aux événements tech de Dakar (Deep Learning IndabaX, SIPEN) et à la sensibilisation santé (Octobre Rose).',
  },
}

// Activities & engagements (the arc section). Newest first.
// image: portrait photo in /public/activities. Faces of other people must be blurred.
export const activities = [
  {
    title: { en: 'Deep Learning IndabaX Senegal 2026', fr: 'Deep Learning IndabaX Sénégal 2026' },
    part: { en: 'Part 1', fr: 'Partie 1' },
    org: 'Deep Learning IndabaX Sénégal',
    date: { en: '18–19 December 2026', fr: '18 et 19 décembre 2026' },
    place: 'Dakar',
    kind: { en: 'AI · Machine Learning', fr: 'IA · Machine Learning' },
    image: '/activities/indabax-2026.webp',
    thumb: '/activities/indabax-2026-sm.webp',
    focus: [0.15, 0.2],
    accent: '#c8902a',
    alt: {
      en: 'Sory with other attendees at Deep Learning IndabaX Senegal 2026 in Dakar',
      fr: 'Sory avec d’autres participants au Deep Learning IndabaX Sénégal 2026 à Dakar',
    },
    text: [
      {
        en: 'I had the pleasure of attending Deep Learning IndabaX Senegal 2026, held on 18 and 19 December in Dakar.',
        fr: 'J’ai eu le plaisir d’assister au Deep Learning IndabaX Sénégal 2026, qui s’est tenu les 18 et 19 décembre à Dakar.',
      },
      {
        en: 'An event dedicated to artificial intelligence and machine learning: a great chance to discover technological advances, better understand how deep learning is applied, and talk with enthusiasts, researchers, students and industry professionals.',
        fr: 'Cet événement dédié à l’intelligence artificielle et au Machine Learning a été une belle occasion de découvrir les avancées technologiques, de mieux comprendre les applications du Deep Learning et d’échanger avec des passionnés, chercheurs, étudiants et professionnels du secteur.',
      },
    ],
    quote: {
      en: 'Learn, explore, connect and innovate: Africa’s digital future is built together.',
      fr: 'Apprendre, explorer, connecter et innover : le futur numérique africain se construit ensemble.',
    },
    tags: ['#DeepLearningIndabaX', '#IndabaXSénégal2026', '#IntelligenceArtificielle', '#MachineLearning', '#Innovation', '#DigitalAfrica', '#Dakar', '#Technologie'],
  },
  {
    title: { en: 'Deep Learning IndabaX Senegal 2026', fr: 'Deep Learning IndabaX Sénégal 2026' },
    part: { en: 'Part 2 · What I take away', fr: 'Partie 2 · Ce que j’en retiens' },
    org: 'Deep Learning IndabaX Sénégal',
    date: { en: '18–19 December 2026', fr: '18 et 19 décembre 2026' },
    place: 'Dakar',
    kind: { en: 'AI · Machine Learning', fr: 'IA · Machine Learning' },
    image: '/activities/indabax-2026-b.webp',
    thumb: '/activities/indabax-2026-b-sm.webp',
    focus: [0.45, 0.6],
    accent: '#c8902a',
    alt: {
      en: 'Hands holding the Deep Learning IndabaX Senegal 2026 photo frame in front of the sponsors wall',
      fr: 'Des mains tiennent le cadre photo du Deep Learning IndabaX Sénégal 2026 devant le mur des partenaires',
    },
    text: [
      {
        en: 'Beyond the technology, it helped me measure the potential of AI to build innovative solutions and transform many sectors in Africa.',
        fr: 'Au-delà des découvertes technologiques, cette rencontre m’a permis de mesurer davantage le potentiel de l’intelligence artificielle dans le développement de solutions innovantes et dans la transformation des différents secteurs d’activité en Afrique.',
      },
      {
        en: 'I leave with new perspectives, enriching encounters and one conviction: Africa must take its full part in building the future of artificial intelligence.',
        fr: 'Je repars avec de nouvelles perspectives, des rencontres enrichissantes et une conviction : l’Afrique doit pleinement prendre part à la construction de l’avenir de l’intelligence artificielle.',
      },
    ],
  },
  {
    title: { en: 'Octobre Rose 2026', fr: 'Octobre Rose 2026' },
    org: 'Dakar Institute of Technology (DIT)',
    date: { en: '28 October 2026', fr: '28 octobre 2026' },
    place: 'Dakar',
    kind: { en: 'Awareness · Health', fr: 'Sensibilisation · Santé' },
    image: '/activities/octobre-rose-2026.webp',
    focus: [0.3, 0.22], // framing point (x, y) in the photo
    accent: '#d6458f', // colour of the quote bar
    thumb: '/activities/octobre-rose-2026-sm.webp',
    alt: {
      en: 'Sory in a pink Octobre Rose T-shirt at the Dakar Institute of Technology',
      fr: 'Sory en t-shirt rose Octobre Rose au Dakar Institute of Technology',
    },
    text: [
      {
        en: 'On 28 October 2026, I took part in the Octobre Rose activities organised at the Dakar Institute of Technology (DIT), in Dakar.',
        fr: 'Le 28 octobre 2026, j’ai pris part aux activités organisées dans le cadre d’Octobre Rose au Dakar Institute of Technology (DIT), à Dakar.',
      },
      {
        en: 'A moment of mobilisation and awareness in the fight against breast cancer, a reminder of how much information, early screening and collective commitment matter.',
        fr: 'Un moment de mobilisation et de sensibilisation autour de la lutte contre le cancer du sein, qui rappelle l’importance de l’information, du dépistage précoce et de l’engagement collectif.',
      },
      {
        en: 'Beyond taking part, the initiative shows why health awareness should be a shared responsibility.',
        fr: 'Au-delà de la participation, cette initiative témoigne de l’importance de faire de la sensibilisation à la santé une responsabilité partagée.',
      },
    ],
    quote: {
      en: 'Inform, raise awareness and act: every commitment counts in the fight against breast cancer.',
      fr: 'Informer, sensibiliser et agir : chaque engagement compte dans la lutte contre le cancer du sein.',
    },
    tags: ['#OctobreRose2026', '#DIT', '#DakarInstituteOfTechnology', '#Sensibilisation', '#CancerDuSein', '#Dakar'],
  },
  {
    title: { en: 'SIPEN 2026', fr: 'SIPEN 2026' },
    org: { en: 'International Fair of Digital Economy Professionals', fr: 'Salon International des Professionnels de l’Économie Numérique' },
    date: { en: '2026', fr: '2026' },
    place: 'Dakar',
    kind: { en: 'Digital fair · Networking', fr: 'Salon numérique · Networking' },
    image: '/activities/sipen-2026.webp',
    thumb: '/activities/sipen-2026-sm.webp',
    focus: [0.47, 0.34],
    accent: '#2f6fd6',
    alt: {
      en: 'Sory with other attendees in front of the SIPEN 2026 banner in Dakar',
      fr: 'Sory avec d’autres participants devant la bannière du SIPEN 2026 à Dakar',
    },
    text: [
      {
        en: 'I had the pleasure of attending SIPEN 2026, the International Fair of Digital Economy Professionals, held in Dakar.',
        fr: 'J’ai eu le plaisir d’assister au SIPEN 2026, le Salon International des Professionnels de l’Économie Numérique, organisé à Dakar.',
      },
      {
        en: 'A great opportunity to discover innovations in the digital sector, talk with professionals, meet players of the digital ecosystem and learn more about how digital is evolving in Africa.',
        fr: 'Une belle occasion de découvrir les innovations du secteur numérique, d’échanger avec des professionnels, de rencontrer différents acteurs de l’écosystème digital et d’enrichir mes connaissances sur les évolutions du numérique en Afrique.',
      },
      {
        en: 'Under the theme “Cybersecurity and digital trust: conditions for sovereignty and growth in Africa”, this edition highlighted the stakes of digital security, innovation and the continent’s digital transformation.',
        fr: 'Placée sous le thème « Cybersécurité et confiance numérique : conditions de la souveraineté et de la croissance en Afrique », cette édition a mis en lumière les enjeux de la sécurité numérique, de l’innovation et de la transformation digitale du continent.',
      },
      {
        en: 'An enriching experience, full of great encounters, discoveries and learning opportunities.',
        fr: 'Une expérience enrichissante, marquée par de belles rencontres, des découvertes et des opportunités d’apprentissage.',
      },
    ],
    quote: {
      en: 'African digital is evolving fast. Understanding its stakes today means being better prepared for tomorrow’s opportunities.',
      fr: 'Le numérique africain est en pleine évolution. Comprendre ses enjeux aujourd’hui, c’est mieux préparer les opportunités de demain.',
    },
    tags: ['#SIPEN2026', '#Dakar', '#DigitalAfrica', '#TransformationDigitale', '#Cybersécurité', '#Innovation', '#Networking'],
  },
]

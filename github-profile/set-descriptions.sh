#!/usr/bin/env bash
# Requires GitHub CLI: brew install gh && gh auth login
set -e
U=Ibrahima333
d() { gh repo edit "$U/$1" --description "$2" ${3:+--add-topic "$3"}; }

d portefolio        "Portfolio FR/EN (React + Vite) avec un assistant IA RAG (FastAPI, Claude API)" "portfolio,react,fastapi,rag"
d HAKIDAT_ANSD      "HakiData : BI en langage naturel, questions → SQL → graphiques (React, FastAPI)" "business-intelligence,fastapi,react,text-to-sql"
d deploy_hakidata   "Scripts de déploiement de HakiData" "docker,deployment"
d hakidata-install  "Installation de HakiData" "docker"
d ETL_NYC_TAXI-     "NYC Taxi Analytics : pipeline data engineering de bout en bout (PySpark, dbt, Airflow, Metabase)" "data-engineering,pyspark,airflow,dbt,etl"
d spark             "Traitement distribué avec Apache Spark / PySpark" "spark,pyspark,big-data"
d projet_kafka      "Streaming de données avec Apache Kafka (Python)" "kafka,streaming"
d app_kafka         "Application Kafka : producteur / consommateur en Python" "kafka"
d app_streamlit_kafka "Tableau de bord Streamlit alimenté par Kafka" "kafka,streamlit"
d clustering_ml     "Clustering et analyse non supervisée (notebooks)" "machine-learning,clustering"
d streamlit_app     "Application de prédiction ML avec Streamlit" "machine-learning,streamlit"
d django-app        "Apprentissage du framework Django" "django"
d flask             "Premiers pas avec Flask" "flask"
d calculatrice      "Calculatrice web en HTML / CSS / JavaScript" "javascript"
d first_data_ingenieur_project-ETL- "Premier projet ETL de data engineering" "etl,data-engineering"

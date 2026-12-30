import { z } from 'zod';

const caseStudySchema = z.object({
  introduction: z.string().min(1),
  challenge: z.string().min(1),
  approach: z.array(z.object({
    title: z.string().min(1),
    detail: z.string().min(1),
  })).min(2),
  architecture: z.array(z.object({
    layer: z.string().min(1),
    detail: z.string().min(1),
  })).min(2),
  evidence: z.array(z.string().min(1)).min(1),
  limitations: z.array(z.string().min(1)).default([]),
  takeaway: z.string().min(1),
});

export const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().min(1),
  summary: z.string().min(1),
  tags: z.array(z.string().min(1)).min(1),
  context: z.string().optional(),
  repositoryUrl: z.string().url().optional(),
  caseStudy: caseStudySchema.optional(),
});

export type Project = z.infer<typeof projectSchema>;
export type ProjectCaseStudy = z.infer<typeof caseStudySchema>;

/**
 * Selected projects migrated from the preserved portfolio.
 * Case-study detail is added only where the public source repository or
 * project artefacts support the description. No unverified metrics are used.
 */
export const projects: Project[] = z.array(projectSchema).parse([
  {
    slug: 'energy-efficient-neural-networks',
    title: 'Image Classification & Energy-Efficient Neural Networks',
    summary:
      'My MSc dissertation compared CNN and Spiking Neural Network classifiers on CIFAR-10, studying accuracy, inference time, memory use and power consumption to understand the trade-offs between predictive performance and computational cost.',
    tags: ['Deep Learning', 'CNN', 'SNN', 'CIFAR-10'],
    context: 'MSc dissertation · Research project',
  },
  {
    slug: 'trip-duration-prediction',
    title: 'Trip Duration Prediction',
    summary:
      'Built and compared regression models to estimate journey duration from structured trip records, using missing-value treatment, outlier analysis and feature engineering to improve input quality and investigate prediction errors.',
    tags: ['Python', 'Regression', 'Feature Engineering', 'NYC Taxi'],
    repositoryUrl: 'https://github.com/murshi-xd/NYC-taxi-eda-and-trip-duration-prediction',
    caseStudy: {
      introduction:
        'An exploratory machine-learning project using New York City Yellow Taxi trip records to study journey patterns and estimate trip duration from structured trip data.',
      challenge:
        'Trip records contain missing values, duplicates, inconsistent time fields and outliers. The project needed a repeatable preparation and comparison process before drawing conclusions from regression models.',
      approach: [
        {
          title: 'Prepare the trip records',
          detail:
            'The project README describes duplicate and null handling, datetime conversion, feature selection and outlier analysis. Winsorisation and dummy encoding are also documented as preprocessing techniques.',
        },
        {
          title: 'Explore travel patterns',
          detail:
            'Descriptive analysis and visualisations were used to examine trip behaviour by time and day, alongside differences between actual and predicted durations.',
        },
        {
          title: 'Compare regression approaches',
          detail:
            'Multiple Linear Regression, Random Forest Regressor and XGBoost Regressor were compared using R² and RMSE.',
        },
      ],
      architecture: [
        {
          layer: 'Source data',
          detail:
            'NYC Yellow Taxi Trip Record Data for January 2016, identified in the project README as sourced from NYC.gov.',
        },
        {
          layer: 'Preparation',
          detail:
            'Data cleaning, datetime conversion, feature selection, categorical encoding and outlier treatment.',
        },
        {
          layer: 'Modelling',
          detail:
            'A comparison of linear and ensemble regression models for trip-duration prediction.',
        },
        {
          layer: 'Evaluation',
          detail:
            'R² and RMSE are identified as evaluation measures, with analysis of differences between actual and predicted journey times.',
        },
      ],
      evidence: [
        'The repository README documents the January 2016 Yellow Taxi dataset and the three regression model families.',
        'The README records day-of-week and demand-pattern observations, including higher Friday demand in the evening.',
        'R² and RMSE are named as the model evaluation measures.',
      ],
      limitations: [
        'The documented analysis focuses on January 2016, so the findings should not be generalised to every season or year.',
        'The README names XGBoost as the stronger model in its abstract but names Random Forest in its conclusion. This case study therefore reports the model comparison without declaring a definitive winner.',
        'The repository does not publish a verified business-impact metric or a final reproducible benchmark table on the README page.',
      ],
      takeaway:
        'The project demonstrates why data preparation, temporal context and transparent model comparison matter as much as selecting a regression algorithm.',
    },
  },
  {
    slug: 'automl-studio',
    title: 'AutoML Studio',
    summary:
      'An end-to-end machine-learning application for dataset upload, exploratory analysis, preprocessing, regression training, experiment tracking and model comparison, using reproducible pipelines.',
    tags: ['Python', 'React', 'ZenML', 'MLflow', 'MLOps'],
    repositoryUrl: 'https://github.com/murshi-xd/AutoML',
    caseStudy: {
      introduction:
        'AutoML Studio brings dataset ingestion, exploratory analysis, configurable preprocessing and repeatable model runs into one web application.',
      challenge:
        'A machine-learning experiment involves more than fitting a model. Datasets need to be ingested and inspected, preprocessing choices need to be explicit, and experiments need enough metadata to compare runs later.',
      approach: [
        {
          title: 'Ingest and inspect datasets',
          detail:
            'The React and Vite frontend works with a Flask API. The upload route selects an ingestor based on file extension, generates exploratory analysis, and stores dataset metadata and processed data.',
        },
        {
          title: 'Configure the preparation pipeline',
          detail:
            'The pipeline endpoint accepts a dataset identifier and parameters such as feature columns, target column, feature strategy, missing-value strategy and outlier handling.',
        },
        {
          title: 'Orchestrate and track runs',
          detail:
            'A ZenML training pipeline is invoked with the selected dataset and parameters. The backend creates a run identifier and exposes experiment and run information, including recorded parameters, metrics and status.',
        },
      ],
      architecture: [
        {
          layer: 'Frontend',
          detail:
            'React and Vite provide the application interface; the repository dependencies include Axios, Zustand and Plotly-based visualisation components.',
        },
        {
          layer: 'API and dataset services',
          detail:
            'Flask routes handle file upload, dataset operations, exploratory analysis and pipeline requests.',
        },
        {
          layer: 'Data and persistence',
          detail:
            'File-specific ingestion is handled through a DataIngestorFactory. Dataset and pipeline-run metadata are stored through MongoDB-backed utilities.',
        },
        {
          layer: 'Pipeline and experiment tracking',
          detail:
            'ZenML orchestrates the ML pipeline, while the documented stack uses MLflow for experiment tracking and model deployment components.',
        },
      ],
      evidence: [
        'The public repository contains separate React/Vite frontend and Flask backend applications.',
        'Backend routes expose upload, dataset, exploratory analysis and pipeline operations.',
        'The pipeline controller creates run identifiers and exposes experiment/run metadata, including metrics, parameters and status.',
        'The README documents configuring a ZenML stack with an MLflow experiment tracker and model deployer.',
      ],
      limitations: [
        'The repository setup notes describe a local ZenML/MLflow workflow. This case study does not claim a managed multi-tenant production service.',
        'No independently verified model-accuracy improvement or end-user productivity metric is published here.',
      ],
      takeaway:
        'The central engineering idea is to make the experiment lifecycle explicit: ingest data, record preparation choices, run a pipeline and keep enough metadata to inspect what happened.',
    },
  },
  {
    slug: 'fittalk',
    title: 'FitTalk — Conversational AI Assistant',
    summary:
      'A real-time messaging application with user authentication, persisted conversations, online presence and a separate retrieval-augmented assistant service.',
    tags: ['React', 'Express', 'MongoDB', 'Socket.IO', 'RAG'],
    repositoryUrl: 'https://github.com/murshi-xd/FitTalk',
    caseStudy: {
      introduction:
        'FitTalk combines a full-stack real-time messaging application with MeddyGPT, a separate retrieval-augmented question-answering service.',
      challenge:
        'The application brings together user identity, conversation storage, live message delivery and a domain-oriented assistant. These responsibilities need to work together without being collapsed into one backend process.',
      approach: [
        {
          title: 'Build the messaging application',
          detail:
            'The frontend uses React and Zustand. The Express backend exposes authentication and message routes, with MongoDB/Mongoose dependencies for persistence and JWT-based route protection.',
        },
        {
          title: 'Deliver real-time communication',
          detail:
            'Socket.IO is used for live connections and online-user presence. The chat state subscribes to new-message and bot-typing events.',
        },
        {
          title: 'Separate the knowledge assistant',
          detail:
            'MeddyGPT runs as a Python Flask service. Its documented flow loads PDF files, splits text into chunks, creates BGE embeddings, queries a Pinecone index and passes retrieved context into a RetrievalQA chain with an OpenAI chat model.',
        },
      ],
      architecture: [
        {
          layer: 'React client',
          detail:
            'Application routes, authentication screens, chat UI and Zustand stores for authentication and conversation state.',
        },
        {
          layer: 'Express application API',
          detail:
            'JWT-protected authentication and message routes, backed by MongoDB/Mongoose.',
        },
        {
          layer: 'Real-time channel',
          detail:
            'Socket.IO handles connected users, online presence and live message/typing events.',
        },
        {
          layer: 'MeddyGPT retrieval service',
          detail:
            'PDF loading and chunking feed BAAI/bge-small-en-v1.5 embeddings and a Pinecone vector index. The service retrieves similar chunks and uses a GPT-4o-mini model through LangChain RetrievalQA.',
        },
      ],
      evidence: [
        'The repository contains separate React/Vite frontend, Express backend and Python MeddyGPT service directories.',
        'The Express backend exposes authentication and message routes and protects message operations with authentication middleware.',
        'The Socket.IO service publishes online-user state and supports real-time chat events.',
        'The MeddyGPT code documents PDF loading, 500-character chunks with overlap, BGE embeddings, Pinecone similarity retrieval and a GPT-4o-mini RetrievalQA chain.',
      ],
      limitations: [
        'The repository does not publish a formal retrieval-quality evaluation, latency benchmark or user-study results. No answer-quality or performance improvement is claimed here.',
        'The public code describes the retrieval pipeline, but does not by itself establish the freshness or completeness of the indexed knowledge source.',
      ],
      takeaway:
        'Separating real-time messaging from the retrieval assistant creates clearer service boundaries and makes the responsibilities of the chat application and knowledge system easier to reason about.',
    },
  },
  {
    slug: 'image-classification-transfer-learning',
    title: 'Image Classification with Transfer Learning',
    summary:
      'Compared traditional image features and machine-learning classifiers with a fine-tuned ResNet-18 approach, exploring how transfer learning changes image-classification performance.',
    tags: ['PyTorch', 'ResNet-18', 'HOG', 'Computer Vision'],
    context: 'Academic project · 2024',
  },
  {
    slug: 'nyc-taxi-data-analysis',
    title: 'NYC Taxi Data Analysis',
    summary:
      'Explored trip patterns and built regression models for journey-duration prediction, using data cleaning, outlier analysis, feature engineering and model comparison.',
    tags: ['Python', 'XGBoost', 'Random Forest', 'EDA'],
    repositoryUrl: 'https://github.com/murshi-xd/NYC-taxi-eda-and-trip-duration-prediction',
  },
  {
    slug: 'pizza-sales-analytics',
    title: 'Pizza Sales Analytics',
    summary:
      'Used SQL, Excel and Tableau to analyse revenue, order volumes, best-selling products and delivery patterns through interactive KPI dashboards.',
    tags: ['SQL', 'Tableau', 'Excel', 'Business Intelligence'],
    repositoryUrl: 'https://github.com/murshi-xd/Pizza-sales-analysis',
    caseStudy: {
      introduction:
        'A sales-analysis project that uses SQL, a supporting Excel workbook and Tableau dashboards to explore pizza-order performance.',
      challenge:
        'Sales data is more useful when it can answer practical questions about revenue, order volume, product performance and delivery patterns rather than remaining as isolated rows in a spreadsheet.',
      approach: [
        {
          title: 'Query the sales data',
          detail:
            'The repository includes a SQL query document used for sales analysis. The project content identifies revenue, order volumes and best-selling products as key areas of investigation.',
        },
        {
          title: 'Support the analysis in a workbook',
          detail:
            'An Excel workbook is included alongside the SQL work, providing a supporting data-analysis artefact.',
        },
        {
          title: 'Communicate the findings visually',
          detail:
            'A Tableau workbook and two dashboard screenshots are included in the repository, covering a homepage and sales-performance view.',
        },
      ],
      architecture: [
        {
          layer: 'Sales data',
          detail:
            'The repository includes a pizza sales Excel data file.',
        },
        {
          layer: 'Analysis',
          detail:
            'SQL queries and spreadsheet analysis organise the sales questions and supporting calculations.',
        },
        {
          layer: 'Visualisation',
          detail:
            'A Tableau workbook presents the analysis through dashboard views.',
        },
      ],
      evidence: [
        'The public repository contains a SQL queries document and an Excel workbook.',
        'The repository contains a Tableau workbook and separate homepage and sales-performance dashboard screenshots.',
        'The project description identifies revenue, order volume, product performance and delivery patterns as the analysis themes.',
      ],
      limitations: [
        'No verified sales uplift, revenue improvement or operational decision impact is published in the repository description, so none is claimed.',
        'The case study describes the available project artefacts rather than a live production reporting system.',
      ],
      takeaway:
        'The project shows the full analytical communication loop: define business questions, query and organise the data, then present the results in a dashboard people can explore.',
    },
  },
]);

export function getProjects(): Project[] {
  return projects;
}

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getCaseStudyProjects(): Project[] {
  return projects.filter((project) => project.caseStudy !== undefined);
}

import { z } from 'zod';

const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().min(1),
  summary: z.string().min(1),
  tags: z.array(z.string().min(1)).min(1),
  context: z.string().optional(),
  repositoryUrl: z.string().url().optional(),
});

export type Project = z.infer<typeof projectSchema>;

/**
 * Selected projects migrated from the preserved portfolio.
 * Keep descriptions, tags and repository links grounded in that source.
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
  },
  {
    slug: 'automl-studio',
    title: 'AutoML Studio',
    summary:
      'An end-to-end machine-learning application for dataset upload, exploratory analysis, preprocessing, regression training, experiment tracking and model comparison, using reproducible pipelines.',
    tags: ['Python', 'MLflow', 'ZenML', 'MLOps'],
    repositoryUrl: 'https://github.com/murshi-xd/AutoML',
  },
  {
    slug: 'fittalk',
    title: 'FitTalk — Conversational AI Assistant',
    summary:
      'A user-facing conversational platform combining retrieval-based responses, domain prompts, backend APIs and application interfaces. Explored response relevance through retrieval checks, prompt iteration and user testing.',
    tags: ['Conversational AI', 'Retrieval', 'Backend APIs', 'Cloud Deployment'],
    repositoryUrl: 'https://github.com/murshi-xd/FitTalk',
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
  },
]);

export function getProjects(): Project[] {
  return projects;
}

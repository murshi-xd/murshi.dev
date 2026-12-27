import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import ProjectDetailPage, { generateStaticParams } from '@/app/projects/[slug]/page';
import { getCaseStudyProjects, getProjectBySlug } from '@/content/projects';

afterEach(cleanup);

describe('Project case studies', () => {
  it('generates static routes only for projects with structured detail', async () => {
    expect(await generateStaticParams()).toEqual([
      { slug: 'trip-duration-prediction' },
      { slug: 'automl-studio' },
      { slug: 'fittalk' },
      { slug: 'pizza-sales-analytics' },
    ]);
    expect(getCaseStudyProjects()).toHaveLength(4);
  });

  it('renders AutoML architecture and evidence without invented metrics', async () => {
    const page = await ProjectDetailPage({ params: Promise.resolve({ slug: 'automl-studio' }) });
    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('AutoML Studio');
    expect(screen.getByRole('heading', { name: 'The main building blocks.' })).toBeInTheDocument();
    expect(screen.getByText(/ZenML orchestrates the ML pipeline/i)).toBeInTheDocument();
    expect(screen.getByText(/No independently verified model-accuracy improvement/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Explore source repository/i })).toHaveAttribute('href', 'https://github.com/murshi-xd/AutoML');
  });

  it('renders FitTalk RAG as a separate architecture layer', async () => {
    const page = await ProjectDetailPage({ params: Promise.resolve({ slug: 'fittalk' }) });
    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('FitTalk — Conversational AI Assistant');
    expect(screen.getByText(/BAAI\/bge-small-en-v1.5 embeddings/i)).toBeInTheDocument();
    expect(screen.getByText(/uses a GPT-4o-mini model through LangChain RetrievalQA/i)).toBeInTheDocument();
    expect(screen.getByText(/does not publish a formal retrieval-quality evaluation/i)).toBeInTheDocument();
  });

  it('records the NYC Taxi comparison and its source-document caveat', async () => {
    const page = await ProjectDetailPage({ params: Promise.resolve({ slug: 'trip-duration-prediction' }) });
    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Trip Duration Prediction');
    expect(screen.getByText(/Multiple Linear Regression, Random Forest Regressor and XGBoost Regressor/i)).toBeInTheDocument();
    expect(screen.getByText(/without declaring a definitive winner/i)).toBeInTheDocument();
  });

  it('renders Pizza Sales dashboard artefacts and avoids impact claims', async () => {
    const page = await ProjectDetailPage({ params: Promise.resolve({ slug: 'pizza-sales-analytics' }) });
    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Pizza Sales Analytics');
    expect(screen.getByText(/Tableau workbook and two dashboard screenshots/i)).toBeInTheDocument();
    expect(screen.getByText(/No verified sales uplift/i)).toBeInTheDocument();
  });

  it('keeps projects without reviewed detail out of case-study routes', () => {
    expect(getProjectBySlug('energy-efficient-neural-networks')?.caseStudy).toBeUndefined();
  });
});

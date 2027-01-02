import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import ProjectDetailPage, { generateStaticParams } from '@/app/projects/[slug]/page';
import { getCaseStudyProjects, projectCardText } from '@/content/projects';

afterEach(cleanup);

describe('Project case studies', () => {
  it('generates a static route for every project with structured detail', async () => {
    expect(await generateStaticParams()).toEqual([
      { slug: 'saha-care' },
      { slug: 'ai-agent-platform' },
      { slug: 'mercantile' },
      { slug: 'speech-to-text-evaluation' },
      { slug: 'multilingual-knowledge-search' },
      { slug: 'cloud-releases-as-code' },
      { slug: 'geometry-aware-retrieval' },
      { slug: 'trip-duration-prediction' },
      { slug: 'automl-studio' },
      { slug: 'fittalk' },
      { slug: 'hotel-booking-cancellations' },
      { slug: 'sculpt-pilates-club' },
      { slug: 'pearl-and-oud' },
      { slug: 'energy-efficient-neural-networks' },
      { slug: 'image-classification-transfer-learning' },
    ]);
    expect(getCaseStudyProjects()).toHaveLength(15);
  });

  it('renders AutoML architecture and evidence without invented metrics', async () => {
    const page = await ProjectDetailPage({ params: Promise.resolve({ slug: 'automl-studio' }) });
    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('AutoML Studio: from a dataset to tracked model runs');
    expect(screen.getByRole('heading', { name: 'The main building blocks.' })).toBeInTheDocument();
    expect(screen.getByText(/ZenML orchestrates the ML pipeline/i)).toBeInTheDocument();
    expect(screen.getByText(/No independently verified model-accuracy improvement/i)).toBeInTheDocument();
  });

  it('opens with the words of its card and a button to any public source, and no tags', async () => {
    for (const project of getCaseStudyProjects()) {
      const { unmount } = render(
        await ProjectDetailPage({ params: Promise.resolve({ slug: project.slug }) }),
      );
      const { title, text } = projectCardText(project);
      const heading = screen.getByRole('heading', { level: 1, name: title });
      const opening = within(heading.closest('header') as HTMLElement);

      expect(opening.getByText(text)).toBeInTheDocument();
      const source = project.repositoryUrl
        ? { label: 'View source code', url: project.repositoryUrl }
        : project.website;
      expect(opening.queryAllByRole('link')).toHaveLength(source ? 1 : 0);
      if (source) {
        expect(opening.getByRole('link', { name: source.label })).toHaveAttribute('href', source.url);
      }
      expect(opening.queryByRole('list')).not.toBeInTheDocument();
      // The longer introduction and the technologies are further down, once each.
      expect(screen.getByText(project.caseStudy!.introduction)).toBeInTheDocument();
      expect(screen.getByText(project.tags.join(' · '))).toBeInTheDocument();
      unmount();
    }
  });

  it('renders FitTalk RAG as a separate architecture layer', async () => {
    const page = await ProjectDetailPage({ params: Promise.resolve({ slug: 'fittalk' }) });
    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('FitTalk: real-time chat with its own AI assistant');
    expect(screen.getByText(/BAAI\/bge-small-en-v1.5 embeddings/i)).toBeInTheDocument();
    expect(screen.getByText(/uses a GPT-4o-mini model through LangChain RetrievalQA/i)).toBeInTheDocument();
    expect(screen.getByText(/does not publish a formal retrieval-quality evaluation/i)).toBeInTheDocument();
  });

  it('gives the taxi result with its baseline, the mistake behind it and its limits', async () => {
    const page = await ProjectDetailPage({ params: Promise.resolve({ slug: 'trip-duration-prediction' }) });
    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Predicting how long a New York taxi trip will take');
    expect(screen.getByText(/81% of predictions within 5 minutes/)).toBeInTheDocument();
    expect(screen.getByText(/Always guessing the average is off by 7.2 minutes/)).toBeInTheDocument();
    expect(screen.getByText(/two of them gave away the answer/)).toBeInTheDocument();
    expect(screen.getByText(/only the planned distance is known/)).toBeInTheDocument();
  });

  it('gives the research its negative result, its target and the claims it withdrew', async () => {
    const page = await ProjectDetailPage({ params: Promise.resolve({ slug: 'geometry-aware-retrieval' }) });
    render(page);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Testing whether the shape of embedding data can improve AI search or reveal when it fails');
    expect(screen.getByText(/by 0.002 on average. The plan needed at least 0.02/)).toBeInTheDocument();
    expect(screen.getByText(/I withdrew those claims/)).toBeInTheDocument();
    expect(screen.getByText(/has not been peer reviewed/)).toBeInTheDocument();
  });

  it('describes Saha from its public website, without internal detail', async () => {
    const page = await ProjectDetailPage({ params: Promise.resolve({ slug: 'saha-care' }) });
    const { container } = render(page);

    for (const link of screen.getAllByRole('link', { name: 'Visit Saha' })) {
      expect(link).toHaveAttribute('href', 'https://www.saha.co.uk');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
    expect(screen.getByText(/Registration is not approval or endorsement/)).toBeInTheDocument();
    expect(screen.queryByText(/repository/i)).not.toBeInTheDocument();
    // Suppliers, internals and unreleased features stay out of the public study.
    expect(container.querySelector('article')?.textContent).not.toMatch(
      /LangGraph|Pinecone|MongoDB|Terraform|Fargate|OpenRouter|WhatsApp|differential|staging|endpoint/i,
    );
  });

  it('says whose work the Saha engineering studies are, and names no supplier, fault or amount', async () => {
    for (const slug of [
      'ai-agent-platform',
      'speech-to-text-evaluation',
      'multilingual-knowledge-search',
      'cloud-releases-as-code',
    ]) {
      const { container, unmount } = render(
        await ProjectDetailPage({ params: Promise.resolve({ slug }) }),
      );

      expect(screen.getByText(/^Team work on Saha’s platform\. My part was /)).toBeInTheDocument();
      expect(container.querySelector('article')?.textContent).not.toMatch(
        /Deepgram|Whisper|Transcribe|Twilio|Vapi|Polly|OpenRouter|Bedrock|Pinecone|MongoDB|WhatsApp|NHS|[£$€]\s?\d/i,
      );
      unmount();
    }
  });

  it('calls the AuraDev studies team projects and links to their public pages', async () => {
    for (const slug of ['mercantile', 'sculpt-pilates-club', 'pearl-and-oud']) {
      const { unmount } = render(await ProjectDetailPage({ params: Promise.resolve({ slug }) }));

      expect(screen.getByText(/This was a team project/)).toBeInTheDocument();
      for (const link of screen.getAllByRole('link', { name: 'View on AuraDev' })) {
        expect(link).toHaveAttribute('href', `https://auradev.in/work/${slug}`);
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      }
      unmount();
    }
  });

  it('gives the two university projects their results and the mistakes found later', async () => {
    const { unmount } = render(
      await ProjectDetailPage({ params: Promise.resolve({ slug: 'energy-efficient-neural-networks' }) }),
    );
    expect(screen.getByText(/68.4% of the test images correctly, and the spiking network 42.7%/)).toBeInTheDocument();
    expect(screen.getByText(/covered its whole training run, so I have left that comparison out/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What the work found.' })).toBeInTheDocument();
    unmount();

    render(
      await ProjectDetailPage({ params: Promise.resolve({ slug: 'image-classification-transfer-learning' }) }),
    );
    expect(screen.getByText(/Fifteen test photos are too few/)).toBeInTheDocument();
    expect(screen.getByText(/a shared setting had switched this off/)).toBeInTheDocument();
  });
});

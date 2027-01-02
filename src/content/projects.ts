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
  /** A public page about the project, for work whose code is not public. */
  website: z.object({ label: z.string().min(1), url: z.string().url() }).optional(),
  /** The day the words of the study last changed, for the sitemap. Change it only with the words. */
  updatedAt: z.string().date().optional(),
  caseStudy: caseStudySchema.optional(),
});

export type Project = z.infer<typeof projectSchema>;
export type ProjectCaseStudy = z.infer<typeof caseStudySchema>;

/**
 * Selected projects migrated from the preserved portfolio.
 * Case-study detail is added only where the public source repository, a public
 * website or project artefacts support the description. No unverified metrics are used.
 * The Saha overview is described only as its public website describes it. The four engineering
 * studies from that work explain method, common tools and measured results: no suppliers, security
 * detail, costs in money, faults or private design. Saha approves their text before release.
 */
export const projects: Project[] = z.array(projectSchema).parse([
  {
    slug: 'saha-care',
    updatedAt: '2027-01-02',
    title: 'Saha — AI-Supported Care Platform',
    summary:
      'I lead engineering, in a small team, on the platform pharmacies, optometry practices and clinics use to offer their services online. It brings the website, booking, questions, clinical review, payment, delivery and follow-up into one system.',
    tags: ['Applied AI', 'Healthcare', 'Human oversight', 'Full-stack', 'Governance'],
    context: 'Professional work · Lead Software Engineer',
    website: { label: 'Visit Saha', url: 'https://www.saha.co.uk' },
    caseStudy: {
      introduction:
        'Saha is an online platform for the care around a patient. AI gathers the answers and prepares the case. A registered professional makes every clinical decision.',
      challenge:
        'A pharmacy already has a system for dispensing. The care around it, from a patient’s first question to the follow-up, is often spread across separate tools, phone calls and paper. AI can help join it up, but in healthcare it has to know where to stop.',
      approach: [
        {
          title: 'Ask about danger first',
          detail:
            'A patient describes the problem in their own words. Questions about warning signs come before anything else, and a case that raises one goes to the right person.',
        },
        {
          title: 'Prepare the case, don’t decide it',
          detail:
            'The answers become a short summary for the clinician. When a service needs a photo, the assistant describes what it shows. Neither is a diagnosis.',
        },
        {
          title: 'Leave the decision to a person',
          detail:
            'A pharmacist, prescriber or optometrist reviews the case, decides, and records the reason. A letter to the GP is drafted for them to check, and nothing is sent until they have.',
        },
        {
          title: 'Carry it through to the end',
          detail:
            'Payment, collection or delivery, and follow-up stay attached to the same case. Each follow-up has a named owner.',
        },
      ],
      architecture: [
        {
          layer: 'For patients',
          detail:
            'A website in the pharmacy’s own name, an assistant that answers from approved content, guided questions, and booking in person, by phone or by video.',
        },
        {
          layer: 'For clinicians',
          detail:
            'Prepared cases to review, decisions signed with a reason, draft GP letters and scheduled follow-ups.',
        },
        {
          layer: 'For the pharmacy team',
          detail:
            'Services, payments, orders and delivery in one place. Staff describe a new service page, the system drafts it, and it goes live only when they publish it.',
        },
        {
          layer: 'For governance',
          detail:
            'Documents with versions, approvals and read-and-confirm, checks against professional registers, and a record of each action.',
        },
      ],
      evidence: [
        'Saha’s website lists what each assistant does and where it stops.',
        'The clinical triage and support system is registered with the MHRA as a Class I medical device. Registration is not approval or endorsement.',
        'Saha publishes its data protection registration, Cyber Essentials certification and NHS data security status.',
      ],
      limitations: [
        'This is the product as Saha describes it in public. How it is built, and any internal results, are left out on purpose.',
        'It is a team’s work. I lead the engineering; the clinical content and clinical decisions belong to qualified professionals.',
      ],
      takeaway:
        'The useful question was not how much AI could do, but where it should stop. Giving each assistant one job and a clear limit makes it something a professional can rely on and check.',
    },
  },
  {
    slug: 'ai-agent-platform',
    updatedAt: '2027-01-02',
    title: 'AI Agent Platform',
    summary:
      'A shared base for more than 25 AI agents. Each one gets the same checks, limits, tests and records, and only the tools and knowledge its job needs.',
    tags: ['Python', 'LangGraph', 'FastAPI', 'Evaluation', 'Guardrails'],
    context: 'Professional work · Lead Software Engineer',
    website: { label: 'Visit Saha', url: 'https://www.saha.co.uk' },
    caseStudy: {
      introduction:
        'Healthcare staff and patients need different kinds of help: reading a document, answering a question, drafting a letter. I designed one platform that all of these agents are built on, so safety is part of the base and not added to each one later.',
      challenge:
        'One AI assistant is easy to demonstrate. More than 25 are hard to keep safe, because each can give a wrong answer, use the wrong tool or see data it should not. Building the protections again for every agent would be slow, and one would eventually be missed.',
      approach: [
        {
          title: 'Put the protections in the base',
          detail:
            'Every agent is made in the same way, with checks on what goes in and what comes out, call limits and usage records. A new agent starts with these already in place.',
        },
        {
          title: 'Give each agent one job',
          detail:
            'An agent gets its own instructions, and only the tools and knowledge that job needs. An agent that answers questions about stock cannot open a clinical record.',
        },
        {
          title: 'Keep personal data away from the model',
          detail:
            'On the main routes, details that identify a person are replaced with placeholders before the text reaches the model, then put back in the reply.',
        },
        {
          title: 'Test it like a new member of staff',
          detail:
            'Agents answer set questions, trick questions and emergencies. The tests look for wrong or made-up answers, leaked personal data and misuse of tools.',
        },
        {
          title: 'Keep watching after release',
          detail:
            'Alarms cover errors, slow replies, cost and how often a safety check steps in. Wording can be tested before it is published, and put back if it does not work.',
        },
      ],
      architecture: [
        {
          layer: 'Analysers',
          detail:
            'Read images and PDFs and return structured data that other software can check.',
        },
        {
          layer: 'Chat and phone agents',
          detail:
            'Collect answers, respond to questions and pass requests to staff.',
        },
        {
          layer: 'Staff assistants',
          detail:
            'Answer questions about orders, stock and business figures, within what that person is allowed to see.',
        },
        {
          layer: 'Writers',
          detail:
            'Draft summaries, letters, documents and website content for a person to check.',
        },
      ],
      evidence: [
        'More than 25 agents are registered on the one platform.',
        '78% of the input sent to the models was reused from cache, measured across more than 19,000 calls.',
        'Alarms and evaluation runs are set up in code, so they are the same each time.',
      ],
      limitations: [
        'Team work on Saha’s platform. My part was creating the shared platform and building or leading most of the agents. Colleagues also built and extended some of them.',
        'Agents are at different stages, because each one has to pass its tests and be approved before it is used.',
        'Removing personal data uses pattern rules. It is one layer of protection beside access control, not a guarantee.',
        'A qualified person makes every clinical decision.',
      ],
      takeaway:
        'The model is the easy part to change. The lasting work is the base around it: what an agent may see, what it may do, how it is tested and who is responsible for the decision.',
    },
  },
  {
    slug: 'mercantile',
    updatedAt: '2027-01-02',
    title: 'Mercantile — Point of Sale and Stock Platform',
    summary:
      'A freelance team project with AuraDev: one system for shops that joins checkout, stock, purchasing, suppliers, customers and reporting, and keeps each business’s data separate.',
    tags: ['Next.js', 'TypeScript', 'Spring Boot', 'PostgreSQL'],
    context: 'Freelance · Team project with AuraDev',
    website: { label: 'View on AuraDev', url: 'https://auradev.in/work/mercantile' },
    caseStudy: {
      introduction:
        'Mercantile is a web platform that runs the daily work of a shop: selling, buying in, counting stock and seeing how business is going. Several businesses can use it, each kept apart from the others.',
      challenge:
        'Every sale changes the stock, and so does every delivery. When the till, the stock list and the purchase orders are kept separately, they soon disagree. They need to share one record, and the rules behind it have to hold for every business on the platform.',
      approach: [
        {
          title: 'Make selling quick',
          detail:
            'Staff search for a product or scan its barcode, add the customer, and take cash, card, UPI, split or credit payments. A bill can be put on hold and finished later.',
        },
        {
          title: 'Record every stock movement',
          detail:
            'Sales, purchases and manual adjustments each leave a record, so a stock count can be traced back to what changed it.',
        },
        {
          title: 'Follow a purchase to the end',
          detail:
            'An order to a supplier moves from draft to paid, with reorder levels to show what is running low.',
        },
        {
          title: 'Keep the rules on the server',
          detail:
            'Sign-in, permissions, tax, stock changes and the audit record are enforced by the backend, so they don’t depend on what the screen allows.',
        },
      ],
      architecture: [
        {
          layer: 'Frontend',
          detail:
            'Next.js, React and TypeScript, with Tailwind CSS and TanStack Query.',
        },
        {
          layer: 'Backend',
          detail:
            'Java and Spring Boot, holding the business rules for sales, tax, purchasing and stock.',
        },
        {
          layer: 'Database',
          detail:
            'PostgreSQL, with Flyway managing changes to its structure.',
        },
        {
          layer: 'Access',
          detail:
            'Token sign-in and role permissions, with each business’s data kept separate.',
        },
      ],
      evidence: [
        'AuraDev’s case study describes the features, the approach and the technology.',
        'It links to the platform’s live website.',
        'AuraDev designed and developed the product, from the checkout screens to the backend rules and reports.',
      ],
      limitations: [
        'This was a team project. The study describes what the team delivered, not what I built alone.',
        'AuraDev publishes no sales, usage or performance figures for it, so none are given here.',
      ],
      takeaway:
        'A till is only as useful as the records behind it. Treating every sale, purchase and adjustment as a movement of the same stock is what joins the whole system up.',
    },
  },
  {
    slug: 'speech-to-text-evaluation',
    updatedAt: '2027-01-02',
    title: 'Speech to Text for Difficult Audio',
    summary:
      'Live speech to text for dictation and phone calls, and the test I built to choose between speech engines using noise, accents and poor phone lines.',
    tags: ['TypeScript', 'Node.js', 'Speech to text', 'Streaming', 'Evaluation'],
    context: 'Professional work · Lead Software Engineer',
    website: { label: 'Visit Saha', url: 'https://www.saha.co.uk' },
    caseStudy: {
      introduction:
        'People can speak to the platform instead of typing. I built the speech connections and a test that shows which engine gets the important details right when the audio is poor.',
      challenge:
        'Speech engines are usually compared on clear recordings and overall word errors. In healthcare, one wrong word can be the name of a medicine or a date of birth. People also speak with accents, in noisy rooms and on bad phone lines.',
      approach: [
        {
          title: 'Put every engine behind one interface',
          detail:
            'The rest of the platform does not need to know which engine is in use, so engines can be compared fairly and swapped without a rewrite.',
        },
        {
          title: 'Make the test difficult on purpose',
          detail:
            'I made 448 clips from realistic sentences, with different accents and speeds, background noise, echo, quiet speech and phone-line quality. They contain made-up details only.',
        },
        {
          title: 'Score the details that matter',
          detail:
            'Each clip is marked on whether medicines, dates, amounts and numbers came back right, as well as on the usual word errors.',
        },
        {
          title: 'Measure the wait a person feels',
          detail:
            'Clips are played at natural speed. The wait is timed from the last spoken word to the finished text, for the typical case and for the slowest ones.',
        },
        {
          title: 'Start listening before the first word',
          detail:
            'A live connection opens with a moment of silence too short to hear, so it is ready when the person begins to speak.',
        },
      ],
      architecture: [
        {
          layer: 'Audio in',
          detail:
            'Dictation in the chat box and live phone calls.',
        },
        {
          layer: 'Speech engines',
          detail:
            'Several engines behind one interface, chosen by a setting.',
        },
        {
          layer: 'Detail checks',
          detail:
            'Expected medicine and product names help the engine. A detail that looks wrong is flagged, never changed silently.',
        },
        {
          layer: 'Test kit',
          detail:
            'The same clips and scoring for every engine, so a new one can be judged in the same way.',
        },
      ],
      evidence: [
        'The best engine got 96% of the spoken details right across the 448 difficult clips.',
        'Its typical wait was 0.5 seconds after the person stopped speaking, and nine in ten waits were 0.7 seconds or less.',
        'Live connections opened in under 0.3 seconds on test phone calls.',
      ],
      limitations: [
        'Team work on Saha’s platform. My part was building nearly all of the speech work and the test. A colleague has since extended the phone agent.',
        'The clips used computer voices, so these are engineering results and not clinical ones.',
        'Results differ between languages. No single engine was best in all of those I tested.',
        'Real calls will bring problems that a prepared test does not.',
      ],
      takeaway:
        'The right engine depends on which mistakes matter. Testing with difficult audio, and scoring the details people rely on, gave a more useful answer than a general accuracy figure.',
    },
  },
  {
    slug: 'multilingual-knowledge-search',
    updatedAt: '2027-01-02',
    title: 'Multilingual Knowledge Search',
    summary:
      'A search over approved documents and web pages that lets an AI assistant answer from a trusted source, tested with questions in seven languages.',
    tags: ['Python', 'PostgreSQL', 'pgvector', 'RAG', 'Data pipelines'],
    context: 'Professional work · Lead Software Engineer',
    website: { label: 'Visit Saha', url: 'https://www.saha.co.uk' },
    caseStudy: {
      introduction:
        'Before an assistant answers, it looks for the right passage in approved content. I built the search, and the pipelines that keep that content clean and up to date.',
      challenge:
        'Guidance changes, and most of it is written in English, while the people asking may not use English. The search has to find the right passage by meaning, leave out old text, and never show one organisation’s documents to another.',
      approach: [
        {
          title: 'Decide access before searching',
          detail:
            'The server sets which documents a question may reach. The AI model cannot widen that, and the database applies the limit as well.',
        },
        {
          title: 'Prepare documents with care',
          detail:
            'Each document is split by section, with tables kept whole, and checked for personal data before it is added.',
        },
        {
          title: 'Update only what changed',
          detail:
            'A changed document is compared with the last version. New parts are added, and old parts are deleted so they cannot be found.',
        },
        {
          title: 'Search by meaning and by word',
          detail:
            'Meaning search finds a passage written in different words or another language. Keyword search catches exact names. The two lists are joined, and the best passages are put first.',
        },
        {
          title: 'Test with real kinds of questions',
          detail:
            'A set of questions in English, Urdu, Arabic, Polish, Romanian, Punjabi and Bengali checks that the right guidance is found.',
        },
      ],
      architecture: [
        {
          layer: 'Sources',
          detail:
            'Approved documents, pharmacy web pages, travel health guidance and staff guides.',
        },
        {
          layer: 'Preparation',
          detail:
            'One shared process reads, splits, checks and indexes the content.',
        },
        {
          layer: 'Search',
          detail:
            'Meaning and keyword search together, limited to what the person may see.',
        },
        {
          layer: 'Answer',
          detail:
            'The assistant replies from the passages it found, and a record is kept of what it used.',
        },
      ],
      evidence: [
        'Questions in seven languages found the right guidance in testing.',
        'The database search step took 7 to 12 milliseconds in local tests. Preparing the question and ordering the results take longer.',
        'Nine pipelines bring in documents and web pages, and most of them use the same shared process.',
      ],
      limitations: [
        'Team work on Saha’s platform. My part was building the search and writing most of the pipeline code.',
        'The language test is a small set of questions. It shows the method works, not that every question will be answered.',
        'Speed was measured locally, not under heavy use.',
        'Automatic checks for personal data can miss something, so documents are also approved by a person.',
      ],
      takeaway:
        'Good answers start before the AI model. Clean sources, clear access rules and removing old text did as much for quality as the search method itself.',
    },
  },
  {
    slug: 'cloud-releases-as-code',
    updatedAt: '2027-01-02',
    title: 'Cloud and Releases as Code',
    summary:
      'The AWS setup and release process for a healthcare platform, written as code so that every change can be reviewed, repeated and put back.',
    tags: ['AWS', 'Terraform', 'Docker', 'CI/CD', 'Security scanning'],
    context: 'Professional work · Lead Software Engineer',
    website: { label: 'Visit Saha', url: 'https://www.saha.co.uk' },
    caseStudy: {
      introduction:
        'I look after the cloud setup and release process behind Saha’s platform. Both are written as code, so a change is planned, reviewed and recorded before it happens.',
      challenge:
        'A healthcare platform has to change often without putting its service or data at risk. Changes made by hand are hard to review and harder to undo, and cloud costs grow quietly when nobody matches the setup to real use.',
      approach: [
        {
          title: 'Describe the cloud in code',
          detail:
            'Servers, databases, storage, backups and alarms are defined in Terraform. The same definition can be reviewed, repeated and compared with what is running.',
        },
        {
          title: 'Plan, approve, then apply',
          detail:
            'A change starts as a saved plan. It is read and approved first, and only that exact plan is applied.',
        },
        {
          title: 'Check before and after merging',
          detail:
            'Code must pass 13 checks before it is merged. The staging release then runs the tests again, with security scans and checks that organisations’ data stays separate.',
        },
        {
          title: 'Release with a way back',
          detail:
            'A new version starts beside the old one. If an alarm goes off, traffic returns to the old version by itself. A person approves each production release.',
        },
        {
          title: 'Match the setup to real use',
          detail:
            'Unused services are removed, the main services grow and shrink with demand, and build machines are sized from measured use.',
        },
      ],
      architecture: [
        {
          layer: 'Code',
          detail:
            'Application and cloud changes go through the same review.',
        },
        {
          layer: 'Checks',
          detail:
            'Tests, security scans and data separation checks, run side by side to save time.',
        },
        {
          layer: 'Staging',
          detail:
            'A working copy of the platform, where live checks run after every release.',
        },
        {
          layer: 'Production',
          detail:
            'Released after approval, watched by alarms, with an automatic way back.',
        },
      ],
      evidence: [
        'More than 20 checks stand between a code change and staging sign-off.',
        'The team’s 16,000 backend tests finish in under 10 minutes on smaller, lower-cost build machines.',
        'The monthly AWS bill came down by about 15%.',
      ],
      limitations: [
        'Team work on Saha’s platform. My part was designing the setup and making 97% of the infrastructure changes. The application and its tests are the whole team’s work.',
        'The cost figure covers one period and depends on how much the platform is used.',
        'Account details, security settings and amounts of money are left out on purpose.',
      ],
      takeaway:
        'Writing the setup as code is only half of it. The value comes from the habit around it: plan, review, apply exactly what was approved, and always have a way back.',
    },
  },
  {
    slug: 'geometry-aware-retrieval',
    updatedAt: '2027-01-02',
    title: 'Geometry-Aware Retrieval',
    summary:
      'Independent research on whether the pattern of nearby results can improve AI search or show when it fails. Tested on 13,363 queries, it added almost nothing.',
    tags: ['Python', 'Vector search', 'Embeddings', 'Evaluation', 'Statistics'],
    context: 'Independent research · 2025 to 2027',
    repositoryUrl: 'https://github.com/murshi-xd/geometry-aware-retrieval',
    caseStudy: {
      introduction:
        'AI search turns text into numbers, so that texts with similar meaning sit close together. I tested whether the pattern of results around a question could make search better, or warn when it had failed. It did not help enough to be worth using.',
      challenge:
        'A search always returns something, even when the right answer is missing. An AI assistant may then reply with confidence from the wrong text. A cheap warning sign would be useful, but only if it says more than the match scores a search already gives.',
      approach: [
        {
          title: 'Start with an idea of my own',
          detail:
            'The project began in 2025 as a new way to measure how close two texts are. It adjusts for how crowded the space around them is, and how many directions their neighbours spread in.',
        },
        {
          title: 'Check my early work and withdraw what was wrong',
          detail:
            'Some early results came from random data, a fixed value left in the code or an unfair comparison. I withdrew those claims and listed each one in the public research log.',
        },
        {
          title: 'Ask a better question',
          detail:
            'Controlled tests showed the pattern did not improve the order of results. It did seem to follow how well a search had gone, so I tested it as a warning sign instead.',
        },
        {
          title: 'Fix the plan before seeing the results',
          detail:
            'For the largest test I wrote down the data, the method and what would count as success first. The method was also tried on invented answers, to show that it could find a real effect and would not find a false one.',
        },
        {
          title: 'Give the idea a fair chance',
          detail:
            'My original measure was tuned with 480 combinations of settings. A copy without the new part was tuned in the same way, and it did just as well.',
        },
      ],
      architecture: [
        {
          layer: 'Data',
          detail:
            'Public search collections with known correct answers, and a public test of an AI assistant’s memory.',
        },
        {
          layer: 'Signals',
          detail:
            'The pattern of nearby results, called local intrinsic dimensionality, beside simple signals taken from the match scores.',
        },
        {
          layer: 'Evaluation',
          detail:
            'Settings chosen on some queries and scored on others, with a 95% range for each main result.',
        },
        {
          layer: 'Public record',
          detail:
            'Code, tests, saved results, the test plan and a log of every phase, including the ones that failed.',
        },
      ],
      evidence: [
        'In the largest test, on 13,363 queries, adding the pattern improved the prediction of search quality by 0.002 on average. The plan needed at least 0.02.',
        'Used alone, the pattern did follow search quality, but the gap between the match scores followed it more closely in all three large collections.',
        'On 500 questions about long chat histories, it was no better than the top match score at spotting a question with no answer.',
      ],
      limitations: [
        'This is independent work and has not been peer reviewed.',
        'All the search tests were in English.',
        'The large collections mark only a few correct passages for each query, which could hide part of an effect.',
        'I did not test whether acting on the signal would improve an AI system’s answers.',
      ],
      takeaway:
        'Try the simplest version of an idea first, against the simplest alternative. A clear “no”, with the evidence in public, is a useful result.',
    },
  },
  {
    slug: 'trip-duration-prediction',
    updatedAt: '2027-01-02',
    title: 'Trip Duration Prediction',
    summary:
      'An analysis of all 10.9 million yellow taxi trips in New York City in January 2016, and a model that predicts how long a trip will take. The best model is off by 3.2 minutes on average.',
    tags: ['Python', 'XGBoost', 'scikit-learn', 'pandas'],
    repositoryUrl: 'https://github.com/murshi-xd/NYC-taxi-eda-and-trip-duration-prediction',
    caseStudy: {
      introduction:
        'The project studies when and how New York travels by taxi, then compares three models on how closely they can predict the length of a trip.',
      challenge:
        'My first version reported a perfect score. That was too good to be true: the columns were chosen by position, and two of them gave away the answer. The real problem became building a model that only knows what could be known before a trip starts.',
      approach: [
        {
          title: 'Clean the trip records',
          detail:
            'Invalid trips were removed, such as those with no distance, or lasting under a minute or over 3 hours. That was 1.2% of the data.',
        },
        {
          title: 'Look at how people travel',
          detail:
            'Trips were busiest at 6 pm and 7 pm and on Fridays, and longest around 3 pm. A blizzard on Saturday 23 January cut the day to about 77,000 trips.',
        },
        {
          title: 'Find and fix the leak',
          detail:
            'The trip’s own duration, and a speed calculated from it, had slipped into the inputs. Columns are now chosen by name, and the notebook checks that the leaked ones are left out.',
        },
        {
          title: 'Compare the models fairly',
          detail:
            'Linear regression, random forest and XGBoost were each trained on 800,000 trips and tested on 200,000 others, next to a baseline that always guesses the average.',
        },
      ],
      architecture: [
        {
          layer: 'Source data',
          detail:
            'Yellow taxi trip records for January 2016, published by the NYC Taxi and Limousine Commission.',
        },
        {
          layer: 'Inputs',
          detail:
            'Distance, pickup hour, weekday, passenger count, vendor and rate code.',
        },
        {
          layer: 'Models',
          detail: 'A simple baseline, linear regression, random forest and XGBoost.',
        },
        {
          layer: 'Checks',
          detail:
            'Average error, RMSE and R² on trips the models had not seen, and a check for leaked columns.',
        },
      ],
      evidence: [
        'XGBoost was best: off by 3.2 minutes on average, with 81% of predictions within 5 minutes.',
        'Always guessing the average is off by 7.2 minutes, linear regression by 4.0 and random forest by 3.3.',
        'The notebook, results table and the explanation of the mistake are all in the public repository.',
      ],
      limitations: [
        'The model uses the distance actually driven. Before a real trip only the planned distance is known, so live results could be slightly worse.',
        'It underestimates trips of over an hour by about 25 minutes on average.',
        'One month of data, including a blizzard, may not represent other seasons.',
      ],
      takeaway:
        'A perfect score is a reason to look harder. The corrected result is lower, and it is the one worth publishing.',
    },
  },
  {
    slug: 'automl-studio',
    updatedAt: '2026-12-27',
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
    updatedAt: '2026-12-27',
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
    slug: 'hotel-booking-cancellations',
    updatedAt: '2027-01-02',
    title: 'Hotel Booking Cancellations',
    summary:
      'An R project on 119,390 bookings from two hotels: why bookings are cancelled, and which ones are likely to be. In the 20% the model rates most risky, 66% were cancelled, compared with 35% overall.',
    tags: ['R', 'Logistic regression', 'Random forest', 'XGBoost'],
    repositoryUrl: 'https://github.com/murshi-xd/Hotel_cancel_prediction_R',
    caseStudy: {
      introduction:
        'The project looks at what cancelled bookings have in common, then ranks new bookings by risk so a hotel knows who to contact first.',
      challenge:
        'My original coursework reported over 99% accuracy. The data has a column that says whether the booking was cancelled, and the model had been given it. The work had to be redone using only what is known when a booking is made.',
      approach: [
        {
          title: 'Explore why people cancel',
          detail:
            'Booking early matters most: 40% of bookings made over 180 days ahead were cancelled, compared with 8% of those made in the last week.',
        },
        {
          title: 'Remove what gives the answer away',
          detail:
            'The booking status was taken out, and so were parking spaces, which are only recorded for guests who arrive. Repeated rows were removed so the same booking could not be in both training and test data.',
        },
        {
          title: 'Test on later bookings',
          detail:
            'The models learn from arrivals up to 2 May 2017 and are tested on the 17,387 bookings after that, as a hotel would use them.',
        },
      ],
      architecture: [
        {
          layer: 'Source data',
          detail:
            'A public set of bookings from a city hotel and a resort hotel, with arrivals between July 2015 and August 2017.',
        },
        {
          layer: 'Analysis',
          detail: 'An R script that cleans the data, explores it and draws the charts.',
        },
        {
          layer: 'Models',
          detail: 'Logistic regression, random forest and XGBoost, next to a simple baseline.',
        },
      ],
      evidence: [
        'In the 20% of bookings rated most risky, 66% were cancelled, compared with 35% of all bookings tested.',
        'Logistic regression was the most accurate at 72.5%, while XGBoost was slightly better at ranking by risk.',
        'The data, script and results are in the public repository.',
      ],
      limitations: [
        'At the standard cut-off every model misses over half of the cancellations. They are better for deciding who to contact first than for judging one booking.',
        'Two hotels over two years may not represent others.',
      ],
      takeaway:
        'The simplest model did about as well as the complex ones. What made the difference was checking what each column could really know.',
    },
  },
  {
    slug: 'sculpt-pilates-club',
    updatedAt: '2027-01-02',
    title: 'SCULPT Pilates Club App',
    summary:
      'A freelance team project with AuraDev: the iOS and Android app for a Pilates studio in Doha, where members find classes, book, buy packages and get updates. The work improved Android navigation and prepared releases for both app stores.',
    tags: ['React Native', 'Redux', 'Firebase', 'iOS & Android'],
    context: 'Freelance · Team project with AuraDev',
    website: { label: 'View on AuraDev', url: 'https://auradev.in/work/sculpt-pilates-club' },
    caseStudy: {
      introduction:
        'SCULPT is the members’ app for a Pilates studio in Doha. Members use it on iPhone or Android to find a class, book a place, manage their package and hear from the studio.',
      challenge:
        'Booking a class sounds simple, but it depends on things that keep changing: the timetable, the places left and what the member’s package allows. The app was also in real use, so it had to keep improving without getting in members’ way.',
      approach: [
        {
          title: 'Show what’s on and what’s left',
          detail:
            'Members browse classes by date and see the trainer and the remaining places before they book.',
        },
        {
          title: 'Keep membership in one place',
          detail:
            'Packages, offers, coupons, payments and the member’s profile sit alongside their bookings.',
        },
        {
          title: 'Keep members up to date',
          detail:
            'Push notifications, studio announcements and calendar reminders help members keep track of their classes.',
        },
        {
          title: 'Improve it and release it',
          detail:
            'The team improved navigation on Android, made the app handle loading and failed requests better, and prepared releases for both platforms.',
        },
      ],
      architecture: [
        {
          layer: 'Mobile app',
          detail:
            'One React Native app for iOS and Android, built from reusable screens and components.',
        },
        {
          layer: 'State and storage',
          detail:
            'Redux, with the session saved on the phone between visits.',
        },
        {
          layer: 'Notifications',
          detail:
            'Firebase Cloud Messaging for push updates.',
        },
        {
          layer: 'Releases',
          detail:
            'Google Play for Android and TestFlight for iOS.',
        },
      ],
      evidence: [
        'AuraDev’s case study describes it as a production app and shows its screens.',
        'The page lists the features, the technology and what the team worked on.',
        'AuraDev’s part was to maintain and improve the app and prepare its releases.',
      ],
      limitations: [
        'This was a team project. The study describes what the team delivered, not what I built alone.',
        'AuraDev publishes no sales, usage or performance figures for it, so none are given here.',
      ],
      takeaway:
        'Much of the work on a mobile app comes after the first version: steadier navigation, clearer handling of failures, and releases that members can rely on.',
    },
  },
  {
    slug: 'pearl-and-oud',
    updatedAt: '2027-01-02',
    title: 'Pearl & Oud — Luxury Perfume Shop',
    summary:
      'A freelance team project with AuraDev: an online perfume shop for Qatar, with checkout and card payment for customers, and stock, orders, suppliers and expenses for the owner.',
    tags: ['React', 'Laravel', 'SkipCash', 'E-commerce'],
    context: 'Freelance · Team project with AuraDev',
    website: { label: 'View on AuraDev', url: 'https://auradev.in/work/pearl-and-oud' },
    caseStudy: {
      introduction:
        'Pearl & Oud is an online perfume shop for Qatar. It has two sides: a shop for customers, and a back office where the owner runs the business.',
      challenge:
        'You can’t smell a perfume through a screen, so the shop has to describe it well. Behind the shop, the same products need prices, stock, suppliers, orders and expenses kept in order.',
      approach: [
        {
          title: 'Help people choose',
          detail:
            'Customers browse collections, read the fragrance notes, compare versions of a scent, save a wishlist and read reviews.',
        },
        {
          title: 'Ask for sign-in late',
          detail:
            'Visitors can look around as guests and only sign in at checkout.',
        },
        {
          title: 'Plan for failed payments',
          detail:
            'Customers can pay by card or cash on delivery, and a card payment that doesn’t go through can be recovered.',
        },
        {
          title: 'Give the owner the full picture',
          detail:
            'Products, prices, stock, orders, shipments, suppliers, expenses and profit are managed in the same system.',
        },
      ],
      architecture: [
        {
          layer: 'Shop and back office',
          detail:
            'React and Laravel.',
        },
        {
          layer: 'Payments',
          detail:
            'SkipCash for card payments, with cash on delivery as the other choice.',
        },
        {
          layer: 'Operations',
          detail:
            'Stock, orders, shipments, promotions, suppliers and expenses.',
        },
      ],
      evidence: [
        'AuraDev’s case study describes both the shop and the back office.',
        'The page lists the features and the technology.',
        'AuraDev shaped both the customer’s side and the tools behind it.',
      ],
      limitations: [
        'This was a team project. The study describes what the team delivered, not what I built alone.',
        'AuraDev publishes no sales, usage or performance figures for it, so none are given here.',
      ],
      takeaway:
        'A beautiful shop front is half the job. The other half is the quieter system that keeps stock, orders and money straight every day.',
    },
  },
  {
    slug: 'energy-efficient-neural-networks',
    updatedAt: '2027-01-02',
    title: 'Image Classification & Energy-Efficient Neural Networks',
    summary:
      'My MSc dissertation compared a CNN and a spiking neural network on the CIFAR-10 images. The spiking network used 20% less memory, and about 8% less power in readings taken during training, but was much less accurate: 42.7% compared with 68.4%.',
    tags: ['PyTorch', 'snnTorch', 'CNN', 'SNN', 'CIFAR-10'],
    context: 'MSc dissertation · Research project',
    caseStudy: {
      introduction:
        'For my MSc dissertation I built and trained two image classifiers, a standard CNN and a spiking neural network, and measured what each one gained and gave up.',
      challenge:
        'Neural networks need a lot of computing power, and that uses energy. Spiking networks copy an idea from the brain: a neuron does nothing until it has enough input to fire. The question was how much accuracy that saving would cost.',
      approach: [
        {
          title: 'Build a standard network to compare with',
          detail:
            'The CNN is a VGG9: four blocks of convolution layers, then three fully connected layers. Its training images were cropped, flipped and rotated so that it would learn general features.',
        },
        {
          title: 'Build a spiking network',
          detail:
            'The spiking network has one hidden layer of 1,000 neurons. Each neuron builds up its input over 25 time steps and fires when it passes a threshold.',
        },
        {
          title: 'Train both on the same images',
          detail:
            'Both learned to sort CIFAR-10 images into ten classes, such as aircraft, cats and ships, on the same graphics card for up to 30 rounds.',
        },
        {
          title: 'Record accuracy, memory and power',
          detail:
            'Accuracy came from test images. Memory was what the program was using at the end. The graphics card’s power draw was read once a minute during training, and the readings were added up.',
        },
      ],
      architecture: [
        {
          layer: 'Images',
          detail: 'CIFAR-10: 60,000 small colour pictures in ten classes, with 10,000 kept for testing.',
        },
        {
          layer: 'CNN',
          detail: 'VGG9 in PyTorch, with eight convolution layers and three fully connected layers.',
        },
        {
          layer: 'Spiking network',
          detail: 'Two fully connected layers of leaky integrate-and-fire neurons, in snnTorch.',
        },
        {
          layer: 'Measurement',
          detail: 'Test accuracy, a confusion matrix, program memory and power readings from nvidia-smi.',
        },
      ],
      evidence: [
        'The CNN classified 68.4% of the test images correctly, and the spiking network 42.7%. Guessing would get 10%.',
        'The spiking network’s program used 4,360 MB of memory, compared with 5,467 MB for the CNN: 20% less.',
        'Its power readings during training added up to about 8% less than the CNN’s.',
      ],
      limitations: [
        'The two networks were not the same size or type. The spiking one was much simpler and had no convolution layers, so the gap is not only the effect of spiking.',
        'Power was sampled once a minute during training only. It is a rough guide, not a measurement of the energy used for each answer.',
        'The dissertation also reported a time for each network. Checking the code again, I found that the spiking network’s figure covered its whole training run, so I have left that comparison out.',
        'Both ran on an ordinary graphics card. Spiking networks are designed for special chips, which were not tested.',
      ],
      takeaway:
        'A saving only matters beside what it costs. Here, a little less memory and power came with a large drop in accuracy, and a fair answer would need two networks of the same shape.',
    },
  },
  {
    slug: 'image-classification-transfer-learning',
    updatedAt: '2027-01-02',
    title: 'Image Classification with Transfer Learning',
    summary:
      'Compared traditional image features and machine-learning classifiers with a fine-tuned ResNet-18 on 75 photos of five objects, to see what transfer learning adds when there is very little data.',
    tags: ['PyTorch', 'ResNet-18', 'HOG', 'scikit-learn', 'Computer Vision'],
    context: 'Academic project · 2024',
    caseStudy: {
      introduction:
        'A university project that sorts photos of a cap, a cube, playing cards, a screwdriver and a torch. I solved it in two ways: with hand-made image features, and with a network that had already learned from millions of other pictures.',
      challenge:
        'A deep network normally needs thousands of examples. This set has 75 photos, 15 of each object. The question was whether a network trained on other pictures could still learn from so few, and how a simpler method would compare.',
      approach: [
        {
          title: 'Start with a simple method',
          detail:
            'Each photo was turned into a description of its edges and their directions, known as HOG features. Gradient boosting and random forest classifiers then learned from those descriptions.',
        },
        {
          title: 'Test whether fewer features would do',
          detail:
            'I shortened the descriptions with principal component analysis, keeping 95% of the variation, and trained the random forest again.',
        },
        {
          title: 'Reuse a trained network',
          detail:
            'A ResNet-18 already trained on ImageNet kept most of what it knew. Only its last block and a new final layer for the five objects were trained.',
        },
        {
          title: 'Stop before it memorises',
          detail:
            '45 photos were used for training, 15 to decide when to stop and 15 for the final test. Training ended after 20 rounds without improvement, and the best version was kept.',
        },
      ],
      architecture: [
        {
          layer: 'Photos',
          detail: 'The MathWorks Merch set: 75 colour photos of five objects.',
        },
        {
          layer: 'Traditional route',
          detail: 'HOG features from scikit-image, then gradient boosting or a random forest in scikit-learn.',
        },
        {
          layer: 'Deep learning route',
          detail: 'A pretrained ResNet-18 in PyTorch, with its last block and final layer trained on the photos.',
        },
        {
          layer: 'Evaluation',
          detail: 'Accuracy, precision, recall and a confusion matrix on photos kept aside for testing.',
        },
      ],
      evidence: [
        'The fine-tuned ResNet-18 got all 15 of its test photos right.',
        'The random forest got 13 of 15 right, and 12 of 15 with the shortened features.',
        'Gradient boosting got 4 of 15 right with the settings I used.',
      ],
      limitations: [
        'Fifteen test photos are too few for a firm result. One photo changes the score by almost seven points.',
        'The two routes were tested on different random sets of photos, so their scores are not an exact comparison.',
        'I planned to vary the training photos by cropping, flipping and rotating them. Checking the code again, I found that a shared setting had switched this off.',
        'The photos are clean and similar. Results on everyday pictures would be lower.',
      ],
      takeaway:
        'With very little data, starting from a trained network is a strong choice. The simple method came close, though, so it is always worth trying first.',
    },
  },
]);

/** What a project's card says: a title and a line, each short enough for two lines on a card. */
const cardTexts: Record<string, { title: string; text: string }> = {
  'saha-care': {
    title: 'Saha: AI prepares the case, a professional decides',
    text: 'The platform I lead engineering on, joining up a patient’s care from first question to follow-up.',
  },
  'ai-agent-platform': {
    title: 'One shared platform for more than 25 AI agents',
    text: 'Checks, tools, tests and records built once, so every new agent starts from a safe base.',
  },
  'speech-to-text-evaluation': {
    title: 'Turning difficult audio into text you can check',
    text: 'Speech engines compared on noise, accents and bad phone lines, scored on key details.',
  },
  'multilingual-knowledge-search': {
    title: 'Searching trusted documents in seven languages',
    text: 'Ask in one language and find the right passage in another, within what you may see.',
  },
  'cloud-releases-as-code': {
    title: 'Cloud and releases written as code',
    text: 'Each change is planned, checked and approved, and a bad release can switch itself back.',
  },
  mercantile: {
    title: 'Mercantile: one system for running a shop',
    text: 'Checkout, stock, purchasing and reports together. A freelance team project with AuraDev.',
  },
  'sculpt-pilates-club': {
    title: 'SCULPT: a Pilates studio’s app for booking classes',
    text: 'Classes, packages and updates on iOS and Android. A freelance team project with AuraDev.',
  },
  'pearl-and-oud': {
    title: 'Pearl & Oud: a luxury perfume shop for Qatar',
    text: 'The shop, and the tools to run it day to day. A freelance team project with AuraDev.',
  },
  'hotel-booking-cancellations': {
    title: 'Finding the hotel bookings most likely to be cancelled',
    text: 'Bookings ranked by risk, after finding out why the first version looked too good.',
  },
  'energy-efficient-neural-networks': {
    title: 'Energy-efficient networks for classifying images',
    text: 'My MSc dissertation: two kinds of neural network compared on accuracy, memory and power.',
  },
  'geometry-aware-retrieval': {
    title:
      'Testing whether the shape of embedding data can improve AI search or reveal when it fails',
    text: 'Across 13,000+ queries, it added almost nothing beyond simple match scores.',
  },
  'trip-duration-prediction': {
    title: 'Predicting how long a New York taxi trip will take',
    text: 'Off by 3.2 minutes on average, after fixing a first version that scored a perfect result.',
  },
  'automl-studio': {
    title: 'AutoML Studio: from a dataset to tracked model runs',
    text: 'A web app to upload data, prepare it, train regression models and compare the runs.',
  },
  fittalk: {
    title: 'FitTalk: real-time chat with its own AI assistant',
    text: 'A messaging app with live presence, and an assistant that answers from indexed documents.',
  },
  'image-classification-transfer-learning': {
    title: 'Teaching a pretrained network to classify new images',
    text: 'Traditional image features compared with a fine-tuned ResNet-18, on only 75 photos.',
  },
};

/** A project added in the content system without a card text shows its own title and summary. */
export function projectCardText({ slug, title, summary }: Project): { title: string; text: string } {
  return cardTexts[slug] ?? { title, text: summary };
}

/**
 * What search results show for a project whose summary is too long for them (about 160 characters).
 */
const searchTexts: Record<string, string> = {
  'energy-efficient-neural-networks':
    'MSc dissertation: a CNN and a spiking neural network compared on CIFAR-10. 20% less memory, but 42.7% accuracy against 68.4%. See the method and limits.',
  'image-classification-transfer-learning':
    'Can a pretrained ResNet-18 learn from only 75 photos? A student project comparing it with HOG features and simpler classifiers.',
  'saha-care':
    'A case study of the healthcare platform I lead engineering on: one system for booking, questions, clinical review, payment, delivery and follow-up.',
  mercantile:
    'Case study of a shop system that joins checkout, stock, purchasing, suppliers, customers and reports. A freelance team project with AuraDev.',
  'trip-duration-prediction':
    'Predicting New York taxi trip times from 10.9 million trips. The best model is off by 3.2 minutes on average. See the method, mistakes and limits.',
  'automl-studio':
    'A machine-learning web app to upload data, explore and prepare it, train regression models, and track and compare every run.',
  'hotel-booking-cancellations':
    'Which hotel bookings are likely to be cancelled? An R case study on 119,390 bookings, and why the first model looked too good.',
  'sculpt-pilates-club':
    'Case study of the iOS and Android app for a Pilates studio in Doha: classes, booking, packages and updates. A freelance team project with AuraDev.',
  'pearl-and-oud':
    'Case study of an online perfume shop for Qatar: checkout and card payment, plus stock, orders and expenses. A freelance team project with AuraDev.',
};

export function projectSearchText({ slug, summary }: Project): string {
  return searchTexts[slug] ?? summary;
}

export function getProjects(): Project[] {
  return projects;
}

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getCaseStudyProjects(): Project[] {
  return projects.filter((project) => project.caseStudy !== undefined);
}

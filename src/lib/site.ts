export const SITE_URL = 'https://murshi.dev';
export const PERSON_ID = SITE_URL + '/#person';
export const WEBSITE_ID = SITE_URL + '/#website';

export const personStructuredData = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Muhammed Murshid',
  alternateName: 'Murshi',
  url: SITE_URL,
  image: SITE_URL + '/portfolio/muhammed-murshid.jpg',
  jobTitle: 'Lead Software Engineer',
  worksFor: { '@type': 'Organization', name: 'Saha Care', url: 'https://www.saha.co.uk' },
  description: 'Lead software engineer working across applied AI, full-stack software, data and cloud systems, with an interest in dependable technology for real-world workflows.',
  sameAs: ['https://linkedin.com/in/murshidpp','https://github.com/murshi-xd','https://leetcode.com/u/muhammedmurshidpp/'],
  alumniOf: [
    { '@type': 'CollegeOrUniversity', name: 'University of Central Lancashire' },
    { '@type': 'CollegeOrUniversity', name: 'Visvesvaraya Technological University' },
  ],
  knowsAbout: ['Software engineering','Applied artificial intelligence','System design and software architecture','Data science and machine learning','Cloud and production engineering'],
};

export const siteStructuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    personStructuredData,
    { '@type': 'WebSite', '@id': WEBSITE_ID, url: SITE_URL, name: 'Murshi.dev', alternateName: 'Murshi', inLanguage: 'en-GB', publisher: { '@id': PERSON_ID } },
  ],
};

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export function webPageStructuredData(input: { path: string; name: string; description: string; type?: 'WebPage' | 'ProfilePage'; mainEntity?: string }) {
  const url = new URL(input.path, SITE_URL).toString();
  return {
    '@context': 'https://schema.org',
    '@type': input.type ?? 'WebPage',
    '@id': url + '#webpage',
    url,
    name: input.name,
    description: input.description,
    isPartOf: { '@id': WEBSITE_ID },
    inLanguage: 'en-GB',
    ...(input.mainEntity ? { mainEntity: { '@id': input.mainEntity } } : {}),
  };
}

export function breadcrumbStructuredData(items: Array<{ name: string; path: string }>) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: new URL(item.path, SITE_URL).toString() })) };
}

export function articleStructuredData(article: { slug: string; title: string; description: string; publishedAt: string; updatedAt: string; tags: string[] }) {
  const url = new URL('/blog/' + article.slug, SITE_URL).toString();
  return { '@context': 'https://schema.org', '@type': 'BlogPosting', '@id': url + '#article', headline: article.title, description: article.description, image: url + '/opengraph-image', datePublished: article.publishedAt, dateModified: article.updatedAt, mainEntityOfPage: { '@type': 'WebPage', '@id': url + '#webpage' }, author: { '@id': PERSON_ID }, publisher: { '@id': PERSON_ID }, inLanguage: 'en-GB', keywords: article.tags };
}

export function techArticleStructuredData(project: { slug: string; title: string; description: string; tags: string[] }) {
  const url = new URL('/projects/' + project.slug, SITE_URL).toString();
  return { '@context': 'https://schema.org', '@type': 'TechArticle', '@id': url + '#case-study', headline: project.title, description: project.description, image: url + '/opengraph-image', mainEntityOfPage: { '@type': 'WebPage', '@id': url + '#webpage' }, author: { '@id': PERSON_ID }, publisher: { '@id': PERSON_ID }, inLanguage: 'en-GB', about: project.tags };
}

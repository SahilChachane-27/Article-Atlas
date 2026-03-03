'use server';

import type { Article } from './types';

let articles: Article[] = [
  {
    id: '1',
    paper_title: 'Smart Movable Divider for Ambulance Path Optimization',
    journal_name: 'International Journal of Recent Advances in Engineering and Technology',
    volume_no: '14',
    issue_no: '3s',
    year_of_publication: 2025,
    doi: '10.xxxx/ijraet.xxxx',
    how_to_cite:
      'Author, A. (2025). Smart Movable Divider for Ambulance Path Optimization. International Journal of Recent Advances in Engineering and Technology, 14(3s). https://doi.org/10.xxxx/ijraet.xxxx',
  },
  {
    id: '2',
    paper_title: 'The Impact of AI on Modern Software Development',
    journal_name: 'Journal of Computer Science',
    volume_no: '42',
    issue_no: '1',
    year_of_publication: 2024,
    doi: '10.xxxx/jcs.2024.123',
    how_to_cite:
      'Smith, J. (2024). The Impact of AI on Modern Software Development. Journal of Computer Science, 42(1), 1-15. https://doi.org/10.xxxx/jcs.2024.123',
  },
  {
    id: '3',
    paper_title: 'Quantum Entanglement and Its Applications in Secure Communication',
    journal_name: 'Physics Today',
    year_of_publication: 2023,
    doi: '10.xxxx/pt.2023.abc',
    how_to_cite:
      'Einstein, A. & Podolsky, B. & Rosen, N. (2023). Quantum Entanglement and Its Applications in Secure Communication. Physics Today. https://doi.org/10.xxxx/pt.2023.abc',
  },
  {
    id: '4',
    paper_title: 'Advances in Renewable Energy Sources',
    journal_name: 'Energy Science & Engineering',
    volume_no: '11',
    issue_no: 'Special Issue',
    year_of_publication: 2025,
    how_to_cite:
      'Doe, J. (2025). Advances in Renewable Energy Sources. Energy Science & Engineering, 11(Special Issue).',
  },
  {
    id: '5',
    paper_title: 'A Novel Approach to Drug Discovery using Machine Learning',
    journal_name: 'Nature Biotechnology',
    volume_no: '39',
    year_of_publication: 2021,
    doi: '10.1038/s41587-021-00839-0',
    how_to_cite: 'Fleming, N. (2021). A Novel Approach to Drug Discovery using Machine Learning. Nature Biotechnology, 39. https://doi.org/10.1038/s41587-021-00839-0'
  }
];

let nextId = articles.length + 1;

// Simulate network delay
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export async function getArticles(options: {
  query?: string;
  year?: number;
  journal?: string;
  limit?: number;
  page?: number;
} = {}): Promise<Article[]> {
  await delay(500);
  let filteredArticles = [...articles];

  if (options.query) {
    const lowercasedQuery = options.query.toLowerCase();
    filteredArticles = filteredArticles.filter(
      (article) =>
        article.paper_title.toLowerCase().includes(lowercasedQuery) ||
        article.journal_name.toLowerCase().includes(lowercasedQuery) ||
        article.doi?.toLowerCase().includes(lowercasedQuery) ||
        article.how_to_cite?.toLowerCase().includes(lowercasedQuery)
    );
  }

  if (options.year) {
    filteredArticles = filteredArticles.filter(
      (article) => article.year_of_publication === options.year
    );
  }

  if (options.journal) {
     const lowercasedJournal = options.journal.toLowerCase();
    filteredArticles = filteredArticles.filter(
      (article) => article.journal_name.toLowerCase().includes(lowercasedJournal)
    );
  }

  if (options.limit) {
    const page = options.page || 1;
    const start = (page - 1) * options.limit;
    const end = start + options.limit;
    return filteredArticles.slice(start, end).reverse();
  }

  return filteredArticles.reverse();
}

export async function getArticleById(id: string): Promise<Article | null> {
  await delay(300);
  const article = articles.find((a) => a.id === id);
  return article || null;
}

export async function createArticle(data: Omit<Article, 'id'>): Promise<Article> {
  await delay(500);
  const newArticle: Article = {
    id: String(nextId++),
    ...data,
  };
  articles.push(newArticle);
  return newArticle;
}

export async function updateArticle(id: string, data: Partial<Omit<Article, 'id'>>): Promise<Article | null> {
  await delay(500);
  const index = articles.findIndex((a) => a.id === id);
  if (index !== -1) {
    articles[index] = { ...articles[index], ...data };
    return articles[index];
  }
  return null;
}

export async function deleteArticle(id: string): Promise<boolean> {
  await delay(500);
  const initialLength = articles.length;
  articles = articles.filter((a) => a.id !== id);
  return articles.length < initialLength;
}

export async function getDistinctJournals(): Promise<string[]> {
    await delay(100);
    const journals = new Set(articles.map(a => a.journal_name));
    return Array.from(journals).sort();
}

export async function getDistinctYears(): Promise<number[]> {
    await delay(100);
    const years = new Set(articles.map(a => a.year_of_publication));
    return Array.from(years).sort((a,b) => b - a);
}

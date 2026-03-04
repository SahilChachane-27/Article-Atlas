'use server';

import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  limit,
  QueryConstraint,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Article } from './types';

const articlesCollection = collection(db, 'articles');

export async function getArticles(
  options: {
    query?: string;
    year?: number;
    journal?: string;
    limit?: number;
    page?: number;
  } = {}
): Promise<Article[]> {
  const constraints: QueryConstraint[] = [];

  if (options.year) {
    constraints.push(where('year_of_publication', '==', options.year));
  }
  if (options.journal) {
    constraints.push(where('journal_name', '==', options.journal));
  }

  // Note: For compound queries, you may need to create indexes in the Firebase console.
  // Firestore will provide a link to create them in the error logs if they are missing.
  const q = query(articlesCollection, ...constraints);
  const querySnapshot = await getDocs(q);

  let allArticles: Article[] = querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<Article, 'id'>),
  }));

  // Sort by year descending to show newest articles first.
  allArticles.sort((a, b) => b.year_of_publication - a.year_of_publication);

  // Manual filtering for text search since Firestore doesn't support 'contains' queries.
  // For a production app with large datasets, a dedicated search service like Algolia is recommended.
  if (options.query) {
    const lowercasedQuery = options.query.toLowerCase();
    allArticles = allArticles.filter(
      (article) =>
        article.paper_title.toLowerCase().includes(lowercasedQuery) ||
        article.journal_name.toLowerCase().includes(lowercasedQuery) ||
        article.doi?.toLowerCase().includes(lowercasedQuery) ||
        article.how_to_cite?.toLowerCase().includes(lowercasedQuery)
    );
  }

  // Manual pagination
  if (options.limit) {
    const page = options.page || 1;
    const start = (page - 1) * options.limit;
    const end = start + options.limit;
    return allArticles.slice(start, end);
  }

  return allArticles;
}

export async function getArticleById(id: string): Promise<Article | null> {
  const docRef = doc(db, 'articles', id);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...(docSnap.data() as Omit<Article, 'id'>) };
  } else {
    return null;
  }
}

export async function createArticle(data: Omit<Article, 'id'>): Promise<Article> {
  const docRef = await addDoc(articlesCollection, { ...data });
  return { id: docRef.id, ...data };
}

export async function updateArticle(id: string, data: Partial<Omit<Article, 'id'>>): Promise<Article | null> {
  const docRef = doc(db, 'articles', id);
  await updateDoc(docRef, data);
  const updatedDoc = await getDoc(docRef);
  if (updatedDoc.exists()) {
    return { id: updatedDoc.id, ...(updatedDoc.data() as Omit<Article, 'id'>) };
  }
  return null;
}

export async function deleteArticle(id: string): Promise<boolean> {
  try {
    const docRef = doc(db, 'articles', id);
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.error('Error deleting article:', error);
    return false;
  }
}

export async function getDistinctJournals(): Promise<string[]> {
  const querySnapshot = await getDocs(articlesCollection);
  const journals = new Set(querySnapshot.docs.map((doc) => doc.data().journal_name as string));
  return Array.from(journals).sort();
}

export async function getDistinctYears(): Promise<number[]> {
  const querySnapshot = await getDocs(articlesCollection);
  const years = new Set(querySnapshot.docs.map((doc) => doc.data().year_of_publication as number));
  return Array.from(years).sort((a, b) => b - a);
}

'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import {
  createArticle as dbCreateArticle,
  updateArticle as dbUpdateArticle,
  deleteArticle as dbDeleteArticle,
} from './data';
import { generateArticleCitation } from '@/ai/flows/generate-article-citation';
import type { GenerateArticleCitationInput } from '@/ai/flows/generate-article-citation';
import type { Article } from './types';

const ArticleSchema = z.object({
  id: z.string().optional(),
  paper_title: z.string().min(1, 'Paper title is required'),
  journal_name: z.string().min(1, 'Journal name is required'),
  volume_no: z.string().optional(),
  issue_no: z.string().optional(),
  year_of_publication: z.coerce.number().min(1800, 'Invalid year').max(new Date().getFullYear() + 5, 'Invalid year'),
  doi: z.string().optional(),
  how_to_cite: z.string().optional(),
});

export type FormState = {
  message: string;
  errors?: Record<string, string[] | undefined>;
  success: boolean;
};

export async function saveArticle(prevState: FormState, formData: FormData): Promise<FormState> {
  const validatedFields = ArticleSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      message: 'Failed to save article. Please check the fields.',
      errors: validatedFields.error.flatten().fieldErrors,
      success: false,
    };
  }

  const { id, ...articleData } = validatedFields.data;

  try {
    if (id) {
      await dbUpdateArticle(id, articleData);
    } else {
      await dbCreateArticle(articleData);
    }
    revalidatePath('/admin/dashboard');
    return { message: 'Article saved successfully.', success: true };
  } catch (e) {
    return { message: 'Database Error: Failed to save article.', success: false };
  }
}

export async function removeArticle(id: string): Promise<{ success: boolean; message: string }> {
  try {
    const success = await dbDeleteArticle(id);
    if (success) {
      revalidatePath('/admin/dashboard');
      return { success: true, message: 'Article deleted.' };
    }
    return { success: false, message: 'Article not found.' };
  } catch (e) {
    return { success: false, message: 'Database Error: Failed to delete article.' };
  }
}

export async function generateCitationAction(input: GenerateArticleCitationInput) {
  try {
    const result = await generateArticleCitation(input);
    return { howToCite: result.howToCite, error: null };
  } catch (error) {
    console.error('Error generating citation:', error);
    return { howToCite: null, error: 'Failed to generate citation.' };
  }
}

export async function bulkAddArticles(csvData: string): Promise<{ success: boolean; message: string; created: number; failed: number }> {
    const rows = csvData.trim().split('\n').slice(1); // Assume header row
    let created = 0;
    let failed = 0;

    for (const row of rows) {
        const [paper_title, journal_name, volume_no, issue_no, year_of_publication, doi, how_to_cite] = row.split(',').map(s => s.trim());
        const articleData = {
            paper_title,
            journal_name,
            volume_no,
            issue_no,
            year_of_publication: parseInt(year_of_publication, 10),
            doi,
            how_to_cite,
        };

        const validatedFields = ArticleSchema.safeParse(articleData);

        if (validatedFields.success) {
            try {
                await dbCreateArticle(validatedFields.data);
                created++;
            } catch {
                failed++;
            }
        } else {
            failed++;
        }
    }

    if (created > 0) {
        revalidatePath('/admin/dashboard');
    }

    return {
        success: created > 0,
        message: `Processed bulk upload. Created: ${created}, Failed: ${failed}.`,
        created,
        failed,
    };
}

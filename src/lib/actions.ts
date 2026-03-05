'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import * as xlsx from 'xlsx';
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

export type BulkUploadState = {
  success: boolean;
  message: string;
  created: number;
  failed: number;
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

export async function bulkAddArticles(prevState: BulkUploadState, formData: FormData): Promise<BulkUploadState> {
    const file = formData.get('file') as File;
    if (!file || file.size === 0) {
        return { success: false, message: 'No file was selected or the file is empty.', created: 0, failed: 0 };
    }

    let created = 0;
    let failed = 0;
    let articles: any[] = [];

    try {
        const buffer = await file.arrayBuffer();
        const workbook = xlsx.read(buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        articles = xlsx.utils.sheet_to_json(worksheet);
    } catch (error) {
        return { success: false, message: 'Failed to parse the uploaded file. Make sure it is a valid .xlsx, .xls, or .csv file.', created: 0, failed: 0 };
    }

    if (articles.length === 0) {
        return { success: false, message: 'The file is empty or could not be read.', created: 0, failed: 0 };
    }

    for (const articleData of articles) {
        const dataToValidate = {
            paper_title: articleData.paper_title,
            journal_name: articleData.journal_name,
            volume_no: articleData.volume_no ? String(articleData.volume_no) : undefined,
            issue_no: articleData.issue_no ? String(articleData.issue_no) : undefined,
            year_of_publication: articleData.year_of_publication,
            doi: articleData.doi,
            how_to_cite: articleData.how_to_cite,
        };

        const validatedFields = ArticleSchema.safeParse(dataToValidate);

        if (validatedFields.success) {
            try {
                const finalData = {
                    ...validatedFields.data,
                    volume_no: validatedFields.data.volume_no || undefined,
                    issue_no: validatedFields.data.issue_no || undefined,
                    doi: validatedFields.data.doi || undefined,
                    how_to_cite: validatedFields.data.how_to_cite || undefined,
                };
                await dbCreateArticle(finalData);
                created++;
            } catch (e) {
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

'use server';
/**
 * @fileOverview A Genkit flow for generating a professionally formatted citation string for an article.
 *
 * - generateArticleCitation - A function that handles the citation generation process.
 * - GenerateArticleCitationInput - The input type for the generateArticleCitation function.
 * - GenerateArticleCitationOutput - The return type for the generateArticleCitation function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateArticleCitationInputSchema = z.object({
  paper_title: z.string().describe('The title of the research paper.'),
  journal_name: z.string().describe('The name of the journal where the paper was published.'),
  volume_no: z
    .string()
    .optional()
    .describe('The volume number of the journal (e.g., "Vol. 14", "14").'),
  issue_no: z
    .string()
    .optional()
    .describe('The issue number of the journal (e.g., "3s", "Special Issue").'),
  year_of_publication: z.number().describe('The year the article was published (e.g., 2025).'),
  doi: z.string().optional().describe('The Digital Object Identifier (DOI) for the article.'),
});
export type GenerateArticleCitationInput = z.infer<typeof GenerateArticleCitationInputSchema>;

const GenerateArticleCitationOutputSchema = z.object({
  howToCite: z.string().describe('The professionally formatted citation string for the article.'),
});
export type GenerateArticleCitationOutput = z.infer<typeof GenerateArticleCitationOutputSchema>;

export async function generateArticleCitation(
  input: GenerateArticleCitationInput
): Promise<GenerateArticleCitationOutput> {
  return generateArticleCitationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateArticleCitationPrompt',
  input: { schema: GenerateArticleCitationInputSchema },
  output: { schema: GenerateArticleCitationOutputSchema },
  prompt: `You are an expert academic librarian specializing in citation formatting.

Generate a professionally formatted 'how to cite' string for the following article metadata. Provide a comprehensive citation that includes all available details, following a common academic style (e.g., APA, Chicago, or a general comprehensive style if not specified).

Paper Title: {{{paper_title}}}
Journal Name: {{{journal_name}}}
{{#if volume_no}}Volume: {{{volume_no}}}{{/if}}
{{#if issue_no}}Issue: {{{issue_no}}}{{/if}}
Year of Publication: {{{year_of_publication}}}
{{#if doi}}DOI: {{{doi}}}{{/if}}

Focus solely on generating the 'howToCite' string. Do not include any introductory or concluding remarks, just the citation.`,
});

const generateArticleCitationFlow = ai.defineFlow(
  {
    name: 'generateArticleCitationFlow',
    inputSchema: GenerateArticleCitationInputSchema,
    outputSchema: GenerateArticleCitationOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

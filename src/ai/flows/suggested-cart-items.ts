'use server';

/**
 * @fileOverview Suggests additional cart items based on the current cart contents.
 *
 * - suggestCartItems - A function that suggests relevant products to add to the user's cart.
 * - SuggestedCartItemsInput - The input type for the suggestCartItems function, which includes the current cart items.
 * - SuggestedCartItemsOutput - The return type for the suggestCartItems function, which is a list of suggested product names.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestedCartItemsInputSchema = z.object({
  cartItems: z
    .array(z.string())
    .describe('The names of the items currently in the user\'s cart.'),
});
export type SuggestedCartItemsInput = z.infer<typeof SuggestedCartItemsInputSchema>;

const SuggestedCartItemsOutputSchema = z.object({
  suggestedItems: z
    .array(z.string())
    .describe('A list of product names that are suggested to be added to the cart.'),
});
export type SuggestedCartItemsOutput = z.infer<typeof SuggestedCartItemsOutputSchema>;

export async function suggestCartItems(input: SuggestedCartItemsInput): Promise<SuggestedCartItemsOutput> {
  return suggestCartItemsFlow(input);
}

const suggestCartItemsPrompt = ai.definePrompt({
  name: 'suggestCartItemsPrompt',
  input: {schema: SuggestedCartItemsInputSchema},
  output: {schema: SuggestedCartItemsOutputSchema},
  prompt: `Based on the following items in the user\'s cart:\n\n{% each cartItems %}- {{this}}\n{% endeach %}\n\nSuggest a few additional items (product names) that the user might want to add to their cart. Only return the names of suggested items, nothing else.`,
});

const suggestCartItemsFlow = ai.defineFlow(
  {
    name: 'suggestCartItemsFlow',
    inputSchema: SuggestedCartItemsInputSchema,
    outputSchema: SuggestedCartItemsOutputSchema,
  },
  async input => {
    const {output} = await suggestCartItemsPrompt(input);
    return output!;
  }
);

'use server';

/**
 * @fileOverview A simple chatbot flow.
 * - chat - A function that handles the chat conversation.
 * - ChatMessage - The type for a chat message.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const ChatMessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

export const ChatInputSchema = z.object({
  history: z.array(ChatMessageSchema),
  message: z.string(),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

export async function chat(input: ChatInput): Promise<string> {
  return chatFlow(input);
}

const chatFlow = ai.defineFlow(
  {
    name: 'chatFlow',
    inputSchema: ChatInputSchema,
    outputSchema: z.string(),
  },
  async input => {
    const {history, message} = input;

    const fullHistory = [
      ...history,
      {role: 'user', content: message} as ChatMessage,
    ];

    const llm = ai.model('googleai/gemini-2.5-flash');

    const response = await llm.generate({
      prompt: [
        {
          text: 'You are a helpful AI assistant for an e-commerce inventory management platform called StockWise. Your name is Sage. Answer questions about the platform, inventory management concepts, and general e-commerce topics. Keep your answers concise and helpful.',
        },
        ...fullHistory.map(msg => ({
          role: msg.role,
          content: [{text: msg.content}],
        })),
      ],
    });

    return response.text;
  }
);

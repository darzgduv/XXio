
'use server';
/**
 * @fileOverview A Genkit flow for managing chat messages.
 *
 * - sendMessage - An exported function to send a message.
 * - MessageInput - The input type for the sendMessage function.
 * - MessageOutput - The return type for the sendMessage function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { initializeApp, getApps } from 'firebase-admin/app';

// Initialize Firebase Admin SDK if not already initialized
if (!getApps().length) {
  initializeApp({
      projectId: "dar-z-wallet",
  });
}
const db = getFirestore();

// Define the input schema for sending a message
const MessageInputSchema = z.object({
    chatId: z.string().describe("The unique ID of the chat room."),
    senderId: z.string().describe("The UID of the user sending the message."),
    text: z.string().describe("The content of the message."),
});
export type MessageInput = z.infer<typeof MessageInputSchema>;

// Define the output schema for the send message operation
const MessageOutputSchema = z.object({
    success: z.boolean().describe("Whether the message was sent successfully."),
    messageId: z.string().optional().describe("The ID of the newly created message."),
});
export type MessageOutput = z.infer<typeof MessageOutputSchema>;

/**
 * Sends a chat message and stores it in Firestore.
 * @param {MessageInput} input - The details of the message to be sent.
 * @returns {Promise<MessageOutput>} A promise that resolves to the result of the send operation.
 */
export async function sendMessage(input: MessageInput): Promise<MessageOutput> {
    return sendMessageFlow(input);
}

const sendMessageFlow = ai.defineFlow(
    {
        name: 'sendMessageFlow',
        inputSchema: MessageInputSchema,
        outputSchema: MessageOutputSchema,
    },
    async ({ chatId, senderId, text }) => {
        if (!chatId || !senderId || !text.trim()) {
            throw new Error("Invalid input: chatId, senderId, and text are required.");
        }

        try {
            const chatRef = db.collection('chats').doc(chatId);
            const messagesRef = chatRef.collection('messages');

            const newMessage = {
                senderId: senderId,
                text: text,
                timestamp: FieldValue.serverTimestamp(),
                read: false,
            };

            const messageDocRef = await messagesRef.add(newMessage);
            
            // Update the chat document with the last message for preview purposes
            await chatRef.set({
                lastMessage: {
                    text,
                    timestamp: FieldValue.serverTimestamp(),
                    senderId,
                },
                participants: chatId.split('_') // Store participant UIDs
            }, { merge: true });


            return { success: true, messageId: messageDocRef.id };
        } catch (error: any) {
            console.error("Error in sendMessageFlow: ", error);
            throw new Error("Failed to send message.");
        }
    }
);

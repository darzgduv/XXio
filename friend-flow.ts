
'use server';
/**
 * @fileOverview A Genkit flow for managing friend requests.
 * 
 * - manageFriendRequest - An exported function to call the flow.
 * - FriendRequestInput - The input type for the manageFriendRequest function.
 * - FriendRequestOutput - The return type for the manageFriendRequest function.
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

// Define the input schema for the friend request management flow
const FriendRequestInputSchema = z.object({
    action: z.enum(['add', 'accept', 'remove']).describe("The action to perform: add, accept, or remove a friend."),
    fromUserId: z.string().describe("The UID of the user initiating the action."),
    toUserId: z.string().describe("The UID of the user receiving the action."),
});
export type FriendRequestInput = z.infer<typeof FriendRequestInputSchema>;

// Define the output schema for the friend request management flow
const FriendRequestOutputSchema = z.object({
    success: z.boolean().describe("Whether the operation was successful."),
    message: z.string().describe("A message describing the result of the operation."),
});
export type FriendRequestOutput = z.infer<typeof FriendRequestOutputSchema>;

/**
 * Manages friend requests between users.
 * @param {FriendRequestInput} input - The details of the friend request action.
 * @returns {Promise<FriendRequestOutput>} A promise that resolves to the result of the operation.
 */
export async function manageFriendRequest(input: FriendRequestInput): Promise<FriendRequestOutput> {
    return friendRequestFlow(input);
}


const friendRequestFlow = ai.defineFlow(
    {
        name: 'friendRequestFlow',
        inputSchema: FriendRequestInputSchema,
        outputSchema: FriendRequestOutputSchema,
    },
    async (input) => {
        const { action, fromUserId, toUserId } = input;
        const fromUserRef = db.collection('users').doc(fromUserId);
        const toUserRef = db.collection('users').doc(toUserId);

        try {
            const fromUserDoc = await fromUserRef.get();
            const toUserDoc = await toUserRef.get();

            if (!fromUserDoc.exists || !toUserDoc.exists) {
                throw new Error("لم يتم العثور على مستخدم واحد أو كلا المستخدمين.");
            }
            
            const fromUserData = fromUserDoc.data()!;
            const toUserData = toUserDoc.data()!;

            const fromUserInfo = { uid: fromUserId, name: fromUserData.name, username: fromUserData.username, photoURL: fromUserData.photoURL };
            const toUserInfo = { uid: toUserId, name: toUserData.name, username: toUserData.username, photoURL: toUserData.photoURL };
            
            if (action === 'add') {
                // Prevent sending request if already friends or request exists
                if (fromUserData.friends?.some((f: any) => f.uid === toUserId)) {
                     throw new Error("أنتم أصدقاء بالفعل.");
                }
                 if (toUserData.friendRequests?.some((r: any) => r.uid === fromUserId)) {
                    throw new Error("لقد أرسلت طلب صداقة لهذا المستخدم بالفعل.");
                }

                await toUserRef.update({
                    friendRequests: FieldValue.arrayUnion(fromUserInfo)
                });
                return { success: true, message: "تم إرسال طلب الصداقة بنجاح." };
            } else if (action === 'accept') {
                await fromUserRef.update({
                    friends: FieldValue.arrayUnion(toUserInfo),
                    friendRequests: FieldValue.arrayRemove(toUserInfo) // In case of mutual requests
                });
                 await toUserRef.update({
                    friends: FieldValue.arrayUnion(fromUserInfo),
                    friendRequests: FieldValue.arrayRemove(fromUserInfo)
                });
                return { success: true, message: "تم قبول طلب الصداقة. أنتم الآن أصدقاء." };
            } else if (action === 'remove') {
                // Can be used to decline a request or remove a friend
                await fromUserRef.update({
                    friends: FieldValue.arrayRemove(toUserInfo),
                    friendRequests: FieldValue.arrayRemove(toUserInfo)
                });
                await toUserRef.update({
                    friends: FieldValue.arrayRemove(fromUserInfo),
                    friendRequests: FieldValue.arrayRemove(fromUserInfo)
                });
                return { success: true, message: "تم إلغاء الصداقة/الطلب بنجاح." };
            }

            return { success: false, message: "إجراء غير معروف." };

        } catch (error: any) {
            console.error("Error in friendRequestFlow: ", error);
            // It's better to throw the error so the client can handle it.
            throw error;
        }
    }
);

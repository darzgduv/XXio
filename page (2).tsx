
'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, ArrowLeft, Phone, Video, Smile, Paperclip, Loader2, UserX, WifiOff } from 'lucide-react';
import { collection, query, where, getDocs, limit, doc, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useAuthState } from 'react-firebase-hooks/auth';
import { sendMessage } from '@/ai/flows/chat-flow';


interface UserProfile {
    id: string;
    name: string;
    username: string;
    photoURL: string;
}

interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: Timestamp | null;
}

export default function ChatPage() {
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const username = params.chatId as string;
    const [currentUser, userLoading, userError] = useAuthState(auth);
    const [otherUser, setOtherUser] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState<Message[]>([]);
    const [chatId, setChatId] = useState<string | null>(null);
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Effect to fetch the other user's profile
    useEffect(() => {
        const fetchUser = async () => {
          if (!username) return;
          setLoading(true);
          setError(null);
          try {
            const usersRef = collection(db, 'users');
            const q = query(usersRef, where('username', '==', username), limit(1));
            const querySnapshot = await getDocs(q);
            
            if (querySnapshot.empty) {
              setOtherUser(null);
              setError('لم يتم العثور على المستخدم.');
            } else {
              const userData = querySnapshot.docs[0].data();
              const fetchedUser = {
                id: querySnapshot.docs[0].id,
                name: userData.name,
                username: userData.username,
                photoURL: userData.photoURL || `https://placehold.co/128x128.png`,
              };
              setOtherUser(fetchedUser);

              // Determine Chat ID
              if (currentUser) {
                  const ids = [currentUser.uid, fetchedUser.id].sort();
                  setChatId(ids.join('_'));
              }
            }
          } catch (err) {
            console.error("Error fetching chat user:", err);
            setError('فشل جلب بيانات المستخدم. يرجى التحقق من اتصالك بالإنترنت.');
          } finally {
            setLoading(false);
          }
        };
        if (currentUser) {
            fetchUser();
        }
    }, [username, currentUser]);

    // Effect to listen for new messages
    useEffect(() => {
        if (!chatId) return;

        const messagesRef = collection(db, 'chats', chatId, 'messages');
        const q = query(messagesRef, orderBy('timestamp', 'asc'));

        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const msgs: Message[] = [];
            querySnapshot.forEach((doc) => {
                msgs.push({ id: doc.id, ...doc.data() } as Message);
            });
            setMessages(msgs);
            setError(null); // Clear previous errors on successful fetch
        }, (err) => {
             console.error("Error fetching messages:", err);
             setError("حدث خطأ أثناء تحميل الرسائل. يرجى التحقق من اتصالك بالإنترنت.")
        });

        return () => unsubscribe();
    }, [chatId]);
    
    // Effect to scroll to the bottom of the chat
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);


    const handleSend = async () => {
        if (message.trim() === '' || !currentUser || !chatId) return;
        setSending(true);
        try {
            await sendMessage({
                chatId: chatId,
                senderId: currentUser.uid,
                text: message,
            });
            setMessage('');
        } catch (e: any) {
             toast({
                variant: 'destructive',
                title: "فشل الإرسال",
                description: e.message || "لم نتمكن من إرسال رسالتك. حاول مرة أخرى.",
            });
        } finally {
            setSending(false);
        }
    };

    const handleVoiceCall = () => {
        toast({
            title: "الميزة قيد التطوير",
            description: "المكالمات الصوتية ستكون متاحة قريبًا!",
        });
    }

    if (loading || userLoading) {
        return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }
    
     if (userError || error) {
        const displayError = userError?.message || error || '';
        const isOfflineError = displayError.includes('offline') || displayError.includes('الإنترنت');
        return (
            <div className="flex flex-col items-center justify-center h-full text-center" dir="rtl">
                {isOfflineError ? <WifiOff className="h-16 w-16 text-destructive" /> : <UserX className="h-16 w-16 text-destructive" />}
                <h1 className="mt-4 text-2xl font-bold">{isOfflineError ? 'خطأ في الاتصال' : 'خطأ'}</h1>
                <p className="text-muted-foreground">{displayError}</p>
                <Button variant="link" onClick={() => router.back()}>العودة</Button>
            </div>
        );
    }

    if (!otherUser) {
        return (
             <div className="flex flex-col items-center justify-center h-full text-center" dir="rtl">
                <UserX className="h-16 w-16 text-destructive" />
                <h1 className="mt-4 text-2xl font-bold">لم يتم العثور على المستخدم</h1>
                <p className="text-muted-foreground">قد يكون المستخدم الذي تحاول الدردشة معه قد حذف حسابه.</p>
                <Button variant="link" onClick={() => router.back()}>العودة</Button>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-[calc(100vh-8.5rem)] md:h-[calc(100vh-10rem)] bg-card rounded-lg" dir="rtl">
            {/* Chat Header */}
            <div className="flex items-center justify-between p-3 border-b">
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" className="md:hidden" onClick={() => router.push('/dashboard/chat')}>
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <Link href={`/dashboard/profile/${otherUser.username}`} className="flex items-center gap-3">
                        <Avatar>
                            <AvatarImage src={otherUser.photoURL} data-ai-hint="user avatar" />
                            <AvatarFallback>{otherUser.name.substring(0, 2)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold">{otherUser.name}</p>
                            <p className="text-xs text-muted-foreground">@{otherUser.username}</p>
                        </div>
                    </Link>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={handleVoiceCall}>
                        <Phone className="h-5 w-5" />
                        <span className="sr-only">اتصال صوتي</span>
                    </Button>
                    <Button variant="ghost" size="icon" onClick={handleVoiceCall}>
                        <Video className="h-5 w-5" />
                        <span className="sr-only">اتصال فيديو</span>
                    </Button>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {messages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.senderId === currentUser?.uid ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs lg:max-w-md p-3 rounded-lg ${msg.senderId === currentUser?.uid ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                            <p>{msg.text}</p>
                        </div>
                    </div>
                ))}
                 <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-3 border-t flex items-center gap-2">
                <Button variant="ghost" size="icon">
                    <Smile className="h-5 w-5" />
                </Button>
                 <Button variant="ghost" size="icon">
                    <Paperclip className="h-5 w-5" />
                </Button>
                <Input 
                    placeholder="...اكتب رسالتك" 
                    className="flex-1 bg-background"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && !sending && handleSend()}
                    disabled={sending}
                />
                <Button size="icon" onClick={handleSend} disabled={sending}>
                    {sending ? <Loader2 className="h-5 w-5 animate-spin"/> : <Send className="h-5 w-5" />}
                </Button>
            </div>
        </div>
    );
}

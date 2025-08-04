
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useDocument } from 'react-firebase-hooks/firestore';
import { doc } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { Loader2, MessageSquare, WifiOff } from "lucide-react";
import Link from "next/link";

interface Friend {
    id: string;
    name: string;
    username: string;
    photoURL: string;
    lastMessage?: string; // This can be added later
    unread?: number; // This can be added later
}


export default function ChatListPage() {
    const [user, loading] = useAuthState(auth);
    const [userData, userDataLoading, userDataError] = useDocument(user ? doc(db, 'users', user.uid) : null);
    
    // In a real app, you would have a more complex query to get chat previews.
    // For now, we just list friends.
    const friends: Friend[] = userData?.data()?.friends?.map((f: any) => ({
        id: f.uid,
        name: f.name,
        username: f.username,
        photoURL: f.photoURL,
        lastMessage: 'انقر لبدء المحادثة',
        unread: 0,
    })) || [];


    if (loading || userDataLoading) {
        return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }
    
    const renderContent = () => {
        if (userDataError) {
             return (
                <div className="p-10 text-center text-muted-foreground" dir="rtl">
                    <WifiOff className="mx-auto h-12 w-12" />
                    <p className="mt-4 font-semibold">فشل تحميل الأصدقاء</p>
                    <p className="text-sm">يرجى التحقق من اتصالك بالإنترنت والمحاولة مرة أخرى.</p>
                     <p className="text-xs mt-2">({userDataError.message})</p>
                </div>
            );
        }

        if (friends.length === 0) {
            return (
                <div className="p-10 text-center text-muted-foreground" dir="rtl">
                    <MessageSquare className="mx-auto h-12 w-12" />
                    <p className="mt-4 font-semibold">لا يوجد أصدقاء حتى الآن</p>
                    <p className="text-sm">ابحث عن مستخدمين وأرسل لهم طلب صداقة لبدء المحادثة.</p>
                </div>
            );
        }

        return friends.map((friend) => (
            <Link href={`/dashboard/chat/${friend.username}`} key={friend.id} className="block hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-4 p-4">
                    <Avatar className="h-12 w-12">
                        <AvatarImage src={friend.photoURL} data-ai-hint="user avatar" />
                        <AvatarFallback>{friend.name.substring(0, 2)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                        <p className="font-semibold">{friend.name}</p>
                        <p className="text-sm text-muted-foreground truncate max-w-xs">{friend.lastMessage}</p>
                    </div>
                    {friend.unread > 0 && (
                        <div className="flex items-center justify-center bg-primary text-primary-foreground text-xs font-bold rounded-full h-6 w-6">
                            {friend.unread}
                        </div>
                    )}
                </div>
            </Link>
        ));
    }

    return (
        <div className="space-y-6" dir="rtl">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">الأصدقاء والمحادثات</h1>
                <p className="text-muted-foreground">عرض قائمة أصدقائك وبدء محادثات جديدة.</p>
            </div>
            <Card>
                <CardContent className="p-0">
                    <div className="divide-y divide-border">
                       {renderContent()}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

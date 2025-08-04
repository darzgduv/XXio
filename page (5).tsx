
'use client';

import { useEffect, useState, useMemo } from 'react';
import { collection, query, where, getDocs, limit, doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Loader2, UserX, MessageSquare, BadgeCheck, BarChart, Percent, Calendar, Send, User as UserIcon, Mail, ShieldCheck as ShieldCheckIcon, WifiOff, UserPlus, Clock, UserCheck, UserMinus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { TransferDialog } from '@/components/transfer-dialog';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { useRouter, useParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { manageFriendRequest } from '@/ai/flows/friend-flow';

interface UserProfile {
    id: string;
    name: string;
    username: string;
    email: string;
    photoURL: string;
    createdAt: any;
    frozen: boolean;
    friendRequests?: { uid: string, name: string, username: string, photoURL: string }[];
    friends?: { uid: string, name: string }[];
}

const StatCard = ({ icon, value, label }: { icon: React.ElementType, value: string, label: string }) => {
    const Icon = icon;
    return (
        <div className="flex flex-col items-center justify-center p-4 bg-card/50 rounded-lg text-center">
            <Icon className="h-6 w-6 text-primary mb-2" />
            <p className="text-lg font-bold">{value}</p>
            <p className="text-sm text-muted-foreground">{label}</p>
        </div>
    )
}

const InfoRow = ({ icon, label, value, valueVariant }: { icon: React.ElementType, label: string, value: string, valueVariant?: "default" | "destructive" | null | undefined}) => {
    const Icon = icon;
    return (
        <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
                <Icon className="h-5 w-5 text-muted-foreground" />
                <span className="text-muted-foreground">{label}</span>
            </div>
            {label === 'حالة الحساب' ? (
                 <Badge variant={valueVariant}>{value}</Badge>
            ) : (
                <span className="font-medium">{value}</span>
            )}
        </div>
    )
}

export default function UserProfilePage() {
  const params = useParams();
  const username = params.username as string;
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentUser, currentUserLoading] = useAuthState(auth);
  const [currentUserData, setCurrentUserData] = useState<UserProfile | null>(null);
  const { toast } = useToast();
  const [friendStatus, setFriendStatus] = useState<'friends' | 'request_sent' | 'request_received' | 'not_friends'>('not_friends');
  const [isProcessingFriendAction, setIsProcessingFriendAction] = useState(false);


  useEffect(() => {
    if (!currentUser) return;
    const unsub = onSnapshot(doc(db, 'users', currentUser.uid), (doc) => {
        setCurrentUserData({ id: doc.id, ...doc.data() } as UserProfile);
    }, (err) => {
        console.error("Error fetching current user data:", err);
        // Optionally handle error for current user's data
    });
    return () => unsub();
  }, [currentUser]);

  useEffect(() => {
    if (!currentUserData || !user) {
        setFriendStatus('not_friends');
        return;
    }
    const isFriend = currentUserData.friends?.some(f => f.uid === user.id);
    const hasSentRequest = user.friendRequests?.some(req => req.uid === currentUserData.id);
    const hasReceivedRequest = currentUserData.friendRequests?.some(req => req.uid === user.id);

    if (isFriend) setFriendStatus('friends');
    else if (hasSentRequest) setFriendStatus('request_sent');
    else if (hasReceivedRequest) setFriendStatus('request_received');
    else setFriendStatus('not_friends');

  }, [currentUserData, user]);


  useEffect(() => {
    if (!username) return;
    
    setLoading(true);
    setError(null);
    
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('username', '==', username), limit(1));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
        if (querySnapshot.empty) {
            setError('User not found.');
            setUser(null);
        } else {
            const userDoc = querySnapshot.docs[0];
            setUser({ id: userDoc.id, ...userDoc.data() } as UserProfile);
        }
        setLoading(false);
    }, (err) => {
        console.error("Error fetching user profile:", err);
        setError('فشل جلب الملف الشخصي. يرجى التحقق من اتصالك بالإنترنت.');
        setLoading(false);
    });

    return () => unsubscribe();
  }, [username]);

  const handleFriendAction = async (action: 'add' | 'accept' | 'remove') => {
      if (!currentUser || !user) return;
      setIsProcessingFriendAction(true);
      try {
          const result = await manageFriendRequest({
              action: action,
              fromUserId: currentUser.uid,
              toUserId: user.id
          });
          toast({ title: 'نجاح', description: result.message });
      } catch (e: any) {
          toast({ variant: 'destructive', title: 'خطأ', description: e.message });
      } finally {
          setIsProcessingFriendAction(false);
      }
  }


  const renderFriendButton = () => {
    if (isProcessingFriendAction) {
        return <Button disabled><Loader2 className="ml-2 h-4 w-4 animate-spin" />جاري المعالجة</Button>
    }
    switch (friendStatus) {
        case 'friends':
            return <Button variant="destructive" onClick={() => handleFriendAction('remove')}><UserMinus className="ml-2 h-4 w-4" />إزالة من الأصدقاء</Button>;
        case 'request_sent':
            return <Button variant="secondary" disabled><Clock className="ml-2 h-4 w-4" />تم إرسال الطلب</Button>;
        case 'request_received':
            return (
                <div className="flex gap-2">
                    <Button onClick={() => handleFriendAction('accept')}><UserCheck className="ml-2 h-4 w-4" />قبول الطلب</Button>
                    <Button variant="ghost" onClick={() => handleFriendAction('remove')}>رفض</Button>
                </div>
            );
        case 'not_friends':
        default:
            return <Button onClick={() => handleFriendAction('add')}><UserPlus className="ml-2 h-4 w-4" />إضافة صديق</Button>;
    }
  }

  if (loading || currentUserLoading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-200px)]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    const isOfflineError = error.includes('الإنترنت');
    return (
        <div className="flex flex-col items-center justify-center h-[calc(100vh-200px)] text-center" dir="rtl">
            {isOfflineError ? <WifiOff className="h-16 w-16 text-destructive" /> : <UserX className="h-16 w-16 text-destructive" />}
            <h1 className="mt-4 text-2xl font-bold">{isOfflineError ? 'خطأ في الاتصال' : 'لم يتم العثور على المستخدم'}</h1>
            <p className="text-muted-foreground">{error}</p>
            <Button variant="link" onClick={() => router.back()}>العودة</Button>
        </div>
    );
  }

  if (!user) {
    return null; // Should be covered by error state, but as a fallback
  }

  const isOwnProfile = currentUser?.uid === user?.id;

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6" dir="rtl">
        <Card className="overflow-hidden">
            <CardHeader className="p-0">
                <div className="bg-card/50 h-32" />
            </CardHeader>
            <CardContent className="p-6 text-center -mt-20">
                 <div className="relative w-32 h-32 mx-auto">
                    <Avatar className="w-32 h-32 border-4 border-background shadow-md">
                        <AvatarImage src={user?.photoURL} alt={user?.name} data-ai-hint="user avatar" />
                        <AvatarFallback className="text-4xl">{user?.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <BadgeCheck className="absolute bottom-1 right-1 h-8 w-8 text-blue-500 fill-blue-500" />
                 </div>
                <h1 className="text-2xl font-bold mt-4">{user?.name}</h1>
                <p className="text-muted-foreground">@{user?.username}</p>
                {!isOwnProfile && (
                    <div className="mt-6 flex justify-center flex-wrap gap-2">
                        {renderFriendButton()}
                        <Button onClick={() => router.push(`/dashboard/chat/${user?.username}`)} disabled={friendStatus !== 'friends'}>
                            <MessageSquare className="ml-2 h-4 w-4" />
                            مراسلة
                        </Button>
                         <TransferDialog recipientUsername={user?.username}>
                             <Button variant="outline">
                                 <Send className="ml-2 h-4 w-4" />
                                 تحويل
                             </Button>
                         </TransferDialog>
                    </div>
                 )}
            </CardContent>
             <Separator />
             <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard icon={BarChart} value="3,450" label="إجمالي الصفقات" />
                <StatCard icon={Percent} value="99.8%" label="نسبة الإنجاز" />
                <StatCard icon={Calendar} value={user?.createdAt ? new Date(user.createdAt.seconds * 1000).toLocaleDateString('ar-EG') : 'غير معروف'} label="تاريخ الانضمام" />
                <StatCard icon={BarChart} value="5 دقائق" label="متوسط سرعة التداول" />
             </div>
        </Card>
        
        {isOwnProfile && (
             <Card>
                <CardHeader>
                    <CardTitle>معلومات الحساب</CardTitle>
                </CardHeader>
                <CardContent className="divide-y divide-border">
                    <InfoRow icon={UserIcon} label="اليوزر" value={`@${user?.username}`} />
                    <InfoRow icon={Mail} label="البريد الإلكتروني" value={user?.email || ''} />
                    <InfoRow icon={Calendar} label="تاريخ الانضمام" value={user?.createdAt ? new Date(user.createdAt.seconds * 1000).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' }) : 'غير معروف'} />
                    <InfoRow 
                        icon={ShieldCheckIcon} 
                        label="حالة الحساب" 
                        value={user?.frozen ? 'مجمد' : 'نشط'} 
                        valueVariant={user?.frozen ? 'destructive' : 'default'}
                    />
                </CardContent>
            </Card>
        )}

        <Card>
            <CardHeader>
                 <h2 className="text-xl font-bold">التقييمات والتعليقات</h2>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-32">
                     <p>لا توجد تقييمات لعرضها حاليًا.</p>
                     <p className="text-sm">سيتم عرض تقييمات المستخدمين هنا عند توفرها.</p>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}

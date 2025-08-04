
'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { collection, query, where, getDocs, orderBy, startAt, endAt } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Loader2, UserX, BadgeCheck, WifiOff, Search as SearchIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface FoundUser {
    id: string;
    name: string;
    username: string;
    photoURL: string;
}

function SearchResults() {
  const searchParams = useSearchParams();
  const q = searchParams.get('q');
  const [results, setResults] = useState<FoundUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const searchUsers = async () => {
      if (!q) {
          setResults([]);
          setLoading(false);
          setError(null);
          return
      };

      setLoading(true);
      setError(null);
      try {
        const usersRef = collection(db, 'users');
        const searchTerm = q.toLowerCase();

        // Query for username
        const usernameQuery = query(usersRef, 
            orderBy('username'), 
            startAt(searchTerm), 
            endAt(searchTerm + '\uf8ff')
        );

        // Query for email
        const emailQuery = query(usersRef,
            orderBy('email'),
            startAt(searchTerm),
            endAt(searchTerm + '\uf8ff')
        );
        
        const [usernameSnapshot, emailSnapshot] = await Promise.all([
            getDocs(usernameQuery),
            getDocs(emailQuery)
        ]);
        
        const foundUsersMap = new Map<string, FoundUser>();

        const processSnapshot = (snapshot: any) => {
             snapshot.forEach((doc: any) => {
                if (!foundUsersMap.has(doc.id)) {
                    const data = doc.data();
                    foundUsersMap.set(doc.id, {
                        id: doc.id,
                        name: data.name,
                        username: data.username,
                        photoURL: data.photoURL || `https://placehold.co/100x100.png`
                    });
                }
            });
        }
        
        processSnapshot(usernameSnapshot);
        processSnapshot(emailSnapshot);

        setResults(Array.from(foundUsersMap.values()));

      } catch (err: any) {
        console.error("Error searching for users:", err);
        setError("حدث خطأ أثناء البحث. يرجى التحقق من اتصالك بالإنترنت.");
      } finally {
        setLoading(false);
      }
    };

    // Debounce search to avoid too many requests
    const handler = setTimeout(() => {
        searchUsers();
    }, 300); // 300ms delay

    return () => {
        clearTimeout(handler);
    };

  }, [q]);

  const renderContent = () => {
    if (loading) {
        return (
            <div className="flex justify-center items-center h-48">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-48 text-center text-muted-foreground" dir="rtl">
                <WifiOff className="h-12 w-12" />
                <p className="mt-4 font-semibold">{error}</p>
                <p className="text-sm">قد تحتاج إلى اتصال بالإنترنت لإجراء عملية البحث.</p>
            </div>
        );
    }
    
    if (results.length === 0 && q) {
        return (
             <div className="flex flex-col items-center justify-center h-48 text-center text-muted-foreground" dir="rtl">
                <UserX className="h-12 w-12" />
                <p className="mt-4 text-lg font-semibold">لم يتم العثور على مستخدمين</p>
                <p className="text-sm">لم نتمكن من العثور على أي مستخدم بهذا اليوزر أو البريد الإلكتروني. الرجاء التأكد من كتابته بشكل صحيح.</p>
            </div>
        );
    }

    if (results.length > 0) {
        return (
            <div className="space-y-4">
                {results.map(user => (
                    <div key={user.id} className="flex items-center justify-between p-3 bg-card/50 rounded-lg">
                        <div className="flex items-center gap-4">
                             <div className="relative">
                                <Avatar className="h-12 w-12">
                                    <AvatarImage src={user.photoURL} alt={user.name} data-ai-hint="user avatar" />
                                    <AvatarFallback>{user.name.substring(0, 2)}</AvatarFallback>
                                </Avatar>
                                <BadgeCheck className="absolute -bottom-1 -right-1 h-5 w-5 text-blue-500 fill-blue-500" />
                             </div>
                            <div>
                                <p className="font-bold text-lg">{user.name}</p>
                                <p className="text-sm text-muted-foreground">@{user.username}</p>
                            </div>
                        </div>
                        <Link href={`/dashboard/profile/${user.username}`}>
                            <Button variant="outline">عرض الملف الشخصي</Button>
                        </Link>
                    </div>
                ))}
            </div>
        );
    }

    return (
      <div className="flex flex-col items-center justify-center h-48 text-center text-muted-foreground" dir="rtl">
          <SearchIcon className="h-12 w-12 mb-4" />
          <p className="text-lg">ابحث عن مستخدمين آخرين</p>
          <p className="text-sm">استخدم شريط البحث في الأعلى للعثور على مستخدمين عن طريق اليوزر أو البريد الإلكتروني.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
        <div>
            <h1 className="text-2xl font-bold tracking-tight">البحث عن مستخدم</h1>
            {q ? (
                <p className="text-muted-foreground">عرض النتائج لـ: <span className="font-bold text-primary">{q}</span></p>
            ) : (
                <p className="text-muted-foreground">اكتب يوزر المستخدم أو بريده الإلكتروني في شريط البحث أعلاه.</p>
            )}
        </div>

        <Card>
            <CardContent className="pt-6">
                {renderContent()}
            </CardContent>
        </Card>
    </div>
  );
}


export default function SearchPage() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center h-full"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
            <SearchResults />
        </Suspense>
    )
}

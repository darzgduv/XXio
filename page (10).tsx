
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useCollection } from 'react-firebase-hooks/firestore';
import { doc, setDoc, collection } from 'firebase/firestore';
import { auth, db, callFunction } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, UserX, DollarSign, WifiOff } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

// IMPORTANT: Replace with your actual admin email
const ADMIN_EMAIL = 'hmwdyalasbany34@gmail.com';

export default function AdminPage() {
  const [user, loading, error] = useAuthState(auth);
  const router = useRouter();
  const [isUpdating, setIsUpdating] = useState(false);
  const { toast } = useToast();

  const [usersSnapshot, usersLoading, usersError] = useCollection(
    collection(db, 'users')
  );

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
    if (!loading && user && user.email !== ADMIN_EMAIL) {
        // If not admin, redirect to dashboard
        router.push('/dashboard');
    }
  }, [user, loading, router]);

  const handleCandleControl = async (direction: 'up' | 'down' | 'random') => {
    setIsUpdating(true);
    try {
      const controlDocRef = doc(db, 'tradeControl', 'candle');
      await setDoc(controlDocRef, { direction: direction, timestamp: new Date() });
      toast({ title: 'Success', description: `Candle direction set to: ${direction}` });
    } catch (e) {
      console.error("Error updating document: ", e);
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to update candle control.' });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleFreezeAccount = async (userId: string, currentStatus: boolean) => {
    try {
        await callFunction('toggleFreezeUser', { userId, freeze: !currentStatus });
        toast({ title: 'Success', description: `User account status changed.` });
    } catch (e: any) {
        console.error("Error calling freeze function: ", e);
        toast({ variant: 'destructive', title: 'Error calling function', description: e.message });
    }
  }

  const handleConfiscateBalance = async (userId: string) => {
    try {
        await callFunction('confiscateBalance', { userId });
        toast({ title: 'Success', description: `User balance confiscated.` });
    } catch (e: any) {
        console.error("Error calling confiscate function: ", e);
        toast({ variant: 'destructive', title: 'Error calling function', description: e.message });
    }
  }

  if (loading) {
    return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }
  
  if (error) {
     return (
        <div className="flex flex-col h-screen items-center justify-center text-center" dir="rtl">
            <WifiOff className="h-16 w-16 text-destructive" />
            <h1 className="mt-4 text-2xl font-bold">خطأ في الاتصال</h1>
            <p className="text-muted-foreground">فشل جلب بيانات المسؤول. يرجى التحقق من اتصالك بالإنترنت.</p>
             <p className="text-xs text-muted-foreground mt-2">({error.message})</p>
        </div>
    );
  }

  if (user?.email !== ADMIN_EMAIL) {
    return <div className="flex h-screen items-center justify-center"><p>Access Denied. Redirecting...</p></div>;
  }
  
  const renderUserContent = () => {
    if (usersLoading) {
        return <TableRow><TableCell colSpan={6} className="text-center h-48"><Loader2 className="mx-auto h-8 w-8 animate-spin" /></TableCell></TableRow>;
    }
    if (usersError) {
        return (
            <TableRow>
                <TableCell colSpan={6} className="text-center h-48 text-muted-foreground" dir="rtl">
                     <WifiOff className="mx-auto h-12 w-12" />
                    <p className="font-semibold mt-2">فشل تحميل المستخدمين</p>
                    <p className="text-sm">يرجى التحقق من اتصالك بالإنترنت والمحاولة مرة أخرى.</p>
                    <p className="text-xs mt-2">({usersError.message})</p>
                </TableCell>
            </TableRow>
        );
    }
     if (usersSnapshot?.empty) {
        return (
            <TableRow>
                <TableCell colSpan={6} className="text-center h-48 text-muted-foreground" dir="rtl">
                  لا يوجد مستخدمون لعرضهم. تأكد من أن قواعد Firestore تسمح للمسؤول بقراءة مجموعة 'users'.
                </TableCell>
            </TableRow>
        );
    }
    return usersSnapshot?.docs.map(userDoc => {
        const userData = userDoc.data();
        // Do not show the admin in the user list
        if (userData.email === ADMIN_EMAIL) return null;
        
        return (
            <TableRow key={userDoc.id}>
                <TableCell className="font-medium">{userData.name || 'غير متوفر'}</TableCell>
                <TableCell>{userData.email}</TableCell>
                <TableCell>${(userData.balance || 0).toFixed(2)}</TableCell>
                 <TableCell>{userData.createdAt ? new Date(userData.createdAt.seconds * 1000).toLocaleDateString('ar-EG') : 'غير متوفر'}</TableCell>
                <TableCell>
                    <Badge variant={userData.frozen ? 'destructive' : 'default'}>{userData.frozen ? 'مجمد' : 'نشط'}</Badge>
                </TableCell>
                <TableCell className="flex justify-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleFreezeAccount(userDoc.id, userData.frozen)}>
                        <UserX className="ml-1 h-4 w-4" />
                        {userData.frozen ? 'إلغاء التجميد' : 'تجميد'}
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => handleConfiscateBalance(userDoc.id)}>
                        <DollarSign className="ml-1 h-4 w-4" />
                        مصادرة الرصيد
                    </Button>
                </TableCell>
            </TableRow>
        )
    });
  }

  return (
    <div className="flex flex-col items-center min-h-screen bg-background p-4 gap-6" dir="rtl">
        <div className="w-full max-w-6xl">
            <Card>
                <CardHeader>
                <CardTitle>لوحة تحكم المسؤول</CardTitle>
                <CardDescription>
                    مرحباً يا <span className="font-bold">{user?.email}</span>. استخدم هذه اللوحة للتحكم الكامل في المنصة.
                </CardDescription>
                </CardHeader>
                <CardContent>
                    <Button variant="outline" onClick={() => router.push('/dashboard')}>العودة إلى لوحة القيادة</Button>
                </CardContent>
            </Card>
        </div>

      <div className="w-full max-w-6xl">
        <Card>
            <CardHeader>
            <CardTitle>التحكم في التداول</CardTitle>
            <CardDescription>
                تحكم في اتجاه شمعة التداول التالية لجميع المستخدمين.
            </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button
                onClick={() => handleCandleControl('up')}
                className="bg-green-500 hover:bg-green-600 text-white"
                disabled={isUpdating}
                >
                {isUpdating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                صعود
                </Button>
                <Button
                onClick={() => handleCandleControl('down')}
                className="bg-red-500 hover:bg-red-600 text-white"
                disabled={isUpdating}
                >
                {isUpdating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                هبوط
                </Button>
                <Button
                onClick={() => handleCandleControl('random')}
                variant="secondary"
                disabled={isUpdating}
                >
                {isUpdating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                عشوائي (الوضع الافتراضي)
                </Button>
            </div>
            </CardContent>
        </Card>
      </div>

       <div className="w-full max-w-6xl">
        <Card>
            <CardHeader>
            <CardTitle>إدارة المستخدمين</CardTitle>
            <CardDescription>
                عرض وإدارة حسابات المستخدمين وأرصدتهم.
            </CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="text-right">الاسم</TableHead>
                            <TableHead className="text-right">البريد الإلكتروني</TableHead>
                            <TableHead className="text-right">الرصيد</TableHead>
                             <TableHead className="text-right">تاريخ التسجيل</TableHead>
                            <TableHead className="text-right">الحالة</TableHead>
                            <TableHead className="text-center">الإجراءات</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                       {renderUserContent()}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
       </div>
    </div>
  );
}

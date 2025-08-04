
'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Send, Loader2, WifiOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { callFunction } from '@/lib/firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';


interface TransferDialogProps {
    children: ReactNode;
    recipientUsername?: string;
}

export function TransferDialog({ children, recipientUsername = '' }: TransferDialogProps) {
  const { toast } = useToast();
  const [user, userLoading, userError] = useAuthState(auth);
  const [amount, setAmount] = useState('');
  const [asset, setAsset] = useState('USDT');
  const [recipient, setRecipient] = useState(recipientUsername);
  const [loading, setLoading] = useState(false);
  const [balance, setBalance] = useState(0);
  const [balanceLoading, setBalanceLoading] = useState(true);
  const [balanceError, setBalanceError] = useState<string | null>(null);

  useEffect(() => {
    setRecipient(recipientUsername);
  }, [recipientUsername]);
  
  useEffect(() => {
    if (userError) {
        setBalanceError("فشل تحميل بيانات المستخدم.");
        setBalanceLoading(false);
        return;
    }
    if (!user) {
        setBalanceLoading(false);
        return
    };
    
    setBalanceLoading(true);
    setBalanceError(null);
    const userDocRef = doc(db, 'users', user.uid);
    const unsubscribe = onSnapshot(userDocRef, (doc) => {
        if(doc.exists()) {
            setBalance(doc.data().balance || 0);
        } else {
             setBalanceError("لم يتم العثور على بيانات المستخدم.");
        }
        setBalanceLoading(false);
    }, (error) => {
        console.error("Error fetching balance:", error);
        setBalanceError("فشل تحميل الرصيد. يرجى التحقق من اتصالك بالإنترنت.");
        setBalanceLoading(false);
    });
    return () => unsubscribe();
  }, [user, userError]);


  const handleTransfer = async () => {
    if (!recipient || !amount || !asset) {
        toast({ variant: 'destructive', title: 'خطأ', description: 'الرجاء ملء جميع الحقول.' });
        return;
    }
    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
        toast({ variant: 'destructive', title: 'خطأ', description: 'الرجاء إدخال مبلغ صحيح.' });
        return;
    }
     if (numericAmount > balance) {
        toast({ variant: 'destructive', title: 'خطأ', description: 'رصيدك غير كافي لإتمام هذه العملية.' });
        return;
    }

    setLoading(true);
    try {
        const result = await callFunction('transferFunds', {
            toUsername: recipient,
            amount: numericAmount,
            asset: asset,
        });

        if (result.data && (result.data as any).success) {
             toast({
                title: 'تم التحويل بنجاح!',
                description: `لقد قمت بتحويل ${numericAmount} ${asset} إلى ${recipient}.`,
            });
            // Reset fields and maybe close the dialog
            setAmount('');
            setRecipient('');
            // Manually trigger close if needed, but DialogClose will handle it
        } else {
             throw new Error((result.data as any)?.error || 'فشل التحويل.');
        }

    } catch(e: any) {
        console.error("Transfer error:", e);
        toast({
            variant: 'destructive',
            title: 'فشل التحويل',
            description: e.message,
        });
    } finally {
        setLoading(false);
    }
  };
  
  const renderBalance = () => {
      if (balanceLoading) {
          return <span className="text-xs">جاري تحميل الرصيد...</span>
      }
      if (balanceError) {
          return <span className="text-xs text-destructive">{balanceError}</span>
      }
      return `الرصيد: $${balance.toFixed(2)}`;
  }

  return (
    <Dialog onOpenChange={(open) => { if(!open) { setLoading(false); setAmount(''); setRecipient(recipientUsername || '');}} }>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]" dir="rtl">
        <DialogHeader className="text-right">
          <DialogTitle className="flex items-center gap-2">
            <Send />
            إرسال / تحويل الأموال
          </DialogTitle>
          <DialogDescription>
            أرسل الأموال إلى مستخدم آخر على المنصة.
          </DialogDescription>
        </DialogHeader>
        {userLoading ? <div className="py-4 flex justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div> : (
        <div className="grid gap-4 py-4">
            <div className="space-y-2 text-right">
                <Label htmlFor="recipient">يوزر المستلم</Label>
                <Input 
                    id="recipient" 
                    placeholder="أدخل يوزر المستلم"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    className="text-left"
                />
            </div>
            <div className="space-y-2 text-right">
                <Label>العملة</Label>
                 <Select value={asset} onValueChange={setAsset} disabled={!!balanceError || balanceLoading}>
                    <SelectTrigger>
                        <SelectValue placeholder="اختر العملة" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="USDT">USDT ({renderBalance()})</SelectItem>
                        {/* Add other assets later */}
                    </SelectContent>
                </Select>
            </div>
            <div className="space-y-2 text-right">
                <Label htmlFor="amount">المبلغ</Label>
                <div className='relative'>
                    <Input 
                        id="amount" 
                        type="number"
                        placeholder="0.00" 
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="text-left pr-10"
                        disabled={!!balanceError || balanceLoading}
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">{asset}</span>
                </div>
                 <div className="text-xs text-muted-foreground flex justify-between">
                    <span>الرسوم: 0.00 {asset}</span>
                    <Button 
                        variant="link" 
                        size="sm" 
                        className="p-0 h-auto" 
                        onClick={() => setAmount(balance.toString())}
                        disabled={!!balanceError || balanceLoading}
                    >
                        الحد الأقصى
                    </Button>
                </div>
            </div>
        </div>
        )}
        <DialogFooter className="gap-2 sm:justify-start">
             <DialogClose asChild>
                <Button type="button" variant="secondary" disabled={loading}>
                    إلغاء
                </Button>
             </DialogClose>
            <Button type="button" onClick={handleTransfer} disabled={loading || !recipient || !amount || !!balanceError || userLoading || balanceLoading}>
                {loading ? <Loader2 className="ml-2 h-4 w-4 animate-spin" /> : <Send className="ml-2 h-4 w-4" />}
                تأكيد التحويل
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

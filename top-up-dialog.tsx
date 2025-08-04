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
import { Copy, CreditCard } from 'lucide-react';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import type { ReactNode } from 'react';
import { useState } from 'react';

interface TopUpDialogProps {
    children: ReactNode;
    adminWalletAddress: string;
}

export function TopUpDialog({ children, adminWalletAddress }: TopUpDialogProps) {
  const { toast } = useToast();
  const [amount, setAmount] = useState('');

  const handleCopy = () => {
    navigator.clipboard.writeText(adminWalletAddress);
    toast({
      title: 'تم نسخ العنوان!',
      description: 'تم نسخ عنوان محفظة المسؤول بنجاح.',
    });
  };

  const handleConfirm = () => {
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
        toast({
            variant: 'destructive',
            title: 'خطأ',
            description: 'الرجاء إدخال مبلغ صحيح.',
        });
        return;
    }
    // The DialogClose is inside the button, so it will close automatically.
    toast({
      title: 'تم استلام طلب الشحن',
      description: `سيتم إضافة ${amount} USDT إلى حسابك في غضون دقيقتين كحد أقصى.`,
    });
  };
  
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(adminWalletAddress)}`;

  return (
    <Dialog>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]" dir="rtl">
        <DialogHeader className="text-right">
          <DialogTitle className="flex items-center gap-2">
            <CreditCard />
            شحن الحساب
          </DialogTitle>
          <DialogDescription>
            أرسل المبلغ المطلوب إلى العنوان أدناه لشحن حسابك.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
            <div className="flex items-center justify-center">
                <Image
                    src={qrCodeUrl}
                    width={200}
                    height={200}
                    alt={`QR Code for ${adminWalletAddress}`}
                    className="rounded-lg"
                    data-ai-hint="QR code"
                />
            </div>
            <div className="space-y-2 text-right">
                <Label htmlFor="address">عنوان المحفظة (USDT - TRC20)</Label>
                <div className="flex items-center gap-2">
                    <Input id="address" value={adminWalletAddress} readOnly className="text-left"/>
                    <Button type="button" size="icon" variant="outline" onClick={handleCopy}>
                        <Copy className="h-4 w-4" />
                    </Button>
                </div>
            </div>
            <div className="space-y-2 text-right">
                <Label htmlFor="amount">المبلغ (USDT)</Label>
                <Input 
                    id="amount" 
                    type="number"
                    placeholder="أدخل المبلغ المراد شحنه" 
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="text-left"
                />
            </div>
        </div>
        <DialogFooter className="gap-2 sm:justify-start">
            <DialogClose asChild>
                <Button type="button" variant="secondary">
                    إلغاء
                </Button>
            </DialogClose>
            <DialogClose asChild>
                <Button type="button" onClick={handleConfirm}>
                    تأكيد الإرسال
                </Button>
            </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

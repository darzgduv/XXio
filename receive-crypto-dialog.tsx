'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Copy } from 'lucide-react';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import type { ReactNode } from 'react';

interface ReceiveCryptoDialogProps {
    children: ReactNode;
    assetName: string;
    assetSymbol: string;
    walletAddress: string;
}

export function ReceiveCryptoDialog({ children, assetName, assetSymbol, walletAddress }: ReceiveCryptoDialogProps) {
  const { toast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(walletAddress);
    toast({
      title: 'تم النسخ إلى الحافظة!',
      description: 'تم نسخ عنوان المحفظة بنجاح.',
    });
  };
  
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(walletAddress)}`;

  return (
    <Dialog>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]" dir="rtl">
        <DialogHeader className="text-right">
          <DialogTitle>استلام {assetName} ({assetSymbol})</DialogTitle>
          <DialogDescription>
            شارك عنوانك أو رمز الاستجابة السريعة لاستلام العملات الرقمية.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
            <div className="flex items-center justify-center">
                <Image
                    src={qrCodeUrl}
                    width={200}
                    height={200}
                    alt={`QR Code for ${walletAddress}`}
                    className="rounded-lg"
                    data-ai-hint="QR code"
                />
            </div>
            <div className="space-y-2 text-right">
                <Label htmlFor="network">الشبكة</Label>
                <Select defaultValue={assetSymbol.toLowerCase()}>
                    <SelectTrigger id="network">
                        <SelectValue placeholder="اختر شبكة" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="btc">شبكة Bitcoin</SelectItem>
                        <SelectItem value="eth">شبكة Ethereum</SelectItem>
                        <SelectItem value="sol">شبكة Solana</SelectItem>
                        <SelectItem value="usdt">شبكة Tether</SelectItem>
                        <SelectItem value="bnb">شبكة BNB</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="space-y-2 text-right">
                <Label htmlFor="address">عنوان {assetSymbol} الخاص بك</Label>
                <div className="flex items-center gap-2">
                    <Input id="address" value={walletAddress} readOnly className="text-left"/>
                    <Button type="submit" size="icon" variant="outline" onClick={handleCopy}>
                        <Copy className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

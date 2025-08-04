
'use client';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowDownLeft, ArrowUpRight, Repeat, CreditCard, Send } from "lucide-react";
import { ReceiveCryptoDialog } from "@/components/receive-crypto-dialog";
import { TopUpDialog } from "@/components/top-up-dialog";
import { TransferDialog } from "@/components/transfer-dialog";

const assets = [
    { name: 'Bitcoin', symbol: 'BTC', total: 0.5, available: 0.4, inOrders: 0.1, icon: 'https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@1a63530be6e374711a8554f31b17e4cb92c25669/128/color/btc.png' },
    { name: 'Ethereum', symbol: 'ETH', total: 10, available: 8, inOrders: 2, icon: 'https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@1a63530be6e374711a8554f31b17e4cb92c25669/128/color/eth.png' },
    { name: 'Tether', symbol: 'USDT', total: 15000, available: 15000, inOrders: 0, icon: 'https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@1a63530be6e374711a8554f31b17e4cb92c25669/128/color/usdt.png' },
    { name: 'BNB', symbol: 'BNB', total: 50, available: 50, inOrders: 0, icon: 'https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@1a63530be6e374711a8554f31b17e4cb92c25669/128/color/bnb.png' },
    { name: 'Solana', symbol: 'SOL', total: 100, available: 75, inOrders: 25, icon: 'https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@1a63530be6e374711a8554f31b17e4cb92c25669/128/color/sol.png' },
];


export default function WalletPage() {
  const adminWalletAddress = "TAYBAtUqGZfobc7enJJKp4v7NiF4TmzPgK"; // Important: Replace with your actual wallet address

  return (
    <div className="space-y-6" dir="rtl">
    <Card>
      <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <CardTitle>DAR Z WALLET</CardTitle>
          <CardDescription>عرض وإدارة أصولك الرقمية.</CardDescription>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
            <TransferDialog>
                <Button className="flex-1 md:flex-initial">
                    <Send className="ml-2 h-4 w-4" />
                    تحويل
                </Button>
            </TransferDialog>
            <TopUpDialog adminWalletAddress={adminWalletAddress}>
                <Button variant="outline" className="flex-1 md:flex-initial">
                    <CreditCard className="ml-2 h-4 w-4" />
                    شحن الحساب
                </Button>
            </TopUpDialog>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right">الأصل</TableHead>
              <TableHead className="text-right">الإجمالي</TableHead>
              <TableHead className="text-right">المتاح</TableHead>
              <TableHead className="text-right">قيد الطلب</TableHead>
              <TableHead className="text-left">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {assets.map(asset => (
              <TableRow key={asset.symbol}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <img src={asset.icon} alt={asset.name} className="h-8 w-8 rounded-full" data-ai-hint={`${asset.name} crypto`} />
                    <div>
                      <div className="font-medium">{asset.symbol}</div>
                      <div className="text-sm text-muted-foreground">{asset.name}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-right">{asset.total}</TableCell>
                <TableCell className="text-right">{asset.available}</TableCell>
                <TableCell className="text-right">{asset.inOrders}</TableCell>
                <TableCell className="text-left">
                  <div className="flex items-center justify-end gap-2">
                    <TransferDialog recipientUsername="">
                         <Button variant="outline" size="icon">
                            <ArrowUpRight className="h-4 w-4" />
                            <span className="sr-only">إرسال</span>
                        </Button>
                    </TransferDialog>
                    <ReceiveCryptoDialog 
                        assetName={asset.name} 
                        assetSymbol={asset.symbol} 
                        walletAddress="bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh"
                    >
                         <Button variant="outline" size="icon">
                            <ArrowDownLeft className="h-4 w-4" />
                            <span className="sr-only">استلام</span>
                        </Button>
                    </ReceiveCryptoDialog>
                    <Button variant="outline" size="icon">
                      <Repeat className="h-4 w-4" />
                      <span className="sr-only">تداول</span>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
    </div>
  );
}

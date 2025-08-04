
'use client';
import { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronRight, Gift, Grid, Search, Send, ShieldCheck, UserPlus } from 'lucide-react';
import { fetchCryptoPrices, CryptoPrice } from '@/ai/flows/crypto-prices-flow';

const quickAccessItems = [
    { icon: UserPlus, label: 'الإحالة' },
    { icon: ShieldCheck, label: 'Sharia Earn' },
    { icon: Gift, label: 'Earn' },
    { icon: Send, label: 'اضغط زر واربح' },
    { icon: Grid, label: 'المزيد' },
]

export default function DashboardPage() {
    const [assets, setAssets] = useState<CryptoPrice[]>([]);

    useEffect(() => {
        const getPrices = async () => {
            try {
                const prices = await fetchCryptoPrices();
                setAssets(prices);
            } catch (error) {
                console.error("Error fetching crypto prices:", error);
            }
        };

        getPrices();
    }, []);

  return (
    <div className="grid gap-6" dir="rtl">
        {/* Search bar is now in the main layout */}

        <div className="grid grid-cols-5 gap-2 text-center text-xs font-medium">
           {quickAccessItems.map(item => (
                <div key={item.label} className="flex flex-col items-center gap-2">
                    <Button variant="secondary" size="icon" className="h-14 w-14 rounded-xl bg-card/80 shadow-sm border border-border">
                        <item.icon className="h-6 w-6 text-primary" />
                    </Button>
                    <span className="text-muted-foreground">{item.label}</span>
                </div>
            ))}
        </div>
        

        <Card className="bg-card/80">
            <Tabs defaultValue="hot" className="w-full">
                <CardHeader>
                  <TabsList className="w-full justify-start bg-transparent p-0 border-b rounded-none" dir="rtl">
                      <TabsTrigger value="favorites" className="data-[state=active]:shadow-none data-[state=active]:border-b-2 border-primary rounded-none">المفضلات</TabsTrigger>
                      <TabsTrigger value="hot" className="data-[state=active]:shadow-none data-[state=active]:border-b-2 border-primary rounded-none">رائج</TabsTrigger>
                      <TabsTrigger value="new" className="data-[state=active]:shadow-none data-[state=active]:border-b-2 border-primary rounded-none">جديدة</TabsTrigger>
                      <TabsTrigger value="top_gainers" className="data-[state=active]:shadow-none data-[state=active]:border-b-2 border-primary rounded-none">الأعلى ربحا</TabsTrigger>
                      <TabsTrigger value="top_losers" className="data-[state=active]:shadow-none data-[state=active]:border-b-2 border-primary rounded-none">الأعلى خسارة</TabsTrigger>
                  </TabsList>
                </CardHeader>
                <CardContent>
                  <TabsContent value="hot">
                      <Table>
                          <TableHeader>
                              <TableRow className="border-b-primary/20">
                                  <TableHead className="text-right">الاسم</TableHead>
                                  <TableHead className="text-center">آخر سعر</TableHead>
                                  <TableHead className="text-left">التغير 24س %</TableHead>
                              </TableRow>
                          </TableHeader>
                          <TableBody>
                              {assets.length > 0 ? (
                                  assets.map(asset => (
                                      <TableRow key={asset.symbol} className="border-b-primary/10">
                                          <TableCell>
                                              <div className="flex items-center gap-3">
                                                  <img src={asset.icon} alt={asset.name} className="h-8 w-8 rounded-full" data-ai-hint={`${asset.name} crypto`} />
                                                  <div>
                                                    <div className="font-medium">{asset.symbol}</div>
                                                    <div className="text-sm text-muted-foreground">{asset.name}</div>
                                                  </div>
                                              </div>
                                          </TableCell>
                                          <TableCell className="text-center">
                                              <div className="font-semibold">${asset.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                          </TableCell>
                                          <TableCell className="text-left">
                                              <Badge variant={asset.change >= 0 ? 'default' : 'destructive'} className={`w-20 justify-center ${asset.change >= 0 ? 'bg-green-600/20 text-green-400 border border-green-600/30' : 'bg-red-600/20 text-red-400 border border-red-600/30'}`}>
                                                  {asset.change.toFixed(2)}%
                                              </Badge>
                                          </TableCell>
                                      </TableRow>
                                  ))
                              ) : (
                                  <TableRow>
                                      <TableCell colSpan={3} className="text-center">
                                          Loading crypto prices...
                                      </TableCell>
                                  </TableRow>
                              )}
                          </TableBody>
                      </Table>
                      <div className="text-center py-4">
                          <Button variant="link">عرض المزيد</Button>
                      </div>
                  </TabsContent>
                </CardContent>
            </Tabs>
        </Card>

        <Card className="bg-card/80">
            <CardHeader>
                <CardTitle>اكتشف</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <div className="flex items-start gap-4">
                        <img src="https://placehold.co/40x40.png" alt="User avatar" className="rounded-full" data-ai-hint="user avatar" />
                        <div className="flex-1">
                            <div className="flex justify-between items-center">
                                <p className="font-semibold text-primary">دبعي كارثه</p>
                                <p className="text-xs text-muted-foreground">٢٩ يوليو</p>
                            </div>
                            <p className="mt-1">
                            🔥 هل جربت تربح من Binance بدون رأس مال؟ أنا كسبت 50$ في 7 أيام فقط من تعلم واكسب + محفظة Web3 + الفعاليات. الفرصة قدامك... جربها بنفسك من أول بوست عندي..
                            </p>
                        </div>
                         <img src="https://placehold.co/60x60.png" alt="Bitcoin" className="rounded-md" data-ai-hint="bitcoin coin" />
                    </div>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}

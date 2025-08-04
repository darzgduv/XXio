
'use client';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useEffect, useState } from "react";
import { collection, getDocs, limit, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { BadgeCheck, Loader2, WifiOff } from "lucide-react";
import Link from "next/link";

interface OfferUser {
  uid: string;
  username: string;
  name: string;
  photoURL: string;
}

const offers = [
  { price: '65,000.12', available: '0.5 BTC', limit: '$500 - $10,000', payment: ['Bank Transfer', 'Wise'] },
  { price: '65,005.50', available: '0.2 BTC', limit: '$200 - $5,000', payment: ['PayPal'] },
  { price: '65,010.00', available: '1.0 BTC', limit: '$1,000 - $50,000', payment: ['Bank Transfer'] },
  { price: '65,015.75', available: '0.1 BTC', limit: '$100 - $1,000', payment: ['Revolut', 'Wise'] },
];

const TradeTab = ({ action }: { action: 'Buy' | 'Sell' }) => {
  const [users, setUsers] = useState<OfferUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      setError(null);
      try {
        const usersRef = collection(db, 'users');
        // Fetching 4 random users to act as sellers/buyers
        const q = query(usersRef, limit(4));
        const querySnapshot = await getDocs(q);
        const fetchedUsers: OfferUser[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          fetchedUsers.push({
            uid: doc.id,
            username: data.username || 'unknown',
            name: data.name || 'Anonymous',
            photoURL: data.photoURL || `https://placehold.co/40x40.png`,
          });
        });
        setUsers(fetchedUsers);
      } catch (err: any) {
        console.error("Error fetching users for P2P:", err);
        setError("فشل تحميل المعلنين. يرجى التحقق من اتصالك بالإنترنت.");
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const renderContent = () => {
      if (loading) {
         return (
             <TableRow>
                <TableCell colSpan={5} className="h-64 text-center">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto" />
                </TableCell>
             </TableRow>
         )
      }

      if (error) {
          return (
            <TableRow>
                <TableCell colSpan={5} className="h-64 text-center text-muted-foreground" dir="rtl">
                    <WifiOff className="h-12 w-12 mx-auto" />
                    <p className="mt-4 font-semibold">{error}</p>
                    <p className="text-sm">قد تحتاج إلى اتصال بالإنترنت لعرض هذه البيانات لأول مرة.</p>
                </TableCell>
            </TableRow>
          )
      }

      if (users.length === 0) {
          return (
             <TableRow>
                <TableCell colSpan={5} className="text-center h-48 text-muted-foreground">
                    لا يوجد مستخدمون لعرضهم حاليًا.
                </TableCell>
            </TableRow>
          )
      }

      return (
         <TableBody>
            {users.map((user, index) => (
              <TableRow key={user.uid}>
                <TableCell>
                  <Link href={`/dashboard/profile/${user.username}`} className="flex items-center gap-2 hover:underline">
                    <div className="relative">
                        <Avatar>
                          <AvatarImage src={user.photoURL} data-ai-hint="user avatar" />
                          <AvatarFallback>{user.name.substring(0, 2)}</AvatarFallback>
                        </Avatar>
                        <BadgeCheck className="absolute -bottom-1 -right-1 h-4 w-4 text-blue-500 fill-blue-500" />
                    </div>
                    <div>
                        <span className="font-medium">{user.name}</span>
                        <p className="text-xs text-muted-foreground">@{user.username}</p>
                    </div>
                  </Link>
                </TableCell>
                <TableCell className="font-semibold text-primary">{offers[index % offers.length].price} USDT</TableCell>
                <TableCell>
                  <div>المتاح: <span className="font-medium">{offers[index % offers.length].available}</span></div>
                  <div className="text-sm text-muted-foreground">الحد: {offers[index % offers.length].limit}</div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {offers[index % offers.length].payment.map(p => (
                      <span key={p} className="text-xs bg-muted px-2 py-1 rounded-md">{p}</span>
                    ))}
                  </div>
                </TableCell>
                <TableCell className="text-left">
                  <Button size="sm" className={action === 'Buy' ? 'bg-primary hover:bg-primary/90' : 'bg-accent hover:bg-accent/90'}>
                    {action === 'Buy' ? 'شراء' : 'بيع'} BTC
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
      )
  }

  return (
  <Card>
    <CardContent className="pt-6" dir="rtl">
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[150px]">
          <Input placeholder="المبلغ" />
        </div>
        <div className="flex-1 min-w-[150px]">
          <Select defaultValue="USDT">
            <SelectTrigger>
              <SelectValue placeholder="العملة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="USDT">USDT</SelectItem>
              <SelectItem value="USD">USD</SelectItem>
              <SelectItem value="EUR">EUR</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1 min-w-[150px]">
          <Select defaultValue="all">
            <SelectTrigger>
              <SelectValue placeholder="طريقة الدفع" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل طرق الدفع</SelectItem>
              <SelectItem value="bank">تحويل بنكي</SelectItem>
              <SelectItem value="wise">Wise</SelectItem>
              <SelectItem value="paypal">PayPal</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button className="w-full sm:w-auto">بحث</Button>
      </div>
      
      <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right">المعلن</TableHead>
              <TableHead className="text-right">السعر</TableHead>
              <TableHead className="text-right">الحدود/المتاح</TableHead>
              <TableHead className="text-right">الدفع</TableHead>
              <TableHead className="text-left">الإجراء</TableHead>
            </TableRow>
          </TableHeader>
          {renderContent()}
        </Table>

    </CardContent>
  </Card>
)};


export default function P2PPage() {
  return (
    <div className="space-y-6" dir="rtl">
       <div>
        <h1 className="text-2xl font-bold tracking-tight">تداول P2P</h1>
        <p className="text-muted-foreground">شراء وبيع العملات الرقمية مباشرة مع مستخدمين آخرين.</p>
       </div>
      <Tabs defaultValue="buy" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-sm">
          <TabsTrigger value="buy">شراء</TabsTrigger>
          <TabsTrigger value="sell">بيع</TabsTrigger>
        </TabsList>
        <TabsContent value="buy">
          <TradeTab action="Buy" />
        </TabsContent>
        <TabsContent value="sell">
          <TradeTab action="Sell" />
        </TabsContent>
      </Tabs>
    </div>
  );
}

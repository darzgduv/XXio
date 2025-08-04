
'use client';

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarTrigger,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard,
  Users,
  Wallet,
  LogOut,
  User,
  Settings,
  Headphones,
  Search,
  Bell,
  Menu,
  Shield,
  BarChart3,
  CandlestickChart,
  Newspaper,
  BadgeCheck,
  MessageSquare
} from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useDocumentData } from 'react-firebase-hooks/firestore';
import { auth, db } from '@/lib/firebase';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { doc } from 'firebase/firestore';

const ADMIN_EMAIL = 'hmwdyalasbany34@gmail.com';


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, loading] = useAuthState(auth);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [userData] = useDocumentData(user ? doc(db, 'users', user.uid) : null);

  const menuItems = [
    { href: '/dashboard', label: 'الرئيسية', icon: LayoutDashboard },
    { href: '/dashboard/p2p', label: 'التداول', icon: Users },
    { href: '/dashboard/wallet', label: 'المحفظة', icon: Wallet },
  ];

  const handleLogout = async () => {
    await auth.signOut();
    router.push('/login');
  };

  const openGmail = () => {
    const email = 'ssd200620062006mm@gmail.com';
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${email}`;
    window.open(gmailUrl, '_blank');
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/dashboard/search?q=${searchQuery.trim()}`);
  };
  
  // Navigate to search page as user types
  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (pathname !== '/dashboard/search') {
        router.push(`/dashboard/search?q=${query.trim()}`);
    } else {
        // If already on search page, update the URL without full navigation
        router.replace(`/dashboard/search?q=${query.trim()}`);
    }
  }


  return (
    <SidebarProvider>
        <div className="flex flex-col min-h-screen bg-background" dir="rtl">
            <header className="flex h-14 items-center justify-between gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6">
                <div className="flex items-center gap-2">
                     <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <div className="relative">
                                <Avatar className="h-9 w-9 cursor-pointer border-2 border-primary/50">
                                    <AvatarImage src={user?.photoURL || "https://placehold.co/100x100.png"} alt="User" data-ai-hint="user avatar" />
                                    <AvatarFallback>{user?.email?.[0].toUpperCase()}</AvatarFallback>
                                </Avatar>
                                <BadgeCheck className="absolute -bottom-1 -right-1 h-4 w-4 text-blue-500 fill-blue-500" />
                            </div>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                            <DropdownMenuLabel>{userData?.name || user?.email}</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                             {user?.email === ADMIN_EMAIL && (
                                <DropdownMenuItem onClick={() => router.push('/admin')}>
                                    <Shield className="mr-2 h-4 w-4 text-primary" />
                                    <span>لوحة تحكم المسؤول</span>
                                </DropdownMenuItem>
                             )}
                            <DropdownMenuItem onClick={() => router.push(`/dashboard/profile/${userData?.username}`)} disabled={!userData}>
                                <User className="mr-2 h-4 w-4" />
                                <span>الملف الشخصي</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                <Settings className="mr-2 h-4 w-4" />
                                <span>الإعدادات</span>
                            </DropdownMenuItem>
                             <DropdownMenuItem onClick={openGmail}>
                                <Headphones className="mr-2 h-4 w-4" />
                                <span>الدعم الفني</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={handleLogout}>
                                <LogOut className="mr-2 h-4 w-4" />
                                <span>تسجيل الخروج</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
                
                 <div className="flex-1 max-w-sm lg:max-w-md">
                     <form onSubmit={handleSearch} className="relative w-full">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="...البحث عن مستخدمين باليوزر أو البريد الإلكتروني"
                            className="pr-10 pl-4 bg-card/50"
                            value={searchQuery}
                            onChange={handleSearchInputChange}
                        />
                    </form>
                </div>

                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Button variant="ghost" size="icon" className="rounded-full"><Bell className="h-5 w-5" /></Button>
                         <span className="absolute top-1 right-1 flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                        </span>
                    </div>
                </div>
            </header>
            <div className="flex flex-1 overflow-hidden">
                <main className="flex-1 p-4 lg:p-6 overflow-y-auto">{children}</main>
            </div>
            <footer className="flex items-center justify-around border-t bg-card/50 p-2 text-xs text-muted-foreground backdrop-blur-sm md:hidden">
                 <Button variant="ghost" className={`flex flex-col h-auto p-1 ${pathname === '/dashboard' ? 'text-primary' : ''}`} onClick={() => router.push('/dashboard')}>
                    <LayoutDashboard className="h-5 w-5" />
                    <span>الرئيسية</span>
                </Button>
                 <Button variant="ghost" className="flex flex-col h-auto p-1" >
                    <BarChart3 className="h-5 w-5" />
                    <span>الأسواق</span>
                </Button>
                <Button variant="ghost" className={`relative flex flex-col h-auto p-1 -mt-8 bg-background rounded-full w-16 h-16 border-2 border-primary shadow-lg ${pathname === '/dashboard/trade' ? 'text-primary' : ''}`} onClick={() => router.push('/dashboard/trade')}>
                     <CandlestickChart className="h-6 w-6" />
                    <span className="text-xs">تداول</span>
                </Button>
                <Button variant="ghost" className={`flex flex-col h-auto p-1 ${pathname.startsWith('/dashboard/chat') ? 'text-primary' : ''}`} onClick={() => router.push('/dashboard/chat')}>
                    <MessageSquare className="h-5 w-5"/>
                    <span>الدردشات</span>
                </Button>
                 <Button variant="ghost" className={`flex flex-col h-auto p-1 ${pathname === '/dashboard/wallet' ? 'text-primary' : ''}`} onClick={() => router.push('/dashboard/wallet')}>
                    <Wallet className="h-5 w-5" />
                    <span>الأصول</span>
                </Button>
            </footer>
        </div>
    </SidebarProvider>
  );
}

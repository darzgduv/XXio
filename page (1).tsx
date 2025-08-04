
'use client';
import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Phone, ChevronLeft, Mail, Lock, User, Loader2 } from "lucide-react";
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { auth, db } from '@/lib/firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPopup,
  updateProfile
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';


const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="24px" height="24px" {...props}>
        <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
        <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
        <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
        <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574l6.19,5.238C39.99,36.636,44,30.85,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
    </svg>
);

const FacebookIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24px" height="24px" {...props}>
        <path d="M22,12c0-5.523-4.477-10-10-10S2,6.477,2,12c0,4.99,3.657,9.128,8.438,9.878V15.89h-2.54V12.54h2.54V9.797 c0-2.506,1.492-3.89,3.777-3.89c1.094,0,2.238,0.195,2.238,0.195v2.953h-1.5c-1.22,0-1.6,0.78-1.6,1.562v1.875h3.328l-0.532,3.35h-2.796 v6.028C18.343,21.128,22,16.99,22,12z" fill="#1877F2"/>
    </svg>
);

type AuthView = 'login' | 'signup' | 'options';

export default function LoginPage() {
  const [view, setView] = useState<AuthView>('options');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  // Redirect if user is already logged in
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(user => {
        if (user) {
            router.push('/dashboard');
        }
    });
    return () => unsubscribe();
  }, [router]);
  
  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (view === 'login') {
        await signInWithEmailAndPassword(auth, email, password);
        // The onAuthStateChanged listener in firebase.ts will handle redirects
        toast({ title: 'تم تسجيل الدخول بنجاح!' });
      } else { // signup
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        if (userCredential.user) {
          await updateProfile(userCredential.user, { displayName: name });
        }
        toast({ title: 'تم إنشاء الحساب بنجاح!' });
        // The onAuthStateChanged listener will redirect to dashboard
      }
    } catch (error: any) {
      console.error("Firebase Auth Error:", error);
      
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
          toast({
            variant: 'destructive',
            title: 'bDARZ',
            description: 'كلمة المرور أو البريد الالكتروني خاطئ',
          });
      } else if (error.code === 'auth/email-already-in-use') {
          toast({
            variant: 'destructive',
            title: 'حدث خطأ',
            description: 'هذا البريد الإلكتروني مسجل بالفعل. حاول تسجيل الدخول بدلاً من ذلك.',
          });
      } else if (error.code === 'auth/weak-password') {
          toast({
            variant: 'destructive',
            title: 'حدث خطأ',
            description: 'كلمة المرور ضعيفة جداً. يجب أن تتكون من 6 أحرف على الأقل.',
          });
      } else {
         toast({
            variant: 'destructive',
            title: 'حدث خطأ',
            description: 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.',
          });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (providerName: 'google' | 'facebook') => {
    setLoading(true);
    const provider = providerName === 'google' ? new GoogleAuthProvider() : new FacebookAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      // The onAuthStateChanged listener in firebase.ts will handle the rest.
      toast({ title: 'تم تسجيل الدخول بنجاح!' });
    } catch (error: any) {
       console.error(`${providerName} Auth Error:`, error);
       toast({
        variant: 'destructive',
        title: 'حدث خطأ',
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  }


  const renderContent = () => {
    switch(view) {
      case 'login':
        return (
          <form onSubmit={handleAuthAction}>
            <div className="space-y-4">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input id="email" type="email" placeholder="البريد الإلكتروني" required className="pl-10" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input id="password" type="password" placeholder="كلمة المرور" required className="pl-10" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={loading}>
                {loading ? <Loader2 className="animate-spin" /> : 'تسجيل الدخول'}
              </Button>
            </div>
          </form>
        );
      case 'signup':
        return (
          <form onSubmit={handleAuthAction}>
            <div className="space-y-4">
               <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input id="name" type="text" placeholder="الاسم الكامل" required className="pl-10" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input id="signup-email" type="email" placeholder="البريد الإلكتروني" required className="pl-10" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input id="signup-password" type="password" placeholder="كلمة المرور" required className="pl-10" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={loading}>
                {loading ? <Loader2 className="animate-spin" /> : 'إنشاء حساب'}
              </Button>
            </div>
          </form>
        );
      case 'options':
      default:
        return (
          <div className="space-y-4">
            <Button variant="outline" className="w-full" onClick={() => setView('login')}>
              <Mail className="mr-2 h-4 w-4" />
              المتابعة باستخدام البريد الإلكتروني
            </Button>
            <Button variant="outline" className="w-full" onClick={() => handleSocialLogin('google')} disabled={loading}>
              {loading ? <Loader2 className="mr-2 animate-spin" /> : <GoogleIcon className="mr-2" />}
              المتابعة باستخدام Google
            </Button>
             <Button variant="outline" className="w-full" onClick={() => handleSocialLogin('facebook')} disabled={loading}>
                {loading ? <Loader2 className="mr-2 animate-spin" /> : <FacebookIcon className="mr-2" />}
                المتابعة باستخدام فيسبوك
            </Button>
             <Button variant="link" className="w-full text-accent" onClick={() => setView('signup')}>
              ليس لديك حساب؟ إنشاء حساب جديد
             </Button>
          </div>
        );
    }
  }

  const getTitle = () => {
    switch(view) {
        case 'login': return 'تسجيل الدخول';
        case 'signup': return 'إنشاء حساب جديد';
        case 'options':
        default: return 'مرحبًا بك في DAR Z WALLET';
    }
  }
   const getDescription = () => {
    switch(view) {
        case 'login': return 'أدخل بريدك الإلكتروني وكلمة المرور للوصول إلى حسابك.';
        case 'signup': return 'املأ التفاصيل أدناه لإنشاء حسابك.';
        case 'options':
        default: return 'قم بالوصول إلى محفظة العملات الرقمية الخاصة بك بشكل آمن.';
    }
  }


  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background p-4" dir="rtl">
        <Image
            src="https://firebasestudio.googleapis.com/v0/b/firebase-studio-app.appspot.com/o/project_resources%2Fp6s6h3%2Flogin_bg_luxury.png?alt=media&token=35201d4d-9d41-4770-a359-d2d141e7ed03"
            layout="fill"
            objectFit="cover"
            alt="Crypto background"
            className="z-0 opacity-50"
            data-ai-hint="abstract luxury gold"
            unoptimized
        />
        <div className="absolute inset-0 bg-black/70 z-0" />

      <Card className="w-full max-w-md shadow-xl z-10 bg-card/80 backdrop-blur-sm border-primary/20">
        <CardHeader>
          {view !== 'options' && (
             <Button variant="ghost" size="sm" className="absolute right-4 top-4" onClick={() => setView('options')}>
                <ChevronLeft className="h-4 w-4 ml-1" />
                رجوع
             </Button>
          )}
          <CardTitle className="text-center text-2xl font-bold tracking-tight text-accent">
            {getTitle()}
          </CardTitle>
          <CardDescription className="text-center">
            {getDescription()}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {renderContent()}
        </CardContent>
        <CardFooter className="flex justify-center">
             <p className="text-xs text-muted-foreground text-center">
                من خلال المتابعة، فإنك توافق على شروط الخدمة وسياسة الخصوصية الخاصة بنا.
             </p>
        </CardFooter>
      </Card>
    </div>
  );
}

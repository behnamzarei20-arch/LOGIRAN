import { Component, StrictMode, Suspense, lazy, useEffect, useState, type ErrorInfo, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { AuthPage } from '@/pages/auth/AuthPage';
import { ProfilePage } from '@/pages/profile/ProfilePage';
import { AdminConsole } from '@/pages/admin/AdminConsole';
import './index.css';
import { ADMIN_DEMO_MODE } from '@/features/admin/demoMode';
import { preloadOfflineIntercityDistanceMatrix } from '@/data/iranIntercityDistances';

const OwnerApp = lazy(() => import('@/pages/owner/OwnerApp'));
const DriverApp = lazy(() => import('./App.tsx'));

class RouteErrorBoundary extends Component<{children:ReactNode},{hasError:boolean;message:string}> {
  state = { hasError: false, message: '' };
  static getDerivedStateFromError(error:unknown) {
    return { hasError: true, message: error instanceof Error ? error.message : String(error) };
  }
  componentDidCatch(error:Error, info:ErrorInfo) {
    console.error('LOGIRAN route failed to render:', error, info.componentStack);
  }
  render() {
    if (this.state.hasError) return <main dir="rtl" className="min-h-[100dvh] flex items-center justify-center bg-slate-50 p-5"><section className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-5 text-center shadow-sm"><h1 className="text-lg font-black text-slate-900">بارگذاری این بخش با خطا روبه‌رو شد</h1><p className="mt-3 break-words text-sm leading-7 text-slate-600">{this.state.message || 'خطای نامشخص در اجرای برنامه'}</p><button type="button" onClick={()=>window.location.reload()} className="mt-5 w-full rounded-xl bg-[#032E5C] px-4 py-3 font-bold text-white">بارگذاری دوباره</button></section></main>;
    return this.props.children;
  }
}

const AdminPanel = lazy(() => import('@/pages/admin/AdminPanel').then(module => ({ default: module.AdminPanel })));

function Splash({onDone}:{onDone:()=>void}){useEffect(()=>{const t=window.setTimeout(onDone,1400);return()=>window.clearTimeout(t)},[onDone]);return <div dir="rtl" className="min-h-screen bg-white flex items-center justify-center px-6"><div className="w-full max-w-md text-center"><img src={`${import.meta.env.BASE_URL}1000049799.svg` } alt="LOGIRAN لوجیران" className="mx-auto w-full max-w-[340px] h-auto object-contain"/></div></div>}


function RoleEntry(){const{session,profile,activeRoles,loading}=useAuth();useEffect(()=>{void preloadOfflineIntercityDistanceMatrix();},[]);const[authMode,setAuthMode]=useState<'login'|'register'>('login');const[profileOpen,setProfileOpen]=useState(false);const[splash,setSplash]=useState(true);useEffect(()=>{const fn=()=>setProfileOpen(true);window.addEventListener('bbberah:open-profile',fn);return()=>window.removeEventListener('bbberah:open-profile',fn)},[]);if(new URLSearchParams(window.location.search).has('admin-preview')||window.location.pathname.includes('/admin-preview'))return ADMIN_DEMO_MODE?<Suspense fallback={<div dir="rtl" className="min-h-screen flex items-center justify-center font-bold">در حال بارگذاری پنل مدیریت...</div>}><AdminPanel/></Suspense>:<main dir="rtl" className="min-h-screen flex items-center justify-center bg-slate-50 p-6"><section className="max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center"><h1 className="text-xl font-black text-slate-900">پیش‌نمایش پنل در این نسخه فعال نیست</h1><p className="mt-3 text-sm leading-7 text-slate-600">این مسیر فقط در ساخت آزمایشی پنل مدیریت فعال می‌شود.</p></section></main>;const isAdminRoute=window.location.pathname.replace(/\/$/,'').endsWith('/admin')||new URLSearchParams(window.location.search).has('admin');if(splash)return <Splash onDone={()=>setSplash(false)}/>;if(loading)return <div className="min-h-screen bg-primary-50 flex items-center justify-center font-black text-primary-600">در حال بارگذاری لوجیران...</div>;if(!session||!profile)return <AuthPage mode={isAdminRoute?'login':authMode} onModeChange={isAdminRoute?()=>undefined:setAuthMode}/>;if(isAdminRoute){if(!activeRoles.includes('admin'))return <main dir="rtl" className="min-h-screen flex items-center justify-center bg-slate-50 p-6"><section className="max-w-md rounded-2xl bg-white p-6 text-center shadow"><h1 className="text-xl font-black">دسترسی مدیر فعال نیست</h1><p className="mt-3 text-sm leading-7 text-slate-600">این حساب عضویت فعال مدیر ندارد. برای امنیت سامانه، نقش مدیر فقط از مسیر اپراتوری مجاز صادر می‌شود.</p></section></main>;return <AdminConsole/>;}if(window.location.pathname.replace(/\/$/,'').endsWith('/owner')){if(!activeRoles.includes('shipper'))return <main dir="rtl" className="min-h-screen flex items-center justify-center bg-slate-50 p-6"><section className="max-w-md rounded-2xl bg-white p-6 text-center shadow"><h1 className="text-xl font-black">دسترسی صاحب کالا فعال نیست</h1><p className="mt-3 text-sm leading-7 text-slate-600">برای این حساب عضویت فعال صاحب کالا ثبت نشده است. نقش‌ها فقط از عضویت تأییدشده سرور خوانده می‌شوند.</p><button className="mt-5 rounded-xl bg-slate-900 px-4 py-3 text-white" onClick={()=>window.location.assign('/LOGIRAN/')}>بازگشت</button></section></main>;return <Suspense fallback={<div dir="rtl" className="min-h-screen flex items-center justify-center">در حال بارگذاری اپ صاحب کالا...</div>}><OwnerApp/></Suspense>}if(!activeRoles.includes('driver'))return <main dir="rtl" className="min-h-screen flex items-center justify-center bg-slate-50 p-6"><section className="max-w-md rounded-2xl bg-white p-6 text-center shadow"><h1 className="text-xl font-black">دسترسی راننده فعال نیست</h1><p className="mt-3 text-sm leading-7 text-slate-600">برای این حساب عضویت فعال راننده ثبت نشده است. نقش‌ها فقط از عضویت تأییدشده سرور خوانده می‌شوند.</p></section></main>;if(profileOpen)return <ProfilePage onBack={()=>setProfileOpen(false)}/>;return <Suspense fallback={<div dir="rtl" className="min-h-screen flex items-center justify-center">در حال بارگذاری اپ راننده...</div>}><DriverApp/></Suspense>}

createRoot(document.getElementById('root')!).render(<StrictMode><AuthProvider><RouteErrorBoundary><RoleEntry/></RouteErrorBoundary></AuthProvider></StrictMode>);

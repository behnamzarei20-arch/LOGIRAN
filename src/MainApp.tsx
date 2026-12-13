import { createElement, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { dispatchBack, registerBackHandler } from '@/navigation/backManager';
import { navigatePageHistory, popPageHistory, MAIN_SECTION_PAGES } from '@/navigation/pageHistory';
import {
  ArrowLeft, ArrowRight, Bell, Car, CarFront, CheckCircle2, ChevronLeft, ChevronDown, Clock3, Weight as WeightIcon, Percent, Eye, Store, CreditCard, HeartPulse,
  FileText, Headset, Home, LogOut, MapPin, Navigation, Package,
  Phone, PhoneCall, ReceiptText, Search, ShieldCheck,
  Truck, Container, BusFront, User, X, Plus, Star, Award, Route, CircleDollarSign, Coins, Target, Globe2, AlertTriangle, XCircle, Sun, Moon, Monitor, Info, Instagram, MessageCircle, Share2
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { RulesContent } from '@/components/RulesContent';
import { Card, CardBody } from '@/components/ui/Card';
import { useAuth } from '@/contexts/AuthContext';
import { iranLocations } from '@/data/iranLocations';
import { iranDistanceLocations } from '@/data/iranDistanceLocations';
import { readDemoVerificationStatus, writeDemoVerificationStatus, type IdentityVerificationStatus } from '@/features/verification/verificationStatus';

// Web/PWA and iOS WebView use browser history; Android uses the native Back event.
const shouldUseBrowserHistory = () => !Capacitor.isNativePlatform() || Capacitor.getPlatform() === 'ios';

type Page =
  | 'home' | 'search' | 'nearby' | 'calls' | 'profile' | 'features' | 'account' | 'vehicle' | 'vehicle-dashboard' | 'vehicle-select'
  | 'wallet' | 'transactions' | 'support' | 'rules' | 'notifications' | 'display'
  | 'cargo-detail' | 'publisher-loads' | 'destination-loads' | 'vehicle-loader' | 'trailer-select' | 'jooft-usage' | 'jooft-feature' | 'tak-usage' | 'tak-feature' | 'komionet-usage' | 'komionet-feature' | 'van-usage' | 'van-feature' | 'flatbed-size' | 'report' | 'offers' | 'verification' | 'verification-intro' | 'shipment' | 'origin-select' | 'destination-select' | 'nearby-destination-select' | 'nearby-results' | 'destination-all' | 'frequent-route' | 'contact-report' | 'offer-detail';

type LoadStatus = 'open' | 'reserved' | 'delivered';
type Load = {
  id: string; title: string; from: string; to: string; type: string; vehicle: string;
  weight: number; price: number; pickup: string; delivery: string; status: LoadStatus;
  distance: number; routeDistance: number; fromLocationId?: string; toLocationId?: string; description: string; phone: string;
  publishedAt?: number | string; isUrgent?: boolean; isNew?: boolean;
  publisherType?: string; publisherRating?: number; rubari?: boolean; barbari?: boolean; freeCall?: boolean; priceIndex?: number;
  priceMode?: 'سرویسی' | 'تنی'; acceptOffers?: boolean;
};

type GeoPoint = { lat:number; lon:number };
type VehicleForm = { type:string; usage:string; feature:string; plate:string; model:string; year:string };

const demoPublishedAt = Date.now();
const seedLoads: Load[] = [
  { id:'l1', title:'بار خشک تهران به مشهد', from:'تهران', to:'مشهد', type:'بار خشک', vehicle:'تریلی', weight:18000, price:24500000, pickup:'امروز، ۱۴:۳۰', delivery:'فردا، ۱۰:۰۰', status:'open', distance:18, routeDistance:900, description:'بار خشک بسته‌بندی‌شده؛ بارگیری در محل اعلام‌شده و تحویل طبق زمان‌بندی.', phone:'09120000001', publishedAt:demoPublishedAt - 8 * 60_000, isUrgent:true, publisherType:'باربری', publisherRating:4.8, rubari:true },
  { id:'l2', title:'مواد غذایی کرج به اصفهان', from:'کرج', to:'اصفهان', type:'مواد غذایی', vehicle:'کامیون', weight:9000, price:12800000, pickup:'فردا، ۰۸:۰۰', delivery:'فردا، ۲۰:۰۰', status:'open', distance:42, routeDistance:445, description:'مواد غذایی بسته‌بندی‌شده؛ نیازمند حمل مناسب و تحویل در بازه تعیین‌شده.', phone:'09120000002', publishedAt:demoPublishedAt - 22 * 60_000, publisherType:'کاربر جدید', freeCall:true },
  { id:'l3', title:'کالای تجاری تبریز به تهران', from:'تبریز', to:'تهران', type:'کالای تجاری', vehicle:'خاور', weight:4500, price:8600000, pickup:'فردا، ۱۱:۳۰', delivery:'پس‌فردا، ۰۹:۰۰', status:'open', distance:76, routeDistance:630, description:'کالای تجاری بسته‌بندی‌شده؛ جزئیات محموله هنگام هماهنگی حمل اعلام می‌شود.', phone:'09120000003', publishedAt:demoPublishedAt - 95 * 60_000, isUrgent:true, publisherType:'باربری', publisherRating:4.5 },
  { id:'l4', title:'مصالح ساختمانی قم به تهران', from:'قم', to:'تهران', type:'ساختمانی', vehicle:'تریلی', weight:22000, price:16400000, pickup:'شنبه، ۰۷:۰۰', delivery:'شنبه، ۱۳:۰۰', status:'reserved', distance:96, routeDistance:148, description:'مصالح ساختمانی بسته‌بندی‌شده؛ هماهنگی بارگیری و تحویل طبق برنامه حمل.', phone:'09120000004', publishedAt:demoPublishedAt - 3 * 60 * 60_000, publisherType:'کاربر' },
  { id:'l5', title:'بار کشاورزی رشت به قزوین', from:'رشت', to:'قزوین', type:'کشاورزی', vehicle:'کامیون', weight:7500, price:9700000, pickup:'شنبه، ۰۹:۰۰', delivery:'شنبه، ۱۶:۰۰', status:'open', distance:118, routeDistance:175, description:'بار کشاورزی بسته‌بندی‌شده؛ شرایط حمل و زمان تحویل هنگام هماهنگی اعلام می‌شود.', phone:'09120000005', publishedAt:demoPublishedAt - 18 * 60_000, isUrgent:true, rubari:true, freeCall:true },
  { id:'l6', title:'تره بار شهر صنعتی البرز به قائمشهر', from:'شهر صنعتی البرز', to:'قائمشهر', type:'تره بار', vehicle:'کامیون', weight:2000, price:10000000, pickup:'امروز، ۱۰:۰۰', delivery:'امروز، ۱۸:۰۰', status:'open', distance:240, routeDistance:320, description:'نمونه بار برای نمایش ساختار کارت؛ مبدأ شهر صنعتی البرز از استان قزوین و مقصد قائمشهر از استان مازندران.', phone:'09120000006', publishedAt:demoPublishedAt - 2 * 60 * 60_000, publisherType:'باربری', publisherRating:4.7 },
];
const searchOnlyLoads: Load[] = [
  { id:'s1', title:'بار خشک تهران به شیراز', from:'تهران', to:'شیراز', type:'بار خشک', vehicle:'تریلی', weight:17000, price:19800000, pickup:'امروز، ۱۵:۰۰', delivery:'فردا، ۱۱:۰۰', status:'open', distance:35, routeDistance:930, description:'بار خشک بسته‌بندی‌شده؛ بارگیری و تحویل طبق زمان‌بندی.', phone:'09121110001' },
  { id:'s2', title:'مواد غذایی مشهد به تهران', from:'مشهد', to:'تهران', type:'مواد غذایی', vehicle:'کامیون', weight:10000, price:14200000, pickup:'فردا، ۰۷:۳۰', delivery:'فردا، ۲۱:۰۰', status:'open', distance:48, routeDistance:900, description:'مواد غذایی بسته‌بندی‌شده؛ نیازمند حمل مناسب.', phone:'09121110002' },
  { id:'s3', title:'بار تجاری اصفهان به تبریز', from:'اصفهان', to:'تبریز', type:'کالای تجاری', vehicle:'خاور', weight:5200, price:9200000, pickup:'فردا، ۱۰:۰۰', delivery:'پس‌فردا، ۰۸:۳۰', status:'open', distance:62, routeDistance:1040, description:'کالای تجاری بسته‌بندی‌شده.', phone:'09121110003' },
  { id:'s4', title:'مصالح ساختمانی کرج به قم', from:'کرج', to:'قم', type:'ساختمانی', vehicle:'تریلی', weight:21000, price:15100000, pickup:'شنبه، ۰۶:۳۰', delivery:'شنبه، ۱۳:۳۰', status:'open', distance:74, routeDistance:165, description:'مصالح ساختمانی بسته‌بندی‌شده.', phone:'09121110004' },
  { id:'s5', title:'بار کشاورزی رشت به تهران', from:'رشت', to:'تهران', type:'کشاورزی', vehicle:'کامیون', weight:7800, price:10800000, pickup:'شنبه، ۰۹:۳۰', delivery:'شنبه، ۱۷:۰۰', status:'open', distance:88, routeDistance:330, description:'بار کشاورزی بسته‌بندی‌شده.', phone:'09121110005' },
  { id:'s6', title:'تره بار اهواز به اصفهان', from:'اهواز', to:'اصفهان', type:'تره بار', vehicle:'کامیون', weight:12000, price:17600000, pickup:'یکشنبه، ۰۸:۰۰', delivery:'یکشنبه، ۲۰:۰۰', status:'open', distance:102, routeDistance:540, description:'تره بار با نیاز به حمل مناسب.', phone:'09121110006' },
  { id:'s7', title:'بار صنعتی قزوین به مشهد', from:'قزوین', to:'مشهد', type:'بار صنعتی', vehicle:'تریلی', weight:19500, price:22400000, pickup:'یکشنبه، ۰۷:۰۰', delivery:'دوشنبه، ۱۰:۰۰', status:'open', distance:116, routeDistance:1070, description:'بار صنعتی بسته‌بندی‌شده.', phone:'09121110007' },
  { id:'s8', title:'لوازم خانگی تهران به رشت', from:'تهران', to:'رشت', type:'لوازم خانگی', vehicle:'کامیون', weight:6800, price:11900000, pickup:'دوشنبه، ۰۹:۰۰', delivery:'دوشنبه، ۱۷:۳۰', status:'open', distance:128, routeDistance:330, description:'لوازم خانگی بسته‌بندی‌شده.', phone:'09121110008' },
  { id:'s9', title:'بار بسته‌بندی شیراز به بندرعباس', from:'شیراز', to:'بندرعباس', type:'بار بسته‌بندی', vehicle:'تریلی', weight:16000, price:18700000, pickup:'دوشنبه، ۱۳:۰۰', delivery:'سه‌شنبه، ۰۹:۰۰', status:'open', distance:140, routeDistance:585, description:'بار بسته‌بندی‌شده برای حمل جاده‌ای.', phone:'09121110009' },
  { id:'s10', title:'محصولات کشاورزی ساری به تهران', from:'ساری', to:'تهران', type:'کشاورزی', vehicle:'کامیون', weight:7300, price:10100000, pickup:'سه‌شنبه، ۰۸:۳۰', delivery:'سه‌شنبه، ۱۵:۳۰', status:'open', distance:155, routeDistance:270, description:'محصولات کشاورزی بسته‌بندی‌شده.', phone:'09121110010' },
];

const notificationItems = [
  { id:'new-load-tehran-mashhad', message:'بار جدید در مسیر تهران به مشهد ثبت شد.', date:'امروز' },
  { id:'offer-pending-review', message:'پیشنهاد آزمایشی شما در انتظار بررسی است.', date:'دیروز' },
  { id:'account-saved', message:'اطلاعات حساب شما با موفقیت ذخیره شد.', date:'دیروز' },
];


const money = (v:number) => new Intl.NumberFormat('fa-IR').format(v);
const fa = (v:string|number) => String(v).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
const loadPublishedTimestamp = (load:Load) => {
  if (typeof load.publishedAt === 'number') return load.publishedAt;
  if (typeof load.publishedAt === 'string') {
    const timestamp = Date.parse(load.publishedAt);
    return Number.isFinite(timestamp) ? timestamp : 0;
  }
  return 0;
};
const sortLoadsNewestFirst = (items:Load[]) =>
  [...items].sort((a,b) => loadPublishedTimestamp(b) - loadPublishedTimestamp(a));
const cityProvinceName = (city:string) => {
  for (const province of iranLocations) for (const county of province.counties) if (county.cities.includes(city)) return province.name;
  return '';
};

function VehicleIcon({ type }: { type: string }) {
  const images: Record<string, string> = {
    'تریلی': 'trailer.svg',
    'جفت': 'joft.svg',
    'تک': 'tak.svg',
    'کامیونت': 'khavar.svg',
    'نیسان و وانت': 'vanet.svg',
  };
  const image = images[type] ?? 'vanet.svg';
  return <img src={`${import.meta.env.BASE_URL}images/vehicles/${image}?v=20261122`} alt="" aria-hidden="true" className="h-8 w-11 object-contain" />;
}

function Status({ status }: { status: LoadStatus }) {
  const map = {
    open: ['آماده بارگیری', 'bg-emerald-50 text-emerald-700'],
    reserved: ['رزرو شده', 'bg-amber-50 text-amber-700'],
    delivered: ['تحویل شده', 'bg-slate-100 text-slate-600'],
  } as const;
  const [label, cls] = map[status];
  return <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${cls}`}>{label}</span>;
}

function Toast({ message, onClose }: { message:string; onClose:()=>void }) {
  if (!message) return null;
  return <div className="fixed inset-x-4 bottom-5 z-50 mx-auto max-w-lg rounded-lg bg-gray-900 px-4 py-3 text-sm font-bold text-white shadow-2xl flex items-center gap-3">
    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
    <span className="flex-1">{message}</span>
    <button onClick={onClose} aria-label="بستن"><X className="w-4 h-4" /></button>
  </div>;
}

function LoadCard({ load, showNewUserBadge = false, onOpen, onOffer }: { load:Load; showNewUserBadge?:boolean; onOpen:()=>void; onOffer:()=>void }) {
  const [, refreshAge] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => refreshAge(value => value + 1), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const publishedAt = load.publishedAt ? new Date(load.publishedAt).getTime() : Number.NaN;
  const ageMs = Date.now() - publishedAt;
  const ageMinutes = Math.max(0, Math.floor(ageMs / 60_000));
  const relativePublishedTime = !Number.isFinite(publishedAt) ? '' :
    ageMinutes < 15 ? 'دقایقی قبل' :
    ageMinutes < 30 ? 'یک ربع پیش' :
    ageMinutes < 60 ? 'نیم ساعت پیش' :
    ageMinutes < 120 ? 'یک ساعت پیش' :
    ageMinutes < 1440 ? `${fa(Math.floor(ageMinutes / 60))} ساعت پیش` :
    `${fa(Math.floor(ageMinutes / 1440))} روز پیش`;
  const showNew = Number.isFinite(publishedAt) && ageMs >= 0 && ageMs < 60 * 60 * 1000;
  const showUrgent = load.isUrgent === true;
  const publisherLabel = load.publisherType === 'کاربر جدید' && !showNewUserBadge ? 'کاربر' : (load.publisherType || 'کاربر');
  const hasIdentity = Boolean((load.publisherType === 'کاربر جدید' ? showNewUserBadge : load.publisherType) || load.publisherRating != null);
  const isTogglePublisher = load.publisherType === 'باربری' || (load.publisherType === 'کاربر جدید' && showNewUserBadge);
  const hasRubari = Boolean(load.rubari);
  return <div className="w-full overflow-hidden rounded-md border border-gray-400 bg-white shadow-sm">
      <div className="flex min-h-11 items-center justify-between gap-2 border-b border-gray-300 bg-primary-50 px-3 py-2.5 text-base font-bold">
        <div className="flex min-w-0 items-center gap-1.5 text-base font-bold text-gray-700" dir="rtl">
          {relativePublishedTime && <span>{relativePublishedTime}</span>}
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
          {showUrgent && <span className="rounded-md bg-[#C90019] px-2.5 py-1.5 text-sm font-black text-white">فوری</span>}
          {showNew && <span className="rounded-md bg-[#07834F] px-2.5 py-1.5 text-sm font-black text-white">جدید</span>}
        </div>
      </div>

      <div className="flex min-h-12 flex-nowrap items-center justify-between gap-1 px-3 py-2" dir="rtl">
        <div className="flex min-w-0 shrink-0 items-center justify-start">
          {hasIdentity && <span className={`inline-flex max-w-full items-center gap-2 whitespace-nowrap rounded-full border py-1 pl-3 pr-1 text-sm font-bold ${isTogglePublisher ? (load.publisherType === 'باربری' ? 'border-[#9CC5F0] bg-[#EAF3FF] text-[#064A91]' : 'border-[#F2B4BC] bg-[#FFF0F1] text-[#B42332]') : 'rounded-xl border-[#B8E5DE] bg-[#EAF8F5] px-3 py-1.5 text-[#087E70]'}`}>
            {isTogglePublisher ? <span className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white ${load.publisherType === 'باربری' ? 'bg-[#064A91]' : 'bg-[#C6283D]'}`}>{load.publisherType === 'باربری' ? <Store className="h-4 w-4" aria-hidden="true"/> : <User className="h-4 w-4" aria-hidden="true"/>}</span> : (load.publisherType === 'باربری' ? <Store className="h-4 w-4 shrink-0" aria-hidden="true"/> : <User className="h-4 w-4 shrink-0" aria-hidden="true"/> )}
            <span className="truncate">{publisherLabel}</span>
            {load.publisherRating != null && <span className="inline-flex shrink-0 items-center gap-1 border-r border-current/25 pr-2"><Star className="h-3.5 w-3.5 fill-current" aria-hidden="true"/>{fa(load.publisherRating.toFixed(1))}</span>}
          </span>}
        </div>
        <div className="flex min-w-0 flex-nowrap items-center justify-end gap-1">
          {load.freeCall && <span className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#A7DDBB] bg-[#EAF8EF] py-1 pl-3 pr-1 text-sm font-bold text-[#16733B]">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#16733B] text-white"><PhoneCall className="h-4 w-4" aria-hidden="true"/></span>
            تماس رایگان
          </span>}
          {hasRubari && <span className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#F4C28B] bg-[#FFF4E8] py-1 pl-3 pr-1 text-sm font-bold text-[#A95708]">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#C66A12] text-white"><Package className="h-4 w-4" aria-hidden="true"/></span>
            روباری
          </span>}
        </div>
      </div>

      <div className="py-2 text-center">
        <b className="block text-2xl font-black leading-8 text-gray-950">{money(load.price)} تومان{load.priceMode === 'تنی' ? ' / تن' : ''}</b>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_9rem_minmax(0,1fr)] items-start gap-2 border-b border-gray-300 px-2.5 py-2" dir="rtl">
        <div className="min-w-0 text-center">
          <div className="mb-1 flex h-5 items-center justify-center" aria-label="مبدأ">
            <span className="relative block h-4 w-4 rounded-full border-2 border-current bg-current text-primary-600" aria-hidden="true"><span className="absolute left-1/2 top-1/2 h-[22px] w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-current"/><span className="absolute left-1/2 top-1/2 h-[3px] w-[22px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-current"/><span className="absolute inset-[3px] z-10 rounded-full bg-white"/></span>
          </div>
          <b className="block truncate text-xl font-extrabold leading-7">{load.from}</b>
          <span className="block truncate text-sm font-bold text-gray-600">استان {cityProvinceName(load.from)}</span>
        </div>
        <div className="flex min-w-0 flex-col items-center gap-1">
          <svg className="h-5 w-full text-primary-700" viewBox="0 0 144 20" fill="none" aria-hidden="true">
            <path d="M142 10H8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="2 3"/>
            <path d="M8 10L14 5M8 10L14 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          {Number.isFinite(load.routeDistance) && load.routeDistance >= 0 && <span className="whitespace-nowrap text-sm font-bold text-gray-600">{fa(load.routeDistance)} کیلومتر</span>}
        </div>
        <div className="min-w-0 text-center">
          <div className="mb-1 flex h-5 items-center justify-center" aria-label="مقصد">
            <MapPin className="h-5 w-5 text-primary-600" aria-hidden="true"/>
          </div>
          <b className="block truncate text-xl font-extrabold leading-7">{load.to}</b>
          <span className="block truncate text-sm font-bold text-gray-600">استان {cityProvinceName(load.to)}</span>
        </div>
      </div>

      <div className="flex items-center justify-between px-3 py-3 text-right text-base" dir="rtl">
        <div className="flex min-w-0 items-center gap-2">
          <Package className="h-6 w-6 shrink-0 text-primary-600" aria-hidden="true"/>
          <b className="text-base font-black text-gray-950">{load.type}</b>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <WeightIcon className="h-6 w-6 text-primary-600" aria-hidden="true"/>
          <b className="text-base font-black text-gray-950">{load.weight === 0 ? 'تناژ آزاد' : fa((load.weight / 1000).toLocaleString('en-US', { maximumFractionDigits: 1 })) + ' تن'}</b>
        </div>
      </div>

      <div className="px-3 pb-3 pt-2">
        <button type="button" onClick={onOpen} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#F5A623] px-4 py-3 text-lg font-black text-slate-950 shadow-md shadow-amber-200/60 transition-colors hover:bg-amber-500 active:bg-amber-600">
          <PhoneCall className="h-5 w-5" aria-hidden="true"/>
          تماس | جزئیات
        </button>
      </div>
    </div>;
}
function Empty({ title, text, action }: {title:string;text:string;action?:()=>void}) {
  return <div className="py-14 text-center"><Package className="w-10 h-10 mx-auto text-gray-300"/><h3 className="font-black mt-3">{title}</h3><p className="text-sm text-gray-400 mt-2">{text}</p>{action && <Button size="sm" variant="outline" className="mt-5" onClick={action}>تلاش دوباره</Button>}</div>;
}



function AccountMenuIcon({ kind, children }: { kind: 'identity' | 'vehicle' | 'transactions' | 'rules' | 'logout'; children: any }) {
  const styles = {
    identity: { color: '#07834F', border: '#9DDDB8', surface: '#E7F8ED' },
    vehicle: { color: '#D97706', border: '#F4C98A', surface: '#FFF4DF' },
    transactions: { color: '#1769AA', border: '#A8D2F0', surface: '#EAF5FF' },
    rules: { color: '#6D4BC3', border: '#CBBBF2', surface: '#F2EDFF' },
    logout: { color: '#D92D3A', border: '#F3A6AC', surface: '#FFF0F1' },
  }[kind];
  return <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border shadow-sm" style={{ color: styles.color, borderColor: styles.border, backgroundColor: styles.surface }}>
    {createElement(children.type, { ...children.props, className: 'h-5 w-5', 'aria-hidden': true })}
  </span>;
}

function WalletMovementIcon({ type }: { type: 'increase' | 'decrease' | 'gift' }) {
  const gift = type === 'gift';
  const red = type === 'decrease';
  const color = red ? '#D92D3A' : '#07834F';
  const border = red ? '#F3A6AC' : '#9DDDB8';
  const surface = red ? '#FFF0F1' : '#E7F8ED';
  return <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border shadow-sm" style={{ backgroundColor: surface, borderColor: border }}>
    {gift ? <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path d="M4.5 10h15v10.2h-15z" fill={color} stroke={border} strokeWidth="1.35" strokeLinejoin="round"/>
      <path d="M3.5 7h17v4h-17z" fill={color} stroke={border} strokeWidth="1.35" strokeLinejoin="round"/>
      <path d="M12 7v13" stroke={surface} strokeWidth="1.7"/>
      <path d="M12 7C7.4 7 5.4 5.8 6.2 3.9 7.1 1.8 10.2 4 12 7Z" fill={color} stroke={border} strokeWidth="1.15" strokeLinejoin="round"/>
      <path d="M12 7c4.6 0 6.6-1.2 5.8-3.1C16.9 1.8 13.8 4 12 7Z" fill={color} stroke={border} strokeWidth="1.15" strokeLinejoin="round"/>
    </svg> : <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path d="M4.1 7.1V5.8c0-1 .8-1.8 1.8-1.8h11.2c1 0 1.8.8 1.8 1.8v1.4" fill={color} stroke={border} strokeWidth="1.35" strokeLinejoin="round"/>
      <path d="M4.2 7h15.1c1.2 0 2.2 1 2.2 2.2v8.1c0 1.2-1 2.2-2.2 2.2H4.7c-1.2 0-2.2-1-2.2-2.2V9.2C2.5 8 3.4 7 4.2 7Z" fill={color} stroke={border} strokeWidth="1.35" strokeLinejoin="round"/>
      <path d="M15.2 10.1h6.1v5.2h-6.1a2.6 2.6 0 0 1-2.6-2.6v0a2.6 2.6 0 0 1 2.6-2.6Z" fill={color} stroke={border} strokeWidth="1.35" strokeLinejoin="round"/>
      <circle cx="16.1" cy="12.7" r="1" fill={surface}/>
    </svg>}
  </span>;
}

function FacelessAvatar({ className = 'h-16 w-16' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 100 100" role="img" aria-label="آواتار پیش‌فرض بدون چهره">
    <circle cx="50" cy="50" r="49" fill="#DCEAFE"/>
    <path d="M12 100c2-23 15-36 38-36s36 13 38 36" fill="#344B63"/>
    <path d="M42 59h16v15H42z" fill="#D8A27A"/>
    <path d="M30 39c0-18 8-28 20-28s20 10 20 28v9c0 14-9 24-20 24S30 62 30 48z" fill="#E8BE98"/>
    <path d="M27 42c-2-20 8-34 24-34 15 0 25 13 23 33-5-1-9-5-12-11-9 7-20 10-35 12Z" fill="#26384B"/>
    <path d="M28 39c-1 9 0 16 3 22l5 3-2-19Z" fill="#26384B"/>
    <path d="M67 39c1 8 0 15-3 21l-4 4 2-18Z" fill="#26384B"/>
  </svg>;
}

export function MainApp() {
  const { profile, session, signOut } = useAuth();
  // A full browser refresh always starts at the home page, regardless of the current section or URL hash.
  const [page, setPage] = useState<Page>('home');
  // Keep the selected main tab independently from the leaf page. Nested pages
  // (for example cargo-detail opened from Calls) must not activate Home.
  const [activeMainSection, setActiveMainSection] = useState<Page>('home');
  const pageRef = useRef<Page>('home');
  pageRef.current = page;
  const pageHistoryRef = useRef<Page[]>(['home']);
  const [isRefreshingLoads, setIsRefreshingLoads] = useState(false);
  const [pullToRefreshDistance, setPullToRefreshDistance] = useState(0);
  const refreshLoadCards = () => {
    try {
      const parsed = JSON.parse(window.localStorage.getItem('logiran-owner-loads-v1') || '[]');
      if (!Array.isArray(parsed)) return false;
      const ownerLoads = parsed.filter((load: any) => load && typeof load.id === 'string' && load.id.startsWith('owner-'));
      setLoads(current => [...current.filter(load => !load.id.startsWith('owner-')), ...ownerLoads]);
      return true;
    } catch {
      return false;
    }
  };
  const handleRefreshLoadCards = async () => {
    if (isRefreshingLoads) return;
    setIsRefreshingLoads(true);
    setPullToRefreshDistance(56);
    try {
      // Allow the refresh indicator to paint before synchronously re-reading local cards.
      await new Promise<void>(resolve => window.requestAnimationFrame(() => resolve()));
      refreshLoadCards();
    } finally {
      // The indicator follows completion of the refresh operation, never a fixed timeout.
      setIsRefreshingLoads(false);
      setPullToRefreshDistance(0);
    }
  };
  useEffect(() => {
    let startY = 0;
    let canRefresh = false;
    let pullDistance = 0;
    const isLoadResultsPage = () => {
      const currentPage = pageRef.current;
      return (currentPage === 'search' && searchSubmittedRef.current) ||
        currentPage === 'nearby' ||
        currentPage === 'nearby-results' ||
        currentPage === 'frequent-route';
    };
    const refreshOwnerLoads = () => refreshLoadCards();
    const onTouchStart = (event: TouchEvent) => {
      setPullToRefreshDistance(0);
      pullDistance = 0;
      if (!isLoadResultsPage() || event.touches.length !== 1 || isRefreshingLoads) { canRefresh = false; return; }
      const target = event.target instanceof Element ? event.target : null;
      // Preserve native interaction inside editable controls, but allow a drag that
      // starts on a load card's action area to become a pull gesture.
      if (target?.closest('input,textarea,select,[contenteditable="true"],[data-no-pull-refresh]')) { canRefresh = false; return; }
      startY = event.touches[0].clientY;
      let node: HTMLElement | null = target as HTMLElement | null;
      canRefresh = true;
      // Every scrollable ancestor must be at its top; otherwise its own scroll wins.
      while (node && node !== document.body && node !== document.documentElement) {
        const style = window.getComputedStyle(node);
        const scrollable = /(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 1;
        if (scrollable && node.scrollTop > 0) { canRefresh = false; break; }
        node = node.parentElement;
      }
      // Main result pages use document scrolling rather than a dedicated list scroller.
      if (window.scrollY > 1 || (document.scrollingElement?.scrollTop || 0) > 1) canRefresh = false;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (!canRefresh || !isLoadResultsPage() || event.touches.length !== 1) return;
      const distance = event.touches[0].clientY - startY;
      if (distance <= 0) {
        pullDistance = 0;
        setPullToRefreshDistance(0);
        return;
      }
      // Claim downward motion immediately at scroll-top, before the browser commits
      // to native vertical scrolling. The visual indicator still appears from 5px.
      if (event.cancelable) event.preventDefault();
      if (distance < 5) {
        pullDistance = 0;
        setPullToRefreshDistance(0);
        return;
      }
      pullDistance = Math.min(distance, 85);
      setPullToRefreshDistance(pullDistance);
    };
    const onTouchEnd = () => {
      if (!canRefresh || !isLoadResultsPage()) { canRefresh = false; setPullToRefreshDistance(0); return; }
      canRefresh = false;
      const shouldRefresh = pullDistance >= 85;
      pullDistance = 0;
      if (!shouldRefresh) {
        setPullToRefreshDistance(0);
        return;
      }
      handleRefreshLoadCards();
    };
    const onTouchCancel = () => { canRefresh = false; pullDistance = 0; setPullToRefreshDistance(0); };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isLoadResultsPage()) refreshOwnerLoads();
    };
    const onWindowFocus = () => {
      if (isLoadResultsPage()) refreshOwnerLoads();
    };
    document.addEventListener('touchstart', onTouchStart, {passive:true, capture:true});
    document.addEventListener('touchmove', onTouchMove, {passive:false, capture:true});
    document.addEventListener('touchend', onTouchEnd, {passive:true, capture:true});
    document.addEventListener('touchcancel', onTouchCancel, {passive:true, capture:true});
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('focus', onWindowFocus);
    window.addEventListener('pageshow', onWindowFocus);
    return () => {
      document.removeEventListener('touchstart', onTouchStart, true);
      document.removeEventListener('touchmove', onTouchMove, true);
      document.removeEventListener('touchend', onTouchEnd, true);
      document.removeEventListener('touchcancel', onTouchCancel, true);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', onWindowFocus);
      window.removeEventListener('pageshow', onWindowFocus);
    };
  }, [isRefreshingLoads]);
  const demoPublicationAges = [3, 15, 30, 60, 120, 180, 240, 15, 30, 60, 120, 180, 240, 5, 45, 90];
  const demoPriceIndexes = [72, 64, 83, 51, 76, 69, 58, 81, 62, 74, 68, 55, 77, 60, 88, 71];
  const [loads, setLoads] = useState<Load[]>(() => {
    const demo = [...seedLoads, ...searchOnlyLoads].map((load, index) => ({
      ...load,
      publishedAt: load.publishedAt ?? Date.now() - demoPublicationAges[index % demoPublicationAges.length] * 60_000,
      priceIndex: load.priceIndex ?? demoPriceIndexes[index % demoPriceIndexes.length],
      acceptOffers: load.acceptOffers ?? true,
    }));
    try {
      const ownerLoads = JSON.parse(window.localStorage.getItem('logiran-owner-loads-v1') || '[]');
      if (!Array.isArray(ownerLoads)) return demo;
      return [...demo, ...ownerLoads.filter((load: any) => load && typeof load.id === 'string' && load.id.startsWith('owner-'))];
    } catch { return demo; }
  });
  useEffect(() => {
    const syncOwnerLoads = (event: StorageEvent) => {
      if (event.key !== 'logiran-owner-loads-v1') return;
      let ownerLoads: Load[] = [];
      try {
        const parsed = JSON.parse(event.newValue || '[]');
        if (Array.isArray(parsed)) ownerLoads = parsed.filter((load: any) => load && typeof load.id === 'string' && load.id.startsWith('owner-'));
      } catch { /* Ignore malformed cross-app data. */ }
      setLoads(current => [...current.filter(load => !load.id.startsWith('owner-')), ...ownerLoads]);
    };
    window.addEventListener('storage', syncOwnerLoads);
    return () => window.removeEventListener('storage', syncOwnerLoads);
  }, []);

  const isFirstNewUserAnnouncement = (load:Load) => {
    if (load.publisherType !== 'کاربر جدید') return false;
    const publisherPhone = String(load.phone || '').replace(/[^0-9]/g, '');
    const publisherLoads = loads.filter(item => {
      const itemPhone = String(item.phone || '').replace(/[^0-9]/g, '');
      return publisherPhone ? itemPhone === publisherPhone : item.id === load.id;
    });
    const firstLoad = publisherLoads.reduce<Load | null>((first, item) =>
      !first || loadPublishedTimestamp(item) < loadPublishedTimestamp(first) ? item : first, null);
    return firstLoad?.id === load.id;
  };
  const [selected, setSelected] = useState<Load|null>(null);
  const [origin, setOrigin] = useState('');
  const [originText, setOriginText] = useState('');
  const [originProvince, setOriginProvince] = useState('');
  const [originCounty, setOriginCounty] = useState('');
  const [destination, setDestination] = useState('');
  const [destinationText, setDestinationText] = useState('');
  const [destinationProvince, setDestinationProvince] = useState('');
  const [destinationCounty, setDestinationCounty] = useState('');
  const [frequentRoute, setFrequentRoute] = useState<{from:string;to:string}|null>(null);
  const [searchSubmitted, setSearchSubmitted] = useState(false);
  const searchSubmittedRef = useRef(false);
  searchSubmittedRef.current = searchSubmitted;
  const [activeSearchField, setActiveSearchField] = useState<'origin'|'destination'>('origin');
  const [locationReturnPage, setLocationReturnPage] = useState<'home'|'search'>('search');
  const [nearbyDestination, setNearbyDestination] = useState('');
  const [nearbyDestinationText, setNearbyDestinationText] = useState('');
  const [nearbyDestinationProvince, setNearbyDestinationProvince] = useState('');
  const [nearbyDestinationCounty, setNearbyDestinationCounty] = useState('');
  const [nearbyUserLocation, setNearbyUserLocation] = useState<GeoPoint | null>(null);
  const [nearbyLocationStatus, setNearbyLocationStatus] = useState<'idle'|'locating'|'ready'|'denied'>('idle');
  const [toast, setToast] = useState('');
  const [showPageHelp, setShowPageHelp] = useState(false);
  const [readNotificationIds, setReadNotificationIds] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem('bbberah-read-notification-ids-v1') || '[]');
      return Array.isArray(saved) ? saved.filter((id:any) => typeof id === 'string') : [];
    } catch { return []; }
  });
  const unreadNotifications = notificationItems.filter(item => !readNotificationIds.includes(item.id)).length;
  const [displayMode, setDisplayMode] = useState<'day'|'night'|'auto'>(() => {
    const saved = window.localStorage.getItem('bbberah-display-mode');
    return saved === 'day' || saved === 'night' || saved === 'auto' ? saved : 'auto';
  });
  const [draftDisplayMode, setDraftDisplayMode] = useState<'day'|'night'|'auto'>(() => {
    const saved = window.localStorage.getItem('bbberah-display-mode');
    return saved === 'day' || saved === 'night' || saved === 'auto' ? saved : 'auto';
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [systemDark, setSystemDark] = useState<boolean>(() => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false);
  const [smsNotificationsEnabled, setSmsNotificationsEnabled] = useState<boolean>(() => window.localStorage.getItem('bbberah-sms-notifications-enabled') !== 'false');
  const themePressTimer = useRef<number | null>(null);
  const themeLongPressTriggered = useRef(false);
  const [offerPrice, setOfferPrice] = useState('');
  const [shipmentStage, setShipmentStage] = useState<'accepted'|'loading'|'in_transit'|'delivered'>('accepted');
  const [rating, setRating] = useState(0);
  const [ownerDriverRating, setOwnerDriverRating] = useState<number>(() => { const version = window.localStorage.getItem('bbberah_owner_driver_rating_seed_v2'); if (version !== '1') { window.localStorage.setItem('bbberah_owner_driver_rating_v1', '4.35'); window.localStorage.setItem('bbberah_owner_driver_rating_seed_v2', '1'); return 4.35; } const saved = window.localStorage.getItem('bbberah_owner_driver_rating_v1'); return saved === null ? 4.35 : Number(saved); });
  const [contactReport, setContactReport] = useState<null | 'agreed' | 'declined' | 'uncertain'>(null);
  const [pendingContactLoadId, setPendingContactLoadId] = useState<string | null>(() => window.localStorage.getItem('bbberah_pending_contact_load_v1'));
  const [declinedContactCounts, setDeclinedContactCounts] = useState<Record<string, number>>(() => { try { const v=JSON.parse(window.localStorage.getItem('bbberah_declined_contact_counts_v1') || '{}'); return v && typeof v==='object' ? v : {}; } catch { return {}; } });
  const contactCallStartedAt = useRef<number | null>(null);
  const [pendingContactReturn, setPendingContactReturn] = useState(false);
  const [agreedFollowupLoadId, setAgreedFollowupLoadId] = useState<string | null>(() => window.localStorage.getItem('bbberah_agreed_followup_load_v1'));
  const [driverScore, setDriverScore] = useState<number>(() => {
  const seededVersion = window.localStorage.getItem('bbberah_driver_score_seed_version_v1');
  if (seededVersion !== '2') {
    window.localStorage.setItem('bbberah_driver_score_v1', '200');
    window.localStorage.setItem('bbberah_driver_score_seed_version_v1', '2');
    return 200;
  }
  const saved = window.localStorage.getItem('bbberah_driver_score_v1');
  return saved === null ? 200 : Number(saved);
});
  const [walletBalance, setWalletBalance] = useState<number>(() => {
  const seededVersion = window.localStorage.getItem('bbberah_wallet_seed_version_v1');
  if (seededVersion !== '2') {
    window.localStorage.setItem('bbberah_wallet_balance_v1', '5000000');
    window.localStorage.setItem('bbberah_wallet_seed_version_v1', '2');
    return 5000000;
  }
  const saved = window.localStorage.getItem('bbberah_wallet_balance_v1');
  return saved === null ? 5000000 : Number(saved);
});
const [walletTransactions] = useState<Array<{id:string; type:'increase'|'decrease'; amount:number; at:number; title:string; description?:string; source?:string}>>(() => {
  try {
    const raw = window.localStorage.getItem('bbberah_wallet_transactions_v1');
    let saved = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(saved) || saved.length === 0) {
      const now = Date.now();
      saved = [
        {id:'demo-increase-1',type:'increase',amount:2500000,at:now-86400000*2,title:'افزایش موجودی',description:'شارژ کیف پول',source:'demo'},
        {id:'demo-gift-1',type:'increase',amount:500000,at:now-86400000,title:'هدیه افزایش موجودی',description:'هدیه خوش‌آمدگویی از طرف لوجیران',source:'gift'},
        {id:'demo-increase-2',type:'increase',amount:1000000,at:now-3600000*5,title:'افزایش موجودی',description:'افزایش آزمایشی موجودی کیف پول',source:'demo'},
      ];
      window.localStorage.setItem('bbberah_wallet_transactions_v1', JSON.stringify(saved));
    }
    return saved.filter((x:any) => x && (x.type === 'increase' || x.type === 'decrease') && Number.isFinite(Number(x.amount)) && Number.isFinite(Number(x.at))).map((x:any) => ({id:String(x.id || x.at),type:x.type,amount:Number(x.amount),at:Number(x.at),title:String(x.title || (x.source === 'gift' ? 'هدیه افزایش موجودی' : x.type === 'increase' ? 'افزایش موجودی' : 'کاهش موجودی')),description:typeof x.description === 'string' ? x.description : '',source:typeof x.source === 'string' ? x.source : ''}));
  } catch { return []; }
});
const [selectedSubscriptionPlan, setSelectedSubscriptionPlan] = useState<'monthly'|'two-month'|'three-month'>('monthly');
const [identityStatus, setIdentityStatus] = useState<IdentityVerificationStatus>(() => readDemoVerificationStatus(profile?.id));
const identityVerified = identityStatus === 'verified';
const identityPending = identityStatus === 'pending';
const identityRejected = identityStatus === 'needs_correction' || identityStatus === 'rejected';
const [showIdentityGate, setShowIdentityGate] = useState(false);
useEffect(() => { writeDemoVerificationStatus(profile?.id, identityStatus); }, [profile?.id, identityStatus]);
const [reportedLoadIds, setReportedLoadIds] = useState<string[]>(() => { try { const v=JSON.parse(window.localStorage.getItem('bbberah_reported_load_ids_v1') || '[]'); return Array.isArray(v) ? v.filter((x:any)=>typeof x==='string') : []; } catch { return []; } });
const [shipmentHistory, setShipmentHistory] = useState<Array<{loadId:string; outcome:'carried'|'withdrawn'; commission:number; scoreChange:number; at:number}>>(() => {
  try {
    const v = JSON.parse(window.localStorage.getItem('bbberah_shipment_history_v1') || '[]');
    return Array.isArray(v) ? v.filter((x:any) => x && typeof x.loadId === 'string' && (x.outcome === 'carried' || x.outcome === 'withdrawn')) : [];
  } catch { return []; }
});
const [contactHistory, setContactHistory] = useState<Array<{loadId:string; status:'agreed'|'declined'|'uncertain'|'carried'; at:number}>>(() => {
    window.localStorage.removeItem('bbberah_contact_history_v1');
    try {
      const v=JSON.parse(window.localStorage.getItem('bbberah_contact_history_v2') || '[]');
      if (!Array.isArray(v)) return [];
      const byLoad = new Map<string, {loadId:string; status:'agreed'|'declined'|'uncertain'|'carried'; at:number}>();
      v.filter((x:any) => x && typeof x.loadId === 'string').forEach((x:any) => {
        const prev = byLoad.get(x.loadId);
        if (!prev || Number(x.at) >= Number(prev.at)) byLoad.set(x.loadId, {loadId:x.loadId, status:x.status, at:Number(x.at)});
      });
      return Array.from(byLoad.values());
    } catch { return []; }
  });
  const [actionBusy, setActionBusy] = useState(false);
  const [confirmAction, setConfirmAction] = useState<null | 'cancel-offer'>(null);
  const [termsAccepted, setTermsAccepted] = useState(() => window.localStorage.getItem('bbberah_terms_accepted_v1') === '1');
  const [offerSuccess, setOfferSuccess] = useState(false);
  const [myOffers, setMyOffers] = useState<Array<{loadId:string; price:number; at:number; status:'pending'|'accepted'|'rejected'}>>(() => {
    try {
      const v=JSON.parse(window.localStorage.getItem('bbberah_my_offers_v1') || '[]');
      return Array.isArray(v) ? v.map((x:any) => ({...x, status:x?.status==='accepted'||x?.status==='rejected' ? x.status : 'pending'})) : [];
    } catch { return []; }
  });
  useEffect(() => { window.localStorage.setItem('bbberah_my_offers_v1', JSON.stringify(myOffers)); }, [myOffers]);
  useEffect(() => {
    window.localStorage.setItem('bbberah_terms_accepted_v1', termsAccepted ? '1' : '0');
  }, [termsAccepted]);
  useEffect(() => {
    if (agreedFollowupLoadId) window.localStorage.setItem('bbberah_agreed_followup_load_v1', agreedFollowupLoadId);
    else window.localStorage.removeItem('bbberah_agreed_followup_load_v1');
  }, [agreedFollowupLoadId]);
  useEffect(() => { window.localStorage.setItem('bbberah_driver_score_v1', String(driverScore)); }, [driverScore]);
  useEffect(() => { window.localStorage.setItem('bbberah_wallet_balance_v1', String(walletBalance)); }, [walletBalance]);
  useEffect(() => { window.localStorage.setItem('bbberah_shipment_history_v1', JSON.stringify(shipmentHistory)); }, [shipmentHistory]);
  useEffect(() => { window.localStorage.setItem('bbberah_owner_driver_rating_v1', String(ownerDriverRating)); }, [ownerDriverRating]);
useEffect(() => { window.localStorage.setItem('bbberah_contact_history_v2', JSON.stringify(contactHistory)); }, [contactHistory]);
  useEffect(() => { window.localStorage.setItem('bbberah_reported_load_ids_v1', JSON.stringify(reportedLoadIds)); }, [reportedLoadIds]);
  useEffect(() => {
    if (pendingContactLoadId) window.localStorage.setItem('bbberah_pending_contact_load_v1', pendingContactLoadId);
    else window.localStorage.removeItem('bbberah_pending_contact_load_v1');
  }, [pendingContactLoadId]);
  useEffect(() => {
    window.localStorage.setItem('bbberah_declined_contact_counts_v1', JSON.stringify(declinedContactCounts));
  }, [declinedContactCounts]);
  useEffect(() => {
    if (!pendingContactReturn) return;
    const returnFromCall = () => {
      const started = contactCallStartedAt.current;
      if (started && Date.now() - started < 800) return;
      if (document.visibilityState !== 'visible') return;
      setPendingContactReturn(false);
      contactCallStartedAt.current = null;
      go('calls');
    };
    window.addEventListener('pageshow', returnFromCall);
    document.addEventListener('visibilitychange', returnFromCall);
    window.addEventListener('focus', returnFromCall);
    return () => {
      window.removeEventListener('pageshow', returnFromCall);
      document.removeEventListener('visibilitychange', returnFromCall);
      window.removeEventListener('focus', returnFromCall);
    };
  }, [pendingContactReturn]);
  const [offerOpen, setOfferOpen] = useState(false);
  const [safetyInfoOpen, setSafetyInfoOpen] = useState(false);
  useEffect(() => {
    if (!safetyInfoOpen) return;
    return registerBackHandler(() => { setSafetyInfoOpen(false); return true; }, 250);
  }, [safetyInfoOpen]);
  const [offerDetailLoadId, setOfferDetailLoadId] = useState<string | null>(null);
  const [offerSlider, setOfferSlider] = useState(50);
  const [offerPercent, setOfferPercent] = useState(0);
  const offerTouchStartY = useRef<number | null>(null);
  const [offerDragY, setOfferDragY] = useState(0);
  useEffect(() => {
    if (!offerOpen) return;
    const prevOverflow = document.body.style.overflow;
    const prevOverscroll = document.body.style.overscrollBehavior;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevHtmlOverscroll = document.documentElement.style.overscrollBehavior;
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.overscrollBehavior = prevOverscroll;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.documentElement.style.overscrollBehavior = prevHtmlOverscroll;
    };
  }, [offerOpen]);
  const [vehicleForm, setVehicleForm] = useState<VehicleForm>(() => {
    try {
      const saved = window.localStorage.getItem('bbberah_vehicle_v1');
      return saved ? JSON.parse(saved) : {type:'تریلی',usage:'',feature:'',plate:'',model:'',year:''};
    } catch {
      return {type:'تریلی',usage:'',feature:'',plate:'',model:'',year:''};
    }
  });
  const [plateParts, setPlateParts] = useState<string[]>(() => {
    const saved = window.localStorage.getItem('bbberah_vehicle_v1');
    const plate = saved ? (() => { try { return JSON.parse(saved).plate || ''; } catch { return ''; } })() : '';
    const parts = plate.split('-');
    return [fa(parts[0] || ''), fa(parts[1] || ''), parts[2] || '', fa(parts[3] || '')];
  });
  const [plateEntryOpen, setPlateEntryOpen] = useState(false);
  const [plateField, setPlateField] = useState<'p1'|'letter'|'p2'|'iran'>('p1');
  const plateInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const plateWrapperRef = useRef<HTMLDivElement | null>(null);
  const plateLetters = ['ب','ج','د','س','ص','ط','ع','ق','ک','ل','م','ن','و','ه','ی'];
  const updatePlatePart = (index:number, value:string) => {
    const next = [...plateParts];
    next[index] = value;
    setPlateParts(next);
    setVehicleForm(v => ({...v, plate: next.join('-')}));
    try {
      const saved = window.localStorage.getItem('bbberah_vehicle_v1');
      const current = saved ? JSON.parse(saved) : {};
      window.localStorage.setItem('bbberah_vehicle_v1', JSON.stringify({...current, plate: next.join('-')}));
    } catch {}
  };
  const openPlateEntry = (field?:'p1'|'letter'|'p2'|'iran') => {
    const nextField = field || (plateParts[0].length < 2 ? 'p1' : !plateParts[2] ? 'letter' : plateParts[1].length < 3 ? 'p2' : plateParts[3].length < 2 ? 'iran' : 'p1');
    setPlateField(nextField);
    setPlateEntryOpen(true);
    if (nextField !== 'letter') window.requestAnimationFrame(() => plateInputRefs.current[nextField]?.focus());
  };
  const handlePlateNumericChange = (field:'p1'|'p2'|'iran', value:string) => {
    const ascii = value
      .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
      .replace(/[^0-9]/g, '');
    const limit = field === 'p2' ? 3 : 2;
    const next = ascii.slice(0, limit);
    const index = field === 'p1' ? 0 : field === 'p2' ? 1 : 3;
    updatePlatePart(index, next);
    if (next.length === limit) {
      if (field === 'p1') setPlateField('letter');
      else if (field === 'p2') {
        setPlateField('iran');
        window.requestAnimationFrame(() => plateInputRefs.current.iran?.focus());
      } else setPlateEntryOpen(false);
    }
  };
  const closePlateEntry = () => setPlateEntryOpen(false);
  useEffect(() => {
    if (!plateEntryOpen) return;
    const onPointerDown = (event:PointerEvent) => {
      if (plateField !== 'letter' && !plateWrapperRef.current?.contains(event.target as Node)) setPlateEntryOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [plateEntryOpen, plateField]);
  const [accountName, setAccountName] = useState(profile?.full_name || '');
  const [expandedCallId, setExpandedCallId] = useState<string | null>(null);
  const [shipmentRewardSummary, setShipmentRewardSummary] = useState<null | {scoreChange:number; commission:number; discount:number; walletBefore:number; walletAfter:number}>(null);

  const notify = (m:string) => { setToast(m); window.setTimeout(()=>setToast(''), 2600); };
  const effectiveDark = displayMode === 'night' || (displayMode === 'auto' && systemDark);
  useEffect(() => { window.localStorage.setItem('bbberah-display-mode', displayMode); }, [displayMode]);
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => setSystemDark(media.matches);
    update();
    media.addEventListener?.('change', update);
    return () => media.removeEventListener?.('change', update);
  }, []);
  useEffect(() => { window.localStorage.setItem('bbberah-sms-notifications-enabled', smsNotificationsEnabled ? 'true' : 'false'); }, [smsNotificationsEnabled]);
  useEffect(() => { window.localStorage.setItem('bbberah-read-notification-ids-v1', JSON.stringify(readNotificationIds)); }, [readNotificationIds]);
  const startThemePress = () => {
    themeLongPressTriggered.current = false;
    if (themePressTimer.current !== null) window.clearTimeout(themePressTimer.current);
    themePressTimer.current = window.setTimeout(() => {
      themeLongPressTriggered.current = true;
      setDisplayMode('auto');
    }, 650);
  };
  const endThemePress = () => {
    if (themePressTimer.current !== null) window.clearTimeout(themePressTimer.current);
    themePressTimer.current = null;
  };
  const handleThemeClick = () => {
    if (themeLongPressTriggered.current) {
      themeLongPressTriggered.current = false;
      return;
    }
    setDisplayMode(current => current === 'night' ? 'day' : 'night');
  };
  const handleBackNavigation = () => {
    const currentPage = pageRef.current;

    // The app may only exit from its actual Home root.
    if (currentPage === 'home') {
      pageHistoryRef.current = ['home'];
      if (Capacitor.getPlatform() === 'android') {
        void CapacitorApp.exitApp().catch(() => {});
        return true;
      }
      // Let the browser / iOS host handle Back from Home.
      return false;
    }

    const { history: nextStack, page: previous } = popPageHistory(pageHistoryRef.current, 'home');
    if (currentPage === 'offer-detail') setOfferDetailLoadId(null);
    pageHistoryRef.current = nextStack;
    if (previous === 'home' || (MAIN_SECTION_PAGES as readonly string[]).includes(previous)) {
      setActiveMainSection(previous);
    }

    // Preserve the existing selection-flow cleanup while using one stack.
    if (previous === 'origin-select') {
      setOrigin(''); setOriginText(''); setOriginProvince(''); setOriginCounty(''); setSearchSubmitted(false);
    }
    if (previous === 'destination-select' || previous === 'destination-all' || previous === 'frequent-route') {
      setDestination(''); setDestinationText(''); setDestinationProvince(''); setDestinationCounty(''); setSearchSubmitted(false);
    }
    if (previous === 'nearby-destination-select' || previous === 'nearby-results') {
      setNearbyDestination(''); setNearbyDestinationText(''); setNearbyDestinationProvince(''); setNearbyDestinationCounty('');
    }
    if (previous === 'search') {
      const returningToResults = window.history.state?.bbberahSearchResults === true || searchSubmittedRef.current;
      setSearchSubmitted(returningToResults);
      if (!returningToResults) {
        setOrigin(''); setOriginText(''); setOriginProvince(''); setOriginCounty('');
        setDestination(''); setDestinationText(''); setDestinationProvince(''); setDestinationCounty('');
        setFrequentRoute(null);
      }
    } else if (previous === 'home') {
      setSearchSubmitted(false);
    }

    if (shouldUseBrowserHistory()) {
      const isSearchResults = previous === 'search' &&
        (window.history.state?.bbberahSearchResults === true || searchSubmittedRef.current);
      window.history.replaceState(
        { bbberahPage: previous, bbberahGuard: true, ...(isSearchResults ? { bbberahSearchResults: true } : {}) },
        '',
        isSearchResults ? '#search-results' : '#' + previous
      );
    }
    setPageWithTransition(previous, 'back');
    window.scrollTo({ top: 0, behavior: 'auto' });
    return true;
  };

  const handleOverlayBack = () => {
    if (offerOpen) { setOfferOpen(false); setOfferDragY(0); return true; }
    if (plateEntryOpen) { setPlateEntryOpen(false); return true; }
    if (confirmAction) { setConfirmAction(null); return true; }
    if (showIdentityGate) { setShowIdentityGate(false); return true; }
    if (offerSuccess) { setOfferSuccess(false); return true; }
    if (shipmentRewardSummary) { setShipmentRewardSummary(null); return true; }
    if (contactReport) { setContactReport(null); return true; }
    if (showPageHelp) { setShowPageHelp(false); return true; }
    if (expandedCallId) { setExpandedCallId(null); return true; }
    return false;
  };

  // Keep the native Android listener mounted for the lifetime of MainApp.
  // Re-registering it on every render can leave a window with no hardware
  // Back listener while Capacitor resolves the asynchronous registration.
  const handleBackNavigationRef = useRef(handleBackNavigation);
  handleBackNavigationRef.current = handleBackNavigation;

  useEffect(() => registerBackHandler(handleOverlayBack, 100), [handleOverlayBack]);
  useEffect(() => registerBackHandler(handleBackNavigation, 0), [handleBackNavigation]);
  useEffect(() => {
    if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') return;
    let disposed = false;
    let listener: { remove: () => Promise<void> } | undefined;
    CapacitorApp.addListener('backButton', () => {
      // Dispatch overlays and the current page handler; use the latest page
      // handler as a fallback if the registry is briefly empty.
      if (!dispatchBack()) handleBackNavigationRef.current();
    }).then(item => {
      if (disposed) void item.remove();
      else listener = item;
    }).catch(() => {});
    return () => {
      disposed = true;
      if (listener) void listener.remove();
    };
  }, []);


  useEffect(() => {
    if (!shouldUseBrowserHistory()) return;
    // Keep one app-owned Home guard. Page routing itself is driven by the
    // in-memory stack; browser history is only an input/output adapter.
    if (window.history.state?.bbberahGuard !== true) {
      window.history.pushState({ bbberahPage: 'home', bbberahGuard: true }, '', '#home');
    }

    const onPopState = (event: PopStateEvent) => {
      // An overlay consumes Back before page navigation.
      if (dispatchBack(1)) {
        const isSearchResults = pageRef.current === 'search' && searchSubmittedRef.current;
        window.history.pushState(
          { bbberahPage: pageRef.current, bbberahGuard: true, ...(isSearchResults ? { bbberahSearchResults: true } : {}) },
          '',
          isSearchResults ? '#search-results' : '#' + pageRef.current
        );
        return;
      }

      if (pageRef.current === 'home') {
        // Tab switches can leave older app-owned entries below Home. Skip
        // those automatically so a Back from Home exits the app in one action.
        if ((event.state as { bbberahGuard?: boolean } | null)?.bbberahGuard === true) {
          window.history.back();
        }
        return;
      }

      // An in-app Back can replace the current browser entry with the
      // previous page while an older entry for that same page remains below it.
      // Skip that duplicate browser entry instead of popping the app stack twice.
      const historyPage = (event.state as { bbberahPage?: unknown; bbberahSearchResults?: boolean } | null)?.bbberahPage;
      const sameSearchState = pageRef.current !== 'search' ||
        (event.state as { bbberahSearchResults?: boolean } | null)?.bbberahSearchResults === searchSubmittedRef.current;
      if (historyPage === pageRef.current && sameSearchState) return;

      // Never trust a browser hash/state to choose the destination. The single
      // in-memory page stack is authoritative on every web/PWA Back event.
      handleBackNavigation();
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);
  const setPageWithTransition = (next: Page, direction: 'forward' | 'back' = 'forward') => {
    const root = document.documentElement;
    const commitPage = () => {
      pageRef.current = next;
      setPage(next);
    };
    const transitionDocument = document as Document & {
      startViewTransition?: (callback: () => void) => { finished: Promise<void> };
    };

    if (
      typeof transitionDocument.startViewTransition !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      commitPage();
      return;
    }

    const transitionId = String((Number(root.dataset.navTransitionId) || 0) + 1);
    root.dataset.navTransitionId = transitionId;
    root.dataset.navDirection = direction;
    const clearTransitionDirection = () => {
      if (root.dataset.navTransitionId === transitionId) {
        delete root.dataset.navDirection;
        delete root.dataset.navTransitionId;
      }
    };

    try {
      const transition = transitionDocument.startViewTransition(() => {
        flushSync(commitPage);
      });
      void transition.finished.then(clearTransitionDirection, clearTransitionDirection);
    } catch {
      clearTransitionDirection();
      commitPage();
    }
  };
  const go = (p:Page, preserveSearch = false) => {
    if (p === 'home') { goHome(); return; }
    if (p === 'search' && !preserveSearch) {
      setOrigin(''); setOriginText(''); setOriginProvince(''); setOriginCounty('');
      setDestination(''); setDestinationText(''); setDestinationProvince(''); setDestinationCounty('');
      setFrequentRoute(null); setSearchSubmitted(false);
    }

    // The four shortcut tabs are section roots, not Back-stack destinations.
    if ((MAIN_SECTION_PAGES as readonly string[]).includes(p)) {
      if (pageRef.current === p && pageHistoryRef.current.length === 2) return;
      const wasAtHomeRoot = pageHistoryRef.current.length === 1 && pageRef.current === 'home';
      pageHistoryRef.current = ['home', p];
      setActiveMainSection(p);
      if (shouldUseBrowserHistory()) {
        const state = { bbberahPage: p, bbberahGuard: true };
        if (wasAtHomeRoot) window.history.pushState(state, '', '#' + p);
        else window.history.replaceState(state, '', '#' + p);
      }
      setPageWithTransition(p);
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    if (p === pageRef.current) return;
    pageHistoryRef.current = navigatePageHistory(pageHistoryRef.current, p, 'home');
    if (shouldUseBrowserHistory()) {
      window.history.pushState({ bbberahPage: p, bbberahGuard: true }, '', '#' + p);
    }
    setPageWithTransition(p);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };
  const replacePage = (p:Page) => {
    if (p === 'home') { goHome(); return; }
    const stack = pageHistoryRef.current;
    if (stack.length > 1 && stack[stack.length - 2] === p) stack.pop();
    else if (stack.length) stack[stack.length - 1] = p;
    else pageHistoryRef.current = [p];
    if (shouldUseBrowserHistory()) window.history.replaceState({ bbberahPage: p, bbberahGuard: true }, '', '#' + p);
    setPageWithTransition(p);
    window.scrollTo({top:0,behavior:'auto'});
  };
  const goBack = () => dispatchBack();
  const goHome = () => {
    pageHistoryRef.current = ['home'];
    setActiveMainSection('home');
    pageRef.current = 'home';
    if (shouldUseBrowserHistory()) window.history.replaceState({ bbberahPage: 'home', bbberahGuard: true }, '', '#home');
    setPageWithTransition('home', 'back');
    window.scrollTo({top:0,behavior:'auto'});
  };
  const resetSearchFields = () => {
    setOrigin(''); setOriginText(''); setOriginProvince(''); setOriginCounty('');
    setDestination(''); setDestinationText(''); setDestinationProvince(''); setDestinationCounty('');
    setFrequentRoute(null);
    setSearchSubmitted(false);
  };
  const openSearchPage = () => {
    resetSearchFields();
    goHome();
  };
  const findCityLocation = (city:string) => {
    for (const province of iranLocations) for (const county of province.counties) if (county.cities.includes(city)) return { provinceId:String(province.id), countyId:String(county.id) };
    return null;
  };
  const cityCoordinates:Record<string,GeoPoint> = {
    'تهران':{lat:35.6892,lon:51.3890}, 'کرج':{lat:35.8400,lon:50.9391}, 'تبریز':{lat:38.0962,lon:46.2738},
    'قم':{lat:34.6416,lon:50.8746}, 'رشت':{lat:37.2808,lon:49.5832}, 'مشهد':{lat:36.2605,lon:59.6168},
    'اصفهان':{lat:32.6546,lon:51.6680}, 'شیراز':{lat:29.5918,lon:52.5837}, 'قزوین':{lat:36.2688,lon:50.0041},
    'اهواز':{lat:31.3183,lon:48.6706}, 'ساری':{lat:36.5659,lon:53.0588}, 'بندرعباس':{lat:27.1832,lon:56.2666},
    'قائمشهر':{lat:36.4638,lon:52.8615}, 'قائم شهر':{lat:36.4638,lon:52.8615}, 'شهر صنعتی البرز':{lat:36.2828,lon:50.0175}
  };
  const getLoadOriginCoordinates = (load:Load):GeoPoint|null => {
    const byId = load.fromLocationId
      ? iranDistanceLocations.find(location => location.id === load.fromLocationId)
      : undefined;
    if (byId?.latitude != null && byId.longitude != null) {
      return { lat:byId.latitude, lon:byId.longitude };
    }
    const known = cityCoordinates[load.from];
    if (known) return known;
    const matches = iranDistanceLocations.filter(location =>
      location.name === load.from && location.latitude != null && location.longitude != null
    );
    if (matches.length !== 1) return null;
    return { lat:matches[0].latitude!, lon:matches[0].longitude! };
  };
  const distanceKm = (a:GeoPoint,b:GeoPoint) => {
    const rad = (v:number) => v * Math.PI / 180;
    const dLat = rad(b.lat-a.lat), dLon = rad(b.lon-a.lon);
    const h = Math.sin(dLat/2)**2 + Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;
    return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1-h));
  };
  const requestNearbyLocation = () => {
    if (!navigator.geolocation) { setNearbyLocationStatus('denied'); return; }
    setNearbyLocationStatus('locating');
    navigator.geolocation.getCurrentPosition(
      pos => { setNearbyUserLocation({lat:pos.coords.latitude,lon:pos.coords.longitude}); setNearbyLocationStatus('ready'); },
      () => { setNearbyUserLocation(null); setNearbyLocationStatus('denied'); },
      { enableHighAccuracy:true, timeout:10000, maximumAge:30000 }
    );
  };
  const nearbyLoadDistanceKm = (load:Load) => {
    const point = getLoadOriginCoordinates(load);
    return nearbyUserLocation && point ? distanceKm(nearbyUserLocation, point) : Number.POSITIVE_INFINITY;
  };
  const sortLoadsByNearbyDistance = (items:Load[]) => [...items].sort((a,b) =>
    nearbyLoadDistanceKm(a) - nearbyLoadDistanceKm(b) ||
    loadPublishedTimestamp(b) - loadPublishedTimestamp(a)
  );
  const sortLoadsForSearch = (items:Load[]) =>
    origin === '__nearby__' ? sortLoadsByNearbyDistance(items) : sortLoadsNewestFirst(items);
  const filtered = useMemo(() => sortLoadsForSearch(loads.filter(l => {
    if (l.status === 'delivered') return false;
    const ol = findCityLocation(l.from), dl = findCityLocation(l.to);
    const loadOriginPoint = getLoadOriginCoordinates(l);
    const originMatch = origin === '__nearby__'
      ? !!nearbyUserLocation && !!loadOriginPoint && distanceKm(nearbyUserLocation, loadOriginPoint) <= 300
      : origin === '__province__'
        ? !!ol && ol.provinceId === originProvince && (!originCounty || ol.countyId === originCounty)
        : origin
          ? l.from === origin
          : !originProvince
            ? true
            : !!ol && ol.provinceId === originProvince && (!originCounty || ol.countyId === originCounty);
    const destinationMatch = destination === '__all__'
      ? true
      : destination === '__province__'
        ? !!dl && dl.provinceId === destinationProvince
        : destination
          ? l.to === destination
        : !destinationProvince
          ? true
          : !!dl && dl.provinceId === destinationProvince && (!destinationCounty || dl.countyId === destinationCounty);
    return originMatch && destinationMatch;
  })), [loads, origin, originProvince, originCounty, destination, destinationProvince, destinationCounty, nearbyUserLocation]);
  const title:Record<Page,string> = {
    home:'لوجیران', search:'جستجوی بار', nearby:'اطراف من', calls:'تماس‌های من', profile:'پروفایل', features:'امکانات',
    account:'اطلاعات حساب', verification:'احراز هویت', 'verification-intro':'چرا احراز هویت ضروری است؟', vehicle:'خودروی من', 'vehicle-dashboard':'خودروی من', 'vehicle-select':'نوع خودرو', wallet:'اشتراک', transactions:'تراکنش‌ها',
    support:'پشتیبانی', rules:'قوانین و مقررات', notifications:'اعلان‌ها', display:'تنظیمات ظاهری', 'cargo-detail':'جزئیات بار', 'publisher-loads':'بارهای دیگر این اعلام‌کننده', 'destination-loads':'بارهای مقصد',
offers:'پیشنهادهای من', 'offer-detail':'جزئیات پیشنهاد', 'vehicle-loader':'ویژگی کاربری', 'trailer-select':'نوع کاربری را انتخاب کنید', 'jooft-usage':'نوع کاربری خودرو خود را انتخاب کنید', 'jooft-feature':'ویژگی کاربری', 'tak-usage':'نوع کاربری خودرو خود را انتخاب کنید', 'tak-feature':'ویژگی کاربری', 'komionet-usage':'نوع بارگیر خود را انتخاب کنید', 'komionet-feature':'ویژگی بارگیر خود را انتخاب کنید', 'van-usage':'نوع کاربری خود را انتخاب کنید', 'van-feature':'ویژگی بارگیر خود را انتخاب کنید', 'flatbed-size':'ویژگی کاربری', report:'گزارش تخلف', shipment:'سفر جاری', 'origin-select':'انتخاب مبدأ', 'destination-select':'انتخاب مقصد', 'destination-all':'انتخاب شهر مقصد', 'frequent-route':'بارهای مسیر', 'contact-report':'نتیجه تماس', 'nearby-destination-select':'انتخاب مقصد', 'nearby-results':'اطراف من'
  };

  const openOfferDetail = (loadId:string) => { setOfferDetailLoadId(loadId); go('offer-detail'); };

  const requestOffer = (load:Load) => {
    if (load.acceptOffers !== true) { notify('صاحب بار دریافت پیشنهاد قیمت را فعال نکرده است.'); return; }
    if (myOffers.some(o => o.loadId === load.id)) {
      notify('برای این بار قبلاً پیشنهاد ارسال شده است. امکان ارسال یا ویرایش دوباره وجود ندارد.');
      go('offers');
      return;
    }
    setSelected(load); setOfferPrice(String(load.price)); setOfferSlider(50); setOfferPercent(0); setOfferDragY(0); setOfferOpen(true);
  };
  const updateOfferSlider = (clientX:number, element:HTMLElement) => {
    if (!selected) return;
    const rect = element.getBoundingClientRect();
    const minPrice = Math.max(0, selected.price * 0.8);
    const maxPrice = selected.price * 1.2;
    const rawPrice = minPrice + ((clientX - rect.left) / rect.width) * (maxPrice - minPrice);
    const steppedPrice = Math.max(0, Math.round(rawPrice / 50000) * 50000);
    const percent = selected.price ? ((steppedPrice / selected.price) - 1) * 100 : 0;
    const slider = maxPrice > minPrice ? ((steppedPrice - minPrice) / (maxPrice - minPrice)) * 100 : 50;
    setOfferPercent(Math.round(percent));
    setOfferSlider(Math.max(0, Math.min(100, slider)));
    setOfferPrice(String(steppedPrice));
  };
  const adjustOfferPrice = (delta:number) => {
    if (!selected) return;
    const current = Number(offerPrice.replace(/,/g,'')) || selected.price;
    const nextPrice = Math.max(0, Math.round((current + delta) / 50000) * 50000);
    const minPrice = Math.max(0, selected.price * 0.8);
    const maxPrice = selected.price * 1.2;
    const percent = selected.price ? ((nextPrice / selected.price) - 1) * 100 : 0;
    const slider = maxPrice > minPrice ? ((nextPrice - minPrice) / (maxPrice - minPrice)) * 100 : 50;
    setOfferPercent(Math.round(percent));
    setOfferSlider(Math.max(0, Math.min(100, slider)));
    setOfferPrice(String(nextPrice));
  };

  const submitOffer = () => {
    if (actionBusy) return;
    const n = Number(offerPrice.replace(/,/g,''));
    if (!termsAccepted) return notify('ابتدا قوانین و مقررات لوجیران را مطالعه و تأیید کنید.');
    if (!session) return notify('برای ثبت پیشنهاد ابتدا به لوجیران متصل شوید.');
    if (!Number.isFinite(n) || n < 0) return notify('مبلغ پیشنهاد نامعتبر است.');
    setActionBusy(true);
    setTimeout(()=>setActionBusy(false),500);
    if (selected && myOffers.some(o => o.loadId === selected.id)) {
      setOfferOpen(false); setOfferDragY(0);
      return notify('برای این بار قبلاً پیشنهاد ارسال شده است. امکان ارسال یا ویرایش دوباره وجود ندارد.');
    }
    if (selected) setMyOffers(prev => [...prev, { loadId: selected.id, price: n, at: Date.now(), status:'pending' }]);
    setOfferOpen(false); setOfferDragY(0); setOfferSuccess(true); notify('پیشنهاد شما با موفقیت ارسال شد.');
  };


  const Header = () => <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-gray-200">
    <div className="relative max-w-lg mx-auto h-16 px-4 flex items-center justify-between">
      <button type="button" onClick={()=>goHome()} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center" aria-label="LOGIRAN"><img src={`${import.meta.env.BASE_URL}1000049799.svg` } alt="LOGIRAN لوجیران" className="w-[170px] h-auto max-h-14 object-contain"/></button>
      <button type="button" onClick={()=>go('notifications')} className="relative w-10 h-10 rounded-xl border border-orange-200 bg-orange-50 text-accent-500 flex items-center justify-center" aria-label="اعلان‌ها" title="اعلان‌ها"><Bell className="w-5 h-5"/>{unreadNotifications>0&&<span className="absolute top-1 left-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] flex items-center justify-center">{fa(unreadNotifications)}</span>}</button>
    </div>
  </header>;

  const BottomNav = () => <nav dir="rtl" aria-label="منوی اصلی" className={`fixed bottom-0 inset-x-0 z-30 pb-[env(safe-area-inset-bottom)] ${effectiveDark ? 'bg-gray-950' : 'bg-white'}`}>
    <div className="relative max-w-lg mx-auto grid grid-cols-5 h-[72px] px-2 items-center gap-1">
      {[
        ['features','امکانات',Store],['calls','تماس‌ها',PhoneCall],['home','خانه',Home],['offers','پیشنهادها',MessageCircle],['profile','پروفایل',User]
      ].map(([p,l,I])=>{
        const active = activeMainSection === p;
        return <button key={p as string} type="button" onClick={()=>go(p as Page)} aria-current={active?'page':undefined} className={`h-14 min-w-0 rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors ${active ? 'bg-[#F5A623] text-white shadow-[0_0_0_5px_rgba(245,166,35,0.13)] font-black' : 'bg-transparent text-gray-500 font-bold hover:text-accent-500'}`}>
          {createElement(I as any,{className:'w-5 h-5'})}
          <span className="text-[10px] leading-tight">{String(l)}</span>
        </button>
      })}
    </div>
  </nav>;

  const AccountHome = () => {
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    useEffect(() => {
      if (!showLogoutConfirm) return;
      return registerBackHandler(() => { setShowLogoutConfirm(false); return true; }, 200);
    }, [showLogoutConfirm]);
    const displayName = profile?.full_name === 'د' ? 'بهنام ادمین' : profile?.full_name || 'بهنام ادمین';
    const inviteFriends = async () => {
      const inviteText='به لوجیران، شبکه هوشمند خدمات و لجستیک ایران بپیوندید.';
      try {
        if(navigator.share) await navigator.share({title:'لوجیران',text:inviteText,url:window.location.origin});
        else if(navigator.clipboard) { await navigator.clipboard.writeText(inviteText+' '+window.location.origin); notify('پیام دعوت کپی شد.'); }
        else notify('امکان اشتراک‌گذاری در این دستگاه فعال نیست.');
      } catch {}
    };
    const wideItems = [
      { title:'احراز هویت', icon:ShieldCheck, action:()=>go('account'), tone:'text-[#176B55]' },
      { title:'خودروی من', icon:CarFront, action:()=>go('vehicle-dashboard'), tone:'text-[#D97706]' },
      { title:'اشتراک', icon:Award, action:()=>go('wallet'), tone:'text-[#D97706]' },
    ];
    const compactItems = [
      { title:'تراکنش‌ها', icon:ReceiptText, action:()=>go('transactions'), tone:'text-[#1769AA]' },
      { title:'تنظیمات', icon:Monitor, action:()=>{setDraftDisplayMode(displayMode);setSettingsOpen(true)}, tone:'text-[#032E5C]' },
      { title:'قوانین و مقررات', icon:FileText, action:()=>go('rules'), tone:'text-[#6D4BC3]' },
      { title:'پشتیبانی', icon:Headset, action:()=>go('support'), tone:'text-[#07839A]' },
      { title:'دعوت از دوستان', icon:Share2, action:inviteFriends, tone:'text-[#D97706]' },
      { title:'خروج از حساب کاربری', icon:LogOut, action:()=>setShowLogoutConfirm(true), tone:'text-[#D92D3A]' },
    ];
    const vehicleSaved = Boolean(window.localStorage.getItem('bbberah_vehicle_v1'));
    const identityLabel = identityVerified ? 'تأیید شده' : identityRejected ? 'نیازمند اصلاح' : identityPending ? 'در انتظار بررسی' : 'تأیید نشده';
    const identityTone = identityVerified ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : identityRejected ? 'border-red-200 bg-red-50 text-red-700' : identityPending ? 'border-amber-200 bg-amber-50 text-amber-700' : 'border-gray-200 bg-gray-100 text-gray-700';
    const renderMenuCard = (item: typeof wideItems[number] | typeof compactItems[number], compact=false) => {
      const Icon=item.icon;
      const isWide = !compact;
      const status = item.title === 'احراز هویت' ? identityLabel : item.title === 'خودروی من' ? (vehicleSaved ? 'ثبت شده' : 'ثبت نشده') : item.title === 'اشتراک' ? 'خرید بسته' : '';
      const statusTone = item.title === 'احراز هویت' ? identityTone : item.title === 'خودروی من' ? (vehicleSaved ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-gray-200 bg-gray-100 text-gray-600') : item.title === 'اشتراک' ? 'border-amber-200 bg-amber-50 text-amber-800' : 'border-blue-100 bg-blue-50 text-blue-700';
      return <button key={item.title} type="button" onClick={item.action} className={`flex h-[72px] min-h-[72px] w-full min-w-0 items-center rounded-xl border border-[#D9E2EC] bg-white px-3 text-[#032E5C] shadow-sm transition-colors hover:border-[#032E5C]/35 hover:bg-[#F7F9FC] active:scale-[0.99] ${isWide ? 'justify-between text-right' : 'justify-center gap-2 text-center'} text-[18px]`}>
        {isWide ? <>
          <span className="flex min-w-0 items-center gap-2 text-right">
            <Icon className={`h-5 w-5 shrink-0 ${item.tone}`} aria-hidden="true"/>
            <span className="min-w-0 truncate font-black leading-5">{item.title}</span>
          </span>
          <span className={`max-w-[46%] shrink-0 truncate rounded-lg border px-2 py-1 text-[13px] font-black leading-5 ${statusTone}`}>{status}</span>
        </> : <>
          <Icon className={`h-5 w-5 shrink-0 ${item.tone}`} aria-hidden="true"/>
          <span className="min-w-0 truncate font-black leading-5">{item.title}</span>
        </>}
      </button>;
    };
    return <div dir="rtl" className="flex h-full min-h-0 w-full flex-col gap-2 overflow-hidden px-1 py-1">
      <div className="flex shrink-0 items-center gap-3 px-1 py-1">
        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-blue-50"><FacelessAvatar className="h-full w-full"/></div>
        <div className="flex min-w-0 flex-1 flex-col items-start justify-center text-right">
          <h2 className="block w-full truncate text-base font-black leading-6 text-gray-900">{displayName}</h2>
          <p className="block w-full truncate text-sm font-bold leading-5 text-gray-600" dir="ltr">{profile?.phone || 'شماره موبایل ثبت نشده'}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1 px-1 text-orange-800">
          <Award className="h-6 w-6"/>
          <span className="text-xs font-black">امتیاز</span>
          <strong className="text-lg font-black leading-6 tabular-nums">{money(driverScore)}</strong>
        </div>
      </div>
      <section aria-label="امکانات حساب کاربری" className="flex w-full shrink-0 flex-col gap-1.5">
        <div className="flex w-full flex-col gap-1.5">{wideItems.map(item=>renderMenuCard(item))}</div>
        <div className="grid w-full grid-cols-2 gap-1.5">{compactItems.map(item=>renderMenuCard(item,true))}</div>
      </section>
      <div aria-label="شبکه‌های اجتماعی لوجیران" className="flex h-11 w-full shrink-0 items-center justify-center gap-5">
        <span aria-label="اینستاگرام؛ لینک به‌زودی اضافه می‌شود" title="اینستاگرام — لینک به‌زودی اضافه می‌شود" className="flex h-10 w-10 items-center justify-center text-[#d62976]"><Instagram className="h-9 w-9"/></span>
        <a href="https://t.me/LOGIRAN_IR" target="_blank" rel="noopener noreferrer" aria-label="ورود به کانال تلگرام لوجیران" title="تلگرام لوجیران" className="flex h-10 w-10 items-center justify-center"><img src="https://telegram.org/img/t_logo.png" alt="تلگرام" className="h-9 w-9 object-contain" loading="lazy"/></a>
        <a href="https://rubika.ir/Logiran" target="_blank" rel="noopener noreferrer" aria-label="ورود به صفحه روبیکای لوجیران" title="روبیکا لوجیران" className="flex h-10 w-10 items-center justify-center"><img src="https://commons.wikimedia.org/wiki/Special:FilePath/Rubika_Icon.png" alt="روبیکا" className="h-9 w-9 object-contain" loading="lazy"/></a>
      </div>
      <p className="mt-auto w-full shrink-0 text-center text-xs font-bold leading-4 text-gray-500">نسخه برنامه: ۱.۰.۱</p>
      <div className={`fixed inset-x-0 top-0 bottom-[calc(72px+env(safe-area-inset-bottom))] z-[60] flex items-end justify-center ${settingsOpen ? 'visible' : 'invisible pointer-events-none'}`} aria-hidden={!settingsOpen}>
        <button type="button" aria-label="بستن تنظیمات" tabIndex={settingsOpen ? 0 : -1} onClick={()=>{setDraftDisplayMode(displayMode);setSettingsOpen(false)}} className="absolute inset-0 bg-transparent"/>
        <section dir="rtl" role="dialog" aria-modal="true" aria-label="تنظیمات نمایش برنامه" className={`relative z-10 w-full max-w-lg rounded-t-[28px] border border-[#D9E2EC] bg-white px-4 pb-[calc(env(safe-area-inset-bottom)+20px)] pt-4 shadow-[0_-8px_32px_rgba(3,46,92,0.16)] transition-transform duration-300 [transition-timing-function:cubic-bezier(.22,.75,.25,1)] ${settingsOpen ? 'translate-y-0' : 'translate-y-full'}`}>
          <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-gray-300" aria-hidden="true"/>
          <div className="relative mb-3 flex items-center justify-center">
            <h3 className="text-center text-base font-black text-[#032E5C]">حالت نمایش برنامه</h3>
            <button type="button" onClick={()=>{setDraftDisplayMode(displayMode);setSettingsOpen(false)}} aria-label="بستن" className="absolute left-0 flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-gray-600"><X className="h-5 w-5"/></button>
          </div>
          <div className="grid w-full gap-2">
            {([['auto','حالت خودکار',Monitor],['day','حالت روز',Sun],['night','حالت شب',Moon]] as const).map(([mode,label,Icon])=><button type="button" key={mode} aria-pressed={draftDisplayMode===mode} onClick={()=>setDraftDisplayMode(mode)} className={`flex min-h-[60px] w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-right transition-colors ${draftDisplayMode===mode?'border-[#032E5C] bg-blue-50':'border-gray-200 bg-white'}`}><span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${draftDisplayMode===mode?'border-[#032E5C] bg-[#032E5C] text-white':'border-gray-400 bg-white'}`}>{draftDisplayMode===mode&&<CheckCircle2 className="h-4 w-4"/>}</span><Icon className="h-5 w-5 shrink-0 text-[#032E5C]"/><span className="flex-1 font-bold text-gray-800">{label}</span></button>)}
          </div>
          <button type="button" onClick={()=>{setDisplayMode(draftDisplayMode);setSettingsOpen(false);notify('تنظیمات نمایش ثبت شد.')}} className="mt-3 flex h-[72px] min-h-[72px] w-full items-center justify-center rounded-xl border border-[#F59E0B] bg-[#FBBF24] px-3 text-lg font-black text-[#032E5C] shadow-sm transition-colors hover:bg-[#F59E0B]">ثبت</button>
        </section>
      </div>
      {showLogoutConfirm && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setShowLogoutConfirm(false)}}>
        <div dir="rtl" role="dialog" aria-modal="true" aria-labelledby="main-logout-confirm-title" className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600"><LogOut className="h-7 w-7"/></div>
          <h2 id="main-logout-confirm-title" className="text-center text-xl font-black text-gray-900">خروج از حساب کاربری</h2>
          <p className="mt-2 text-center text-base font-bold leading-6 text-gray-900">آیا از حساب کاربری خود خارج می شوید؟</p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button type="button" onClick={()=>setShowLogoutConfirm(false)} className="rounded-xl border-2 border-orange-500 px-4 py-3 font-bold text-orange-600">انصراف</button>
            <button type="button" onClick={async()=>{setShowLogoutConfirm(false);await signOut()}} className="rounded-xl bg-red-600 px-4 py-3 font-black text-white hover:bg-red-700">خروج</button>
          </div>
        </div>
      </div>}
    </div>;
  };
  const getLoadInteraction = (loadId:string) => {
    const contact = contactHistory.some(item => item.loadId === loadId);
    const offer = myOffers.some(item => item.loadId === loadId);
    if (contact || offer) return { label:'تماس گرفته‌اید', cls:'border-primary-200 bg-primary-50 text-primary-700' };
    return null;
  };
  const compactDateTime = (timestamp:number) => {
    const date=new Date(timestamp);
    const now=new Date();
    const todayStart=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime();
    const dateStart=new Date(date.getFullYear(),date.getMonth(),date.getDate()).getTime();
    const days=Math.round((todayStart-dateStart)/86400000);
    const dayLabel=days===0?'امروز':days===1?'دیروز':new Intl.DateTimeFormat('fa-IR-u-ca-persian',{day:'numeric',month:'short'}).format(date);
    const timeLabel=new Intl.DateTimeFormat('fa-IR',{hour:'2-digit',minute:'2-digit'}).format(date);
    return dayLabel+' '+timeLabel;
  };

  const animateHomeCard = (_id:string, action:()=>void) => {
    action();
  };

  const HomePage = () => {
    const [frequentRoutesOpen, setFrequentRoutesOpen] = useState(false);
    useEffect(() => {
      if (!frequentRoutesOpen) return;
      return registerBackHandler(() => { setFrequentRoutesOpen(false); return true; }, 150);
    }, [frequentRoutesOpen]);
    const frequentMenuRef = useRef<HTMLDivElement>(null);
    const frequentRoutes = [{from:'تهران',to:'مشهد'},{from:'کرج',to:'اصفهان'},{from:'تبریز',to:'تهران'}];
    useEffect(() => {
      if (!frequentRoutesOpen) return;
      const closeOnOutsidePress = (event: PointerEvent) => {
        if (!frequentMenuRef.current?.contains(event.target as Node)) setFrequentRoutesOpen(false);
      };
      document.addEventListener('pointerdown', closeOnOutsidePress);
      return () => document.removeEventListener('pointerdown', closeOnOutsidePress);
    }, [frequentRoutesOpen]);
    const resolveUncertainContact = (item: typeof contactHistory[number], status:'agreed'|'declined') => {
      const load = loads.find(l=>l.id===item.loadId);
      if (!load) return;
      setContactHistory(prev=>prev.map(entry=>entry.loadId===item.loadId && entry.at===item.at ? {...entry,status,at:Date.now()} : entry));
      if (status==='agreed') {
        setPendingContactLoadId(null);
        setAgreedFollowupLoadId(load.id);
        notify('وضعیت تماس به «توافق کردیم» تغییر کرد. نتیجه نهایی حمل را بعد از انجام حمل ثبت کنید.');
      } else {
        setPendingContactLoadId(null);
        setDeclinedContactCounts(prev=>({...prev,[load.id]:(prev[load.id]||0)+1}));
        notify('وضعیت تماس به «توافق نکردیم» تغییر کرد.');
      }
    };
    const runHomeSearch = () => {
      const allDestinationsMode = destinationText === 'همه شهرها' || destination === '__all__';
      if (!originText || (!destinationText && !allDestinationsMode)) {
        notify('لطفاً مبدأ و مقصد را انتخاب کنید.');
        if (!originText) setActiveSearchField('origin');
        else setActiveSearchField('destination');
        return;
      }
      if (!origin) setOrigin(originText);
      if (!destination && destinationText && !allDestinationsMode) setDestination(destinationText);
      go('search', true);
      // Search results are a nested Home flow, not the Home tab itself.
      // Keep all bottom tabs neutral while viewing results and their cargo details.
      setActiveMainSection('search');
      // The Home search flow must mark this exact history entry as submitted
      // results, so Back from cargo detail returns to the result cards (not Home).
      if (shouldUseBrowserHistory()) {
        window.history.replaceState(
          { bbberahPage: 'search', bbberahGuard: true, bbberahSearchResults: true },
          '',
          '#search-results'
        );
      }
      setSearchSubmitted(true);
      window.scrollTo({top:0,behavior:'auto'});
    };

    const selectHomeOrigin = () => {
      setActiveSearchField('origin');
      setLocationReturnPage('home');
      go('origin-select');
    };
    const selectHomeDestination = () => {
      setActiveSearchField('destination');
      setLocationReturnPage('home');
      go('destination-select');
    };
    const chooseNearbyOrigin = () => {
      setOriginProvince('');
      setOriginCounty('');
      setOrigin('__nearby__');
      setOriginText('اطراف من');
      requestNearbyLocation();
      setSearchSubmitted(false);
      setActiveSearchField('destination');
    };
    const chooseAllDestinations = () => {
      setDestinationProvince('');
      setDestinationCounty('');
      setDestination('__all__');
      setDestinationText('همه شهرها');
      setSearchSubmitted(false);
      setActiveSearchField('destination');
    };

    return <div className="flex min-h-0 flex-1 flex-col gap-3 w-full">
      <section aria-label="بنر لوجیران" className="relative h-[120px] shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-900 sm:h-[140px]">
        <img src="https://images.unsplash.com/photo-1773438791088-9d5c2d5663cf?auto=format&fit=crop&fm=jpg&q=85&w=1600" alt="تریلی در جاده‌ای جنگلی" loading="eager" fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover object-center"/>
        <div className="absolute inset-0 bg-gradient-to-l from-white/80 via-white/35 to-transparent"/>
        <div className="absolute bottom-2 right-3 flex flex-col items-end gap-1 text-right">
          <img src={`${import.meta.env.BASE_URL}logiran-mark.svg`} alt="نشان لوجیران" className="h-9 w-28 object-contain object-right"/>
          <span className="max-w-[260px] text-xs font-black leading-5 text-primary-900 drop-shadow-sm sm:text-sm">شبکه هوشمند خدمات و لجستیک ایران</span>
        </div>
      </section>

      <section aria-label="انتخاب مسیر بار" className="flex flex-col gap-4">
        <div>
          <div className="mb-1 text-right text-lg font-black text-slate-800">مبدأ</div>
          <div className={`-mx-[9px] rounded-2xl border-2 bg-white p-3 shadow-sm transition-all ${activeSearchField === 'origin' ? 'border-[#E9A23B] bg-[#FFF4DF] shadow-[0_4px_16px_rgba(245,166,35,0.12)]' : originText ? 'border-amber-200 bg-[#FFF8EA]' : 'border-slate-200 bg-[#FFF8EA]'}`}>
          <div className="flex items-center gap-2">
            <button type="button" onClick={selectHomeOrigin} className="flex min-w-0 flex-1 items-center gap-3 text-right">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center text-amber-700"><MapPin className="h-5 w-5" aria-hidden="true"/></span>
              <span className="min-w-0 flex-1">
                <span className={`block text-base font-black text-slate-950`}>{originText || 'برای انتخاب مبدأ لمس کنید'}</span>
              </span>
              
            </button>
            <button type="button" onClick={chooseNearbyOrigin} aria-pressed={origin === '__nearby__'} className={`home-location-quick-button flex min-h-11 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-black transition-colors ${origin === '__nearby__' ? 'border-amber-500 bg-amber-100 text-amber-900 shadow-inner' : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-amber-50'}`}>
              <Navigation className={`h-4 w-4 ${origin === '__nearby__' ? 'text-amber-800' : 'text-amber-600'}`} aria-hidden="true"/>
              اطراف من
            </button>
          </div>
        </div>
        </div>

        <div>
          <div className="mb-1 text-right text-lg font-black text-slate-800">مقصد</div>
          <div className={`-mx-[9px] rounded-2xl border-2 bg-white p-3 shadow-sm transition-all ${activeSearchField === 'destination' ? 'border-[#E9A23B] bg-[#FFF4DF] shadow-[0_4px_16px_rgba(245,166,35,0.12)]' : destinationText ? 'border-amber-200 bg-[#FFF8EA]' : 'border-slate-200 bg-[#FFF8EA]'}`}>
          <div className="flex items-center gap-2">
            <button type="button" onClick={selectHomeDestination} className="flex min-w-0 flex-1 items-center gap-3 text-right">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center text-amber-700"><span className="relative block h-4 w-4 rounded-full border-2 border-current bg-current"><span className="absolute left-1/2 top-1/2 h-[22px] w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-current"/><span className="absolute left-1/2 top-1/2 h-[3px] w-[22px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-current"/><span className="absolute inset-[3px] z-10 rounded-full bg-white"/></span></span>
              <span className="min-w-0 flex-1">
                <span className={`block whitespace-normal break-words text-base font-black text-slate-950`}>{destinationText || 'برای انتخاب مقصد لمس کنید'}</span>
              </span>

            </button>
            <button type="button" onClick={chooseAllDestinations} aria-pressed={destination === '__all__'} className={`home-location-quick-button flex min-h-11 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-black transition-colors ${destination === '__all__' ? 'border-amber-500 bg-amber-100 text-amber-900 shadow-inner' : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-amber-50'}`}>
              <Globe2 className={`h-4 w-4 ${destination === '__all__' ? 'text-amber-800' : 'text-amber-600'}`} aria-hidden="true"/>
              همه شهرها
            </button>
          </div>
        </div>
        </div>

        <button type="button" onClick={runHomeSearch} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#F5A623] px-4 py-3 text-lg font-black text-slate-950 shadow-md shadow-amber-200/60 transition-colors hover:bg-amber-500 active:bg-amber-600">
          <Search className="h-5 w-5" aria-hidden="true"/>
          جستجوی بار
        </button>
      </section>

      <div ref={frequentMenuRef} className="mt-1 w-full shrink-0" dir="rtl">
        <div className="grid min-h-[58px] grid-cols-3 gap-2">
          {frequentRoutesOpen ? frequentRoutes.map(route=><button key={route.from+'-'+route.to} type="button" onClick={()=>{setFrequentRoute({from:route.from,to:route.to});setFrequentRoutesOpen(false);go('frequent-route');}} className="flex min-h-[58px] flex-row items-center justify-center gap-1 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-2 py-2 text-[11px] font-black text-slate-800 shadow-sm active:bg-amber-50">
            <span>{route.from}</span><span className="text-amber-600">&gt;</span><span>{route.to}</span>
          </button>) : <div className="col-span-3 min-h-[58px]" aria-hidden="true"/>}
        </div>
        <div className="mt-2 flex justify-start">
          <button type="button" onClick={()=>setFrequentRoutesOpen(value=>!value)} aria-expanded={frequentRoutesOpen} aria-label="مسیرهای پرتکرار" className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-amber-700 shadow-md transition-transform active:scale-95">
            <Route className="h-5 w-5"/>
          </button>
        </div>
      </div>
    </div>;
  };

  const NearbyResultsPage = () => {
    const nearbyMatchingLoads = sortLoadsByNearbyDistance(loads.filter(l => {
      if (l.status === 'delivered') return false;
      const loadOriginPoint = getLoadOriginCoordinates(l);
      if (nearbyLocationStatus !== 'ready' || !nearbyUserLocation || !loadOriginPoint) return false;
      if (distanceKm(nearbyUserLocation, loadOriginPoint) > 300) return false;
      if (nearbyDestination === '__all__') return true;
      const dl = findCityLocation(l.to);
      if (nearbyDestination === '__province__') return !!dl && dl.provinceId === nearbyDestinationProvince;
      if (nearbyDestination) return l.to === nearbyDestination;
      if (!nearbyDestinationProvince) return true;
      return !!dl && dl.provinceId === nearbyDestinationProvince && (!nearbyDestinationCounty || dl.countyId === nearbyDestinationCounty);
    }));
    const nearbyWithin100 = nearbyMatchingLoads.filter(l => nearbyLoadDistanceKm(l) <= 100);
    const nearbyWithin200 = nearbyMatchingLoads.filter(l => nearbyLoadDistanceKm(l) > 100 && nearbyLoadDistanceKm(l) <= 200);
    const nearbyWithin300 = nearbyMatchingLoads.filter(l => nearbyLoadDistanceKm(l) > 200 && nearbyLoadDistanceKm(l) <= 300);
    const renderLoads = (items:Load[]) => items.map(l=><LoadCard key={l.id} load={l} showNewUserBadge={isFirstNewUserAnnouncement(l)} onOpen={()=>{setSelected(l);go('cargo-detail')}} onOffer={()=>requestOffer(l)}/>);
    return nearbyWithin100.length || nearbyWithin200.length || nearbyWithin300.length ? (
      <div className="space-y-4">
        {nearbyWithin100.length > 0 && <section className="space-y-3">
          <h3 className="text-base font-black text-slate-800">بارهای تا ۱۰۰ کیلومتری شما</h3>
          {renderLoads(nearbyWithin100)}
        </section>}
        {(nearbyWithin200.length > 0 || nearbyWithin300.length > 0) && <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-bold text-amber-900">بارهای زیر بیش از ۱۰۰ کیلومتر از مبدا شما فاصله دارند</div>}
        {nearbyWithin200.length > 0 && <section className="space-y-3">
          <h3 className="text-base font-black text-slate-800">بارهای ۱۰۰ تا ۲۰۰ کیلومتری شما</h3>
          {renderLoads(nearbyWithin200)}
        </section>}
        {nearbyWithin300.length > 0 && <section className="space-y-3">
          <h3 className="text-base font-black text-slate-800">بارهای ۲۰۰ تا ۳۰۰ کیلومتری شما</h3>
          {renderLoads(nearbyWithin300)}
        </section>}
      </div>
    ) : (
      <Card><CardBody><Empty title="بار مرتبط پیدا نشد" text="برای اطراف این مقصد هنوز باری ثبت نشده است."/></CardBody></Card>
    );
  };

  const SearchPage = () => {
    const runSearch = () => {
      const allDestinationsMode = destinationText === 'همه شهرها';
      if (!originText || (!destinationText && !allDestinationsMode)) return notify('لطفاً مبدأ/مقصد را انتخاب کن.');
      if (!origin) setOrigin(originText);
      if (!destination && destinationText && !allDestinationsMode) setDestination(destinationText);
      // Mark this search entry as results without creating a duplicate Home-like step.
      // Back from results returns directly to the previous app page.
      if (shouldUseBrowserHistory()) window.history.replaceState({ bbberahPage: 'search', bbberahGuard: true, bbberahSearchResults: true }, '', '#search-results');
      setSearchSubmitted(true);
    };
    const clearAll = () => {
      setOrigin(''); setOriginText(''); setOriginProvince(''); setOriginCounty('');
      setDestination(''); setDestinationText(''); setDestinationProvince(''); setDestinationCounty('');
      setSearchSubmitted(false);
    };

    if (searchSubmitted) {
      if (origin === '__nearby__') {
        const nearbyWithin100 = filtered.filter(l => nearbyLoadDistanceKm(l) <= 100);
        const nearbyWithin200 = filtered.filter(l => nearbyLoadDistanceKm(l) > 100 && nearbyLoadDistanceKm(l) <= 200);
        const nearbyWithin300 = filtered.filter(l => nearbyLoadDistanceKm(l) > 200 && nearbyLoadDistanceKm(l) <= 300);
        const renderNearbyLoads = (items:Load[]) => items.map(l=><LoadCard key={l.id} load={l} showNewUserBadge={isFirstNewUserAnnouncement(l)} onOpen={()=>{setSelected(l);go('cargo-detail')}} onOffer={()=>requestOffer(l)}/>);
        return nearbyWithin100.length || nearbyWithin200.length || nearbyWithin300.length ? (
          <div className="space-y-4">
            {nearbyWithin100.length > 0 && <section className="space-y-3">
              <h3 className="text-base font-black text-slate-800">بارهای تا ۱۰۰ کیلومتری شما</h3>
              {renderNearbyLoads(nearbyWithin100)}
            </section>}
            {(nearbyWithin200.length > 0 || nearbyWithin300.length > 0) && <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-bold text-amber-900">بارهای زیر بیش از ۱۰۰ کیلومتر از مبدا شما فاصله دارند</div>}
            {nearbyWithin200.length > 0 && <section className="space-y-3">
              <h3 className="text-base font-black text-slate-800">بارهای ۱۰۰ تا ۲۰۰ کیلومتری شما</h3>
              {renderNearbyLoads(nearbyWithin200)}
            </section>}
            {nearbyWithin300.length > 0 && <section className="space-y-3">
              <h3 className="text-base font-black text-slate-800">بارهای ۲۰۰ تا ۳۰۰ کیلومتری شما</h3>
              {renderNearbyLoads(nearbyWithin300)}
            </section>}
          </div>
        ) : (
          <Card><CardBody><Empty title="بار مرتبط پیدا نشد" text="برای اطراف این مقصد هنوز باری ثبت نشده است." action={clearAll}/></CardBody></Card>
        );
      }
      return filtered.length ? (
        <div className="space-y-3">
          {filtered.map(l=>{return <LoadCard key={l.id} load={l} showNewUserBadge={isFirstNewUserAnnouncement(l)} onOpen={()=>{setSelected(l);go('cargo-detail')}} onOffer={()=>requestOffer(l)}/>;})}
        </div>
      ) : (
        <Card><CardBody><Empty title="بار مرتبط پیدا نشد" text="برای این مسیر هنوز باری ثبت نشده است." action={clearAll}/></CardBody></Card>
      );
    }

    return <HomePage/>;
  };

  const FrequentRoutePage = () => {
    const routeLoads = frequentRoute
      ? sortLoadsNewestFirst(loads.filter(l => !l.id.startsWith('s') && l.status !== 'delivered' && l.from === frequentRoute.from && l.to === frequentRoute.to))
      : [];
    return routeLoads.length ? (
      <div className="space-y-3">
        {routeLoads.map(l=>{return <LoadCard key={l.id} load={l} showNewUserBadge={isFirstNewUserAnnouncement(l)} onOpen={()=>{setSelected(l);go('cargo-detail')}} onOffer={()=>requestOffer(l)}/>;})}
      </div>
    ) : (
      <Card><CardBody><Empty title="بار مرتبط پیدا نشد" text="برای این مسیر هنوز باری ثبت نشده است."/></CardBody></Card>
    );
  };

  const LocationSelectPage = ({ mode }: { mode:'origin'|'destination'|'nearby-destination' }) => {
    const isOrigin = mode === 'origin';
    const isNearby = mode === 'nearby-destination';
    const provinceId = isOrigin ? originProvince : isNearby ? nearbyDestinationProvince : destinationProvince;
    const setProvince = isOrigin ? setOriginProvince : isNearby ? setNearbyDestinationProvince : setDestinationProvince;
    const setCounty = isOrigin ? setOriginCounty : isNearby ? setNearbyDestinationCounty : setDestinationCounty;
    const setCity = isOrigin ? setOrigin : isNearby ? setNearbyDestination : setDestination;
    const setText = isOrigin ? setOriginText : isNearby ? setNearbyDestinationText : setDestinationText;
    const [query, setQuery] = useState('');
    const normalizeSearch = (value:string) => value
      .normalize('NFKC')
      .trim()
      .toLocaleLowerCase('fa-IR')
      .replace(/[يى]/g,'ی')
      .replace(/ك/g,'ک')
      .replace(/[ةۀ]/g,'ه')
      .replace(/[إأآ]/g,'ا')
      .replace(/ؤ/g,'و')
      .replace(/[\u200c\u200f\u202a-\u202e]/g,'')
      .replace(/[ًٌٍَُِّْـ]/g,'')
      .replace(/\s+/g,'');
    const normalized = normalizeSearch(query).replace(/^شهرستان/, '');
    const visibleProvinces = iranLocations
      .filter(p => !normalized || normalizeSearch(p.name).includes(normalized))
      .sort((a,b) => a.name.localeCompare(b.name, 'fa'));
    const allDestinationCities = iranLocations.flatMap(p => p.counties.flatMap(c => c.cities.map(city => ({ city, countyId:String(c.id), countyName:c.name, provinceId:String(p.id), provinceName:p.name }))));
    const sourceCities = allDestinationCities;
    const filteredCities = sourceCities
      .filter(x => !normalized || normalizeSearch(x.city).slice(0, normalized.length) === normalized)
      .sort((a,b) => {
        const aExact = normalizeSearch(a.city) === normalized ? 0 : 1;
        const bExact = normalizeSearch(b.city) === normalized ? 0 : 1;
        return aExact - bExact;
      });
    const filteredCounties = iranLocations.flatMap(p => p.counties
      .filter(c => (!normalized || !provinceId || String(p.id) === provinceId) && (!normalized || normalizeSearch(c.name).startsWith(normalized)))
      .map(c => ({ countyId:String(c.id), countyName:c.name, provinceId:String(p.id), provinceName:p.name, cities:c.cities }))
    );
    const [cityLimit, setCityLimit] = useState(120);
    const visibleCities = filteredCities.slice(0, cityLimit);

    const openAllDestinationCities = () => {
      if (isNearby) {
        setNearbyDestinationProvince(''); setNearbyDestinationCounty(''); setNearbyDestination('__all__'); setNearbyDestinationText('همه شهرها');
        setQuery(''); setCityLimit(120); go('nearby-results');
      } else {
        setDestinationProvince(''); setDestinationCounty(''); setDestination('__all__'); setDestinationText('همه شهرها');
        setQuery(''); setCityLimit(120); setSearchSubmitted(false); replacePage('search');
      }
    };
    const chooseProvince = (id:string) => {
      const province = iranLocations.find(p => String(p.id) === id);
      setProvince(id); setCounty(''); setCity(''); setText(province?.name || ''); setQuery(''); setCityLimit(120);
      if (isOrigin) {
        setOriginProvince(id);
        setOriginCounty('');
        setOrigin('__province__');
        setOriginText(province?.name || '');
        setSearchSubmitted(false);
        setActiveSearchField('destination');
        replacePage(locationReturnPage);
      } else if (isNearby) {
        setNearbyDestinationProvince(id);
        setNearbyDestinationCounty('');
        setNearbyDestination('__province__');
        setNearbyDestinationText(province?.name || '');
        go('nearby-results');
      } else {
        setDestinationProvince(id);
        setDestinationCounty('');
        setDestination('__province__');
        setDestinationText(province?.name || '');
        setSearchSubmitted(false);
        setActiveSearchField('destination');
        replacePage(locationReturnPage);
      }
    };
    const chooseCounty = (provinceId:string, countyId:string) => {
      setProvince(provinceId); setCounty(countyId); setCity(''); setText('');
      setQuery(''); setCityLimit(120);
    };
    const chooseCity = (city:string, countyId:string) => {
      const location = allDestinationCities.find(x => x.city === city && x.countyId === countyId);
      const provinceIdForCity = location?.provinceId || provinceId;
      if (isOrigin) {
        setOriginProvince(provinceIdForCity || '');
        setOriginCounty(countyId);
        setOrigin(city);
        setOriginText(city);
        setSearchSubmitted(false);
        setActiveSearchField('destination');
        replacePage(locationReturnPage);
      } else if (isNearby) {
        setNearbyDestinationProvince(provinceIdForCity || '');
        setNearbyDestinationCounty(countyId);
        setNearbyDestination(city);
        setNearbyDestinationText(city);
        setQuery('');
        setCityLimit(120);
        go('nearby-results');
      } else {
        setDestinationProvince(provinceIdForCity || '');
        setDestinationCounty(countyId);
        setDestination(city);
        setDestinationText(city);
        setQuery('');
        setCityLimit(120);
        setSearchSubmitted(false);
        setActiveSearchField('destination');
        replacePage(locationReturnPage);
      }
    };
    const chooseNearby = () => {
      if (!isOrigin) return;
      setOriginProvince('');
      setOriginCounty('');
      setOrigin('__nearby__');
      setOriginText('اطراف من');
      requestNearbyLocation();
      setSearchSubmitted(false);
      setActiveSearchField('destination');
      // Replace the selector entry instead of going back: popstate would clear the nearby origin.
      replacePage(locationReturnPage);
    };

    return <div className="space-y-4">
      <Card><CardBody className="p-4">
        <div className="flex items-center gap-3 mb-4">
          <button type="button" onClick={()=>{ if (isOrigin) { if(locationReturnPage==='home') goHome(); else replacePage('search'); } else if (isNearby) { setNearbyDestination(''); setNearbyDestinationText(''); setNearbyDestinationProvince(''); setNearbyDestinationCounty(''); goHome(); } else { setDestination(''); setDestinationText(''); setDestinationProvince(''); setDestinationCounty(''); if(locationReturnPage==='home') goHome(); else replacePage('search'); } }} className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center"><ArrowLeft className="w-5 h-5"/></button>
          <div><h2 className="font-black text-lg">{isOrigin ? 'مبدأ را انتخاب کنید' : 'مقصد را انتخاب کنید'}</h2></div>
        </div>
        <div className="relative">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
          <input value={query} onChange={e=>{const value=e.target.value; setQuery(value); if(isNearby){ const q=normalizeSearch(value).replace(/^شهرستان/,''); if(q){ const exactProvince=iranLocations.find(p=>normalizeSearch(p.name)===q); if(exactProvince){ chooseProvince(String(exactProvince.id)); return; } const exactCity=allDestinationCities.find(x=>normalizeSearch(x.city)===q); if(exactCity){ chooseCity(exactCity.city, exactCity.countyId); return; } } }}} placeholder={isOrigin ? 'مثال تهران' : 'مثال یزد'} className="w-full rounded-lg border-2 border-gray-400 bg-white pr-11 pl-4 py-4 outline-none focus:border-primary-700"/>
        </div>
        {isOrigin && <button type="button" onClick={chooseNearby} className="w-full mt-3 rounded-lg bg-primary-100 text-primary-900 border border-primary-200 p-4 flex items-center justify-center gap-2 font-black active:scale-[0.99]">
          <Navigation className="w-5 h-5" />
          اطراف من
        </button>}
        {!isOrigin && <button type="button" onClick={openAllDestinationCities} className="w-full mt-3 rounded-lg bg-primary-100 text-primary-900 border border-primary-200 p-4 flex items-center justify-center gap-2 font-black active:scale-[0.99]">
          <Globe2 className="w-5 h-5" />
          همه شهرها
        </button>}
        {!normalized && <div className="mt-5">
          <div className="space-y-2 max-h-[52vh] overflow-auto">{visibleProvinces.map(p=><button type="button" key={p.id} onClick={()=>chooseProvince(String(p.id))} className="w-full rounded-xl bg-gray-50 hover:bg-primary-50 p-3.5 flex items-center justify-between text-right"><span className="font-bold">{p.name}</span><MapPin className="w-4 h-4 text-black shrink-0" aria-hidden="true"/></button>)}</div>
        </div>}
        {normalized && <div className="mt-5">
          <div className="space-y-2 max-h-[52vh] overflow-auto">
            {visibleProvinces.map(p=><button type="button" key={"province-search-" + p.id} onClick={()=>chooseProvince(String(p.id))} className="w-full rounded-xl bg-gray-50 hover:bg-primary-50 p-3.5 flex items-center justify-between text-right"><span className="font-bold">{p.name}</span><MapPin className="w-4 h-4 text-black shrink-0" aria-hidden="true"/></button>)}
            {filteredCities.map(x=><button type="button" key={'city-' + x.countyId + '-' + x.city} onClick={()=>chooseCity(x.city,x.countyId)} className="w-full rounded-xl bg-gray-50 hover:bg-primary-50 p-3.5 flex items-center justify-between text-right"><span><b className="block text-base font-black leading-7">{x.city}</b><span className="block text-xs font-bold text-gray-400 mt-0.5">شهرستان {x.countyName}</span><span className="block text-[11px] font-bold text-gray-400 mt-0.5">استان {x.provinceName}</span></span><span className="text-[11px] text-gray-400">انتخاب شهر</span></button>)}
            {filteredCounties.map(x=><button type="button" key={'county-' + x.provinceId + '-' + x.countyId} onClick={()=>chooseCounty(x.provinceId,x.countyId)} className="w-full rounded-xl bg-primary-50 border border-primary-100 p-3.5 flex items-center justify-between text-right">
              <span><b className="block text-base font-black leading-7">شهرستان {x.countyName}</b><span className="block text-[11px] font-bold text-gray-400 mt-0.5">استان {x.provinceName}</span><span className="block text-[11px] font-bold text-primary-700 mt-1">{fa(x.cities.length)} شهر — انتخاب شهرستان</span></span><ChevronLeft className="w-4 h-4 text-primary-400"/>
            </button>)}
            {!visibleProvinces.length && !filteredCounties.length && !filteredCities.length && <Empty title="نتیجه‌ای پیدا نشد" text="نام شهر یا شهرستان را تغییر دهید."/>}
          </div>
        </div>}
      </CardBody></Card>
    </div>;
  };
  const AllDestinationCitiesPage = () => {
    const [query, setQuery] = useState('');
    const normalizeSearch = (value:string) => value.normalize('NFKC').trim().toLocaleLowerCase('fa-IR')
      .replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[ةۀ]/g,'ه').replace(/[إأآ]/g,'ا').replace(/ؤ/g,'و')
      .replace(/[\u200c\u200f\u202a-\u202e]/g,'').replace(/[ًٌٍَُِّْـ]/g,'').replace(/\s+/g,'');
    const normalized = normalizeSearch(query).replace(/^شهرستان/,'');
    const matches = (value:string) => !normalized || normalizeSearch(value).includes(normalized);
    const chooseCity = (city:string, countyId:string, provinceId:string) => {
      setDestinationProvince(provinceId); setDestinationCounty(countyId);
      setDestination(city); setDestinationText(city); setSearchSubmitted(false); setActiveSearchField('destination'); replacePage(locationReturnPage);
    };
    const totalCities = iranLocations.reduce((sum,p)=>sum+p.counties.reduce((n,c)=>n+c.cities.length,0),0);
    return <div className="space-y-4">
      <Card><CardBody className="p-4">
        <div className="flex items-center gap-3 mb-4">
          <button type="button" onClick={()=>{setDestination('');setDestinationText('');setDestinationProvince('');setDestinationCounty('');setSearchSubmitted(false); if(locationReturnPage==='home') goHome(); else replacePage('search');}} className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center"><ArrowLeft className="w-5 h-5"/></button>
          <div><h2 className="font-black text-lg">همه شهرها</h2><p className="text-xs text-gray-400 mt-1">{fa(iranLocations.length)} استان و {fa(totalCities)} شهر ایران</p></div>
        </div>
        <div className="relative">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
          <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="جستجو در همه استان‌ها و شهرها" className="w-full rounded-lg border-2 border-gray-400 bg-white pr-11 pl-4 py-4 outline-none focus:border-primary-700"/>
        </div>
        <div className="mt-5 space-y-3 max-h-[68vh] overflow-auto">
          {iranLocations.map(province => {
            const provinceMatches = matches(province.name);
            const counties = province.counties.map(county => ({...county,cities:county.cities.filter(city => provinceMatches || matches(county.name) || matches(city))})).filter(county => provinceMatches || matches(county.name) || county.cities.length);
            if (normalized && !provinceMatches && !counties.length) return null;
            return <div key={province.id} className="rounded-lg border border-gray-100 bg-gray-50 overflow-hidden">
              <div className="px-4 py-3 bg-primary-50 border-b border-primary-100"><b className="block text-base font-black">{province.name}</b><span className="text-[11px] text-gray-500">{fa(province.counties.length)} شهرستان</span></div>
              <div className="p-2 space-y-2">{counties.map(county => <div key={county.id} className="rounded-xl bg-white border border-gray-100">
                <div className="px-3 py-2 border-b border-gray-50"><b className="text-sm">شهرستان {county.name}</b></div>
                <div className="p-2 grid grid-cols-1 gap-1.5">{county.cities.map(city => <button type="button" key={String(county.id)+'-'+city} onClick={()=>chooseCity(city,String(county.id),String(province.id))} className="w-full rounded-lg bg-gray-50 hover:bg-primary-50 px-3 py-2.5 flex items-center justify-between text-right"><span className="font-bold text-sm">{city}</span><span className="text-[10px] text-gray-400">انتخاب</span></button>)}</div>
              </div>)}</div>
            </div>;
          })}
          {normalized && !iranLocations.some(p => matches(p.name) || p.counties.some(c => matches(c.name) || c.cities.some(city=>matches(city)))) && <Empty title="نتیجه‌ای پیدا نشد" text="نام استان، شهرستان یا شهر را تغییر دهید."/>}
        </div>
      </CardBody></Card>
    </div>;
  };

const ProfilePage = () => <div className="space-y-3">
    <Card><CardBody className="p-5 space-y-4">
      <div className="flex items-center justify-between py-2 border-b border-gray-100"><span className="text-sm font-bold text-gray-500">نام و نام خانوادگی</span><b className="text-sm">{profile?.full_name || 'ثبت نشده'}</b></div>
      <div className="flex items-center justify-between py-2 border-b border-gray-100"><span className="text-sm font-bold text-gray-500">کد ملی</span><b className="text-sm">{(profile as any)?.national_id || 'ثبت نشده'}</b></div>
      <div className="flex items-center justify-between py-2 border-b border-gray-100"><span className="text-sm font-bold text-gray-500">موبایل</span><b className="text-sm" dir="ltr">{profile?.phone || 'ثبت نشده'}</b></div>
      <button type="button" onClick={()=>go('verification')} className="w-full flex items-center justify-between py-2 border-b border-gray-100 text-right">
        <span className="text-sm font-bold text-gray-500">احراز هویت</span>
        <span className={identityVerified ? 'text-sm font-black text-emerald-600' : identityRejected ? 'text-sm font-black text-red-600' : identityPending ? 'text-sm font-black text-orange-600' : 'text-sm font-black text-gray-500'}>{identityVerified ? '✓ تایید شده' : identityRejected ? 'عدم تایید' : identityPending ? 'در انتظار تایید' : 'ارسال مدارک'}</span>
      </button>
      <div className="flex items-center justify-between py-2"><span className="text-sm font-bold text-gray-500">شماره هوشمند راننده</span><b className="text-sm">{(profile as any)?.driver_smart_number || 'ثبت نشده'}</b></div>
    </CardBody></Card>
  </div>;

  const normalizeNationalId = (value:string) => value.split('').map(ch => { const i='۰۱۲۳۴۵۶۷۸۹'.indexOf(ch); return i>=0 ? String(i) : ch; }).filter(ch => ch>='0' && ch<='9').join('').slice(0,10);
  const isValidIranianNationalId = (value:string) => {
    if (!/^\d{10}$/.test(value) || /^(\d)\1{9}$/.test(value)) return false;
    const sum = value.slice(0, 9).split('').reduce((total, digit, index) => total + Number(digit) * (10 - index), 0);
    const remainder = sum % 11;
    const checkDigit = Number(value[9]);
    return remainder < 2 ? checkDigit === remainder : checkDigit === 11 - remainder;
  };

  const VerificationPage = () => {
    const [verificationStep, setVerificationStep] = useState<1 | 2 | 3>(1);
    const [nationalId, setNationalId] = useState('');
    const [licensePhoto, setLicensePhoto] = useState<File | null>(null);
    const [licenseFacePhoto, setLicenseFacePhoto] = useState<File | null>(null);
    const [picker, setPicker] = useState<'license' | 'face' | null>(null);
    useEffect(() => {
      if (!picker) return;
      return registerBackHandler(() => { setPicker(null); return true; }, 150);
    }, [picker]);

    const chooseSource = (source: 'gallery' | 'camera') => {
      const input = document.getElementById(`verification-${picker}-${source}`) as HTMLInputElement | null;
      setPicker(null);
      input?.click();
    };

    const submitNationalId = () => {
      if (nationalId.length !== 10) return notify('لطفاً کد ملی ۱۰ رقمی خود را وارد کنید.');
      if (!isValidIranianNationalId(nationalId)) return notify('کد ملی واردشده از نظر ساختار معتبر نیست.');
      setVerificationStep(2);
    };

    const submitLicense = () => {
      if (!licensePhoto) return notify('لطفاً تصویر مدرک شناسایی را انتخاب کنید.');
      setVerificationStep(3);
    };

    const submitVerification = () => {
      if (!licensePhoto) return notify('لطفاً تصویر مدرک شناسایی را انتخاب کنید.');
      if (!licenseFacePhoto) return notify('لطفاً تصویر سلفی خود را انتخاب کنید.');
      if (!profile?.id) return notify('ابتدا وارد حساب کاربری شوید.');
      setIdentityStatus('pending');
      setNationalId('');
      notify('وضعیت در نسخه آزمایشی ثبت شد؛ تصاویر و کد ملی به سرور ارسال نشده‌اند و بررسی واقعی نیازمند اتصال امن سرور است.');
      go('account');
    };

    const sourceInputs = (type: 'license' | 'face') => (
      <>
        <input id={`verification-${type}-gallery`} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e => {
          const file = e.target.files?.[0] || null;
          if (file && file.size > 10 * 1024 * 1024) { notify('حجم هر تصویر باید حداکثر ۱۰ مگابایت باشد.'); e.currentTarget.value = ''; return; }
          if (file && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { notify('فقط تصویر JPG، PNG یا WebP قابل انتخاب است.'); e.currentTarget.value = ''; return; }
          if (type === 'license') setLicensePhoto(file); else setLicenseFacePhoto(file);
        }}/>
        <input id={`verification-${type}-camera`} type="file" accept="image/jpeg,image/png,image/webp" capture={type === 'face' ? 'user' : 'environment'} className="hidden" onChange={e => {
          const file = e.target.files?.[0] || null;
          if (file && file.size > 10 * 1024 * 1024) { notify('حجم هر تصویر باید حداکثر ۱۰ مگابایت باشد.'); e.currentTarget.value = ''; return; }
          if (file && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { notify('فقط تصویر JPG، PNG یا WebP قابل انتخاب است.'); e.currentTarget.value = ''; return; }
          if (type === 'license') setLicensePhoto(file); else setLicenseFacePhoto(file);
        }}/>
      </>
    );

    const pickerMenu = picker && <div className="fixed inset-0 z-[80] bg-black/40 flex items-end justify-center" onClick={() => setPicker(null)}>
      <div className="w-full max-w-lg rounded-t-3xl bg-white p-5 shadow-2xl" onClick={e => e.stopPropagation()}>
        <h3 className="font-black text-lg mb-4">انتخاب تصویر</h3>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" className="rounded-lg border border-gray-200 p-4 text-center font-black" onClick={() => chooseSource('gallery')}>از گالری</button>
          <button type="button" className="rounded-lg border border-gray-200 p-4 text-center font-black" onClick={() => chooseSource('camera')}>از دوربین</button>
        </div>
      </div>
    </div>;

    if (identityVerified) return <Card><CardBody className="p-5 text-center"><CheckCircle2 className="w-12 h-12 mx-auto text-emerald-500"/><h3 className="font-black text-lg mt-3 text-emerald-700">احراز هویت تایید شده</h3><p className="text-sm text-gray-500 mt-2">مدارک هویتی شما تایید شده است.</p></CardBody></Card>;

    if (identityVerified) return <Card><CardBody className="p-5 text-center"><CheckCircle2 className="w-12 h-12 mx-auto text-emerald-500"/><h3 className="font-black text-lg mt-3 text-emerald-700">احراز هویت تایید شده</h3><p className="text-sm text-gray-500 mt-2">مدارک هویتی شما تایید شده است.</p></CardBody></Card>;

    if (identityRejected) return <Card><CardBody className="p-5 text-center space-y-4"><div className="w-14 h-14 mx-auto rounded-full bg-red-50 flex items-center justify-center"><XCircle className="w-8 h-8 text-red-500"/></div><h3 className="font-black text-lg text-red-600">مدارک نیازمند اصلاح است</h3><p className="text-sm text-gray-500 leading-7">در صورت دریافت نتیجه بررسی واقعی، توضیح مدیر در این بخش نمایش داده می‌شود. در نمونه فعلی تأیید یا رد واقعی فعال نیست.</p><div className="rounded-lg bg-red-50 border border-red-100 p-4 text-right space-y-2"><div className="text-sm font-black text-red-700">نتیجه بررسی</div><div className="text-sm text-gray-600 leading-7">برای اصلاح اطلاعات، دوباره فرم را باز کنید.</div></div><Button size="full" onClick={() => { setIdentityStatus('unverified'); setVerificationStep(1); }} className="!bg-emerald-600 hover:!bg-emerald-700 !text-white !border-emerald-600">اصلاح و ارسال مجدد</Button></CardBody></Card>;

    if (identityPending) return <Card><CardBody className="p-5 text-center space-y-3"><Clock3 className="w-12 h-12 mx-auto text-orange-500"/><h3 className="font-black text-lg text-orange-600">وضعیت آزمایشی: در انتظار بررسی</h3><p className="text-sm text-gray-500 leading-7">وضعیت این درخواست فقط در مرورگر ذخیره شده است. تصاویر و کد ملی به سرور ارسال نشده‌اند؛ بنابراین مدیر هنوز پرونده‌ای برای بررسی دریافت نکرده است.</p><div className="rounded-lg bg-orange-50 border border-orange-100 p-4 text-sm font-bold text-orange-700">برای فعال‌شدن بررسی واقعی، باید ورود امن، فضای خصوصی مدارک و اتصال سمت سرور تکمیل شود.</div><Button size="full" variant="outline" onClick={() => { setIdentityStatus('unverified'); setVerificationStep(1); }}>بازگشت به فرم آزمایشی</Button></CardBody></Card>;

    if (verificationStep === 1) return <div className="space-y-4">
      <Card><CardBody className="p-5 space-y-4">
        <div className="flex items-center justify-between"><h2 className="text-lg font-black">کد ملی خود را وارد کنید</h2><button type="button" onClick={()=>go("account")} className="w-9 h-9 rounded-xl border border-gray-200 flex items-center justify-center text-gray-600" aria-label="بازگشت"><ArrowRight className="w-5 h-5"/></button></div>
        <div>
          <input value={nationalId} onChange={e => setNationalId(normalizeNationalId(e.target.value))} inputMode="numeric" maxLength={10} placeholder="کد ملی" className="w-full rounded-lg border border-gray-200 px-4 py-4 text-base font-black outline-none focus:border-primary-500" dir="ltr"/>
        </div>
        <div className="rounded-lg border border-primary-200 bg-primary-50 p-4 text-sm font-bold text-primary-800 leading-7">
          در نسخه آزمایشی، فایل‌ها و کد ملی به سرور ارسال یا ذخیره نمی‌شوند. پیش از انتشار عمومی باید اتصال امن به فضای خصوصی مدارک و بررسی دستی مدیر فعال شود. مدارک هویتی نباید در localStorage یا لاگ‌ها ذخیره شوند.
        </div>
        <Button size="full" onClick={submitNationalId} disabled={nationalId.length !== 10} className={nationalId.length === 10 ? '!bg-emerald-600 hover:!bg-emerald-700 !text-white !border-emerald-600' : '!bg-gray-300 !text-gray-500 !border-gray-300'}>ارسال</Button>
      </CardBody></Card>
    </div>;

    if (verificationStep === 2) return <div className="space-y-4">
      <Card><CardBody className="p-5 space-y-4">
        <div className="flex items-center justify-between"><h2 className="text-lg font-black">تصویر مدرک شناسایی</h2><button type="button" onClick={()=>setVerificationStep(1)} className="w-9 h-9 rounded-xl border border-gray-200 flex items-center justify-center text-gray-600" aria-label="بازگشت"><ArrowRight className="w-5 h-5"/></button></div>
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="h-32 rounded-xl border border-dashed border-gray-300 bg-white flex items-center justify-center text-sm font-black text-gray-400">نمونه تصویر مدرک شناسایی</div>
          <p className="text-xs font-bold text-gray-500 mt-3 text-center">کارت ملی یا مدرک شناسایی عکس‌دار را واضح و بدون بازتاب نور ثبت کنید.</p>
        </div>
        <button type="button" onClick={() => setPicker('license')} className="w-full rounded-lg border-2 border-primary-200 bg-primary-50 p-5 text-center font-black text-primary-700">
          {licensePhoto ? <img src={URL.createObjectURL(licensePhoto)} alt="تصویر مدرک شناسایی" className="w-full h-48 object-contain rounded-xl" /> : <span>انتخاب تصویر</span>}
        </button>
        {sourceInputs('license')}
        {licensePhoto && <button type="button" onClick={() => setPicker('license')} className="w-full rounded-lg border border-gray-200 bg-white p-3 text-sm font-black text-gray-700">تغییر تصویر</button>}
        <Button size="full" onClick={submitLicense} disabled={!licensePhoto}>بعدی</Button>
      </CardBody></Card>
      {pickerMenu}
    </div>;

    return <div className="space-y-4">
      <Card><CardBody className="p-5 space-y-4">
        <div className="flex items-center justify-between"><h2 className="text-lg font-black">عکس چهره (سلفی)</h2><button type="button" onClick={()=>setVerificationStep(2)} className="w-9 h-9 rounded-xl border border-gray-200 flex items-center justify-center text-gray-600" aria-label="بازگشت"><ArrowRight className="w-5 h-5"/></button></div>
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="h-32 rounded-xl border border-dashed border-gray-300 bg-white flex items-center justify-center text-sm font-black text-gray-400">نمونه عکس سلفی</div>
          <p className="text-xs font-bold text-gray-500 mt-3 text-center">چهره کامل، روبه‌دوربین، با نور مناسب و بدون فیلتر؛ مدرک را در مرحله قبل جداگانه ثبت کنید.</p>
        </div>
        <button type="button" onClick={() => setPicker('face')} className="w-full rounded-lg border-2 border-primary-200 bg-primary-50 p-5 text-center font-black text-primary-700">
          {licenseFacePhoto ? <img src={URL.createObjectURL(licenseFacePhoto)} alt="چهره همراه گواهینامه" className="w-full h-48 object-contain rounded-xl" /> : <span>انتخاب تصویر</span>}
        </button>
        {sourceInputs('face')}
        {licenseFacePhoto && <button type="button" onClick={() => setPicker('face')} className="w-full rounded-lg border border-gray-200 bg-white p-3 text-sm font-black text-gray-700">تغییر تصویر</button>}
        <Button size="full" onClick={submitVerification} disabled={!licensePhoto || !licenseFacePhoto}>ثبت درخواست آزمایشی</Button>
      </CardBody></Card>
      {pickerMenu}
    </div>;
  };

  const requireIdentityForContact = (load: Load) => {
    if (identityVerified) return true;
    setSelected(load);
    setShowIdentityGate(true);
    return false;
  };

  const VerificationIntroPage = () => <div className="space-y-4">
    <Card><CardBody className="p-5 space-y-4">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary-700"><ShieldCheck className="h-9 w-9"/></div>
      <h2 className="text-center text-xl font-black">چرا احراز هویت ضروری است؟</h2>
      <p className="text-sm leading-7 text-gray-600">لوجیران راننده‌ها و صاحبان بار را به هم متصل می‌کند. تأیید هویت به اعتماد متقابل کمک می‌کند و امکان پیگیری مسئولانه‌تر تعامل‌ها را فراهم می‌سازد.</p>
      <div className="space-y-3">
        {[
          ['اعتماد بیشتر','اطمینان بهتر از هویت طرف‌های معامله و کاهش حساب‌های جعلی.'],
          ['امنیت ارتباط','محدودشدن تماس‌های داخل برنامه به حساب‌هایی که هویتشان بررسی شده است.'],
          ['مسئولیت‌پذیری','امکان بررسی و پیگیری درخواست‌ها در صورت بروز اختلاف.'],
          ['حفاظت از اطلاعات','مدارک فقط برای بررسی هویت استفاده می‌شوند و نباید عمومی باشند.'],
        ].map(([heading, body]) => <div key={heading} className="flex gap-3 rounded-xl border border-gray-100 p-3"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"/><div><b className="block text-sm">{heading}</b><p className="mt-1 text-xs leading-6 text-gray-500">{body}</p></div></div>)}
      </div>
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-6 text-amber-900">در نسخه آزمایشی فعلی، فرم فقط برای نمایش فرایند آماده است؛ مدارک به سرور ارسال نمی‌شوند و تأیید واقعی تا اتصال امن بک‌اند فعال نیست.</div>
      <Button size="full" onClick={() => go('verification')}>ادامه</Button>
      <button type="button" onClick={() => goHome()} className="w-full rounded-xl border border-gray-200 py-3 text-sm font-bold text-gray-600">فعلاً بازگشت</button>
    </CardBody></Card>
  </div>;

  const DetailPage = () => selected ? (() => {
    const publisherPhone = String(selected.phone || '').replace(/[^0-9]/g, '');
    const publisherLoads = sortLoadsNewestFirst(loads.filter(load =>
      load.id !== selected.id && load.status === 'open' && publisherPhone &&
      String(load.phone || '').replace(/[^0-9]/g, '') === publisherPhone
    ));
    const destinationLoads = sortLoadsNewestFirst(loads.filter(load =>
      load.id !== selected.id && load.status === 'open' && load.from === selected.to
    ));
    const detailRows = [
      { icon:Package, value:selected.type },
      { icon:WeightIcon, value:selected.weight ? `${fa(selected.weight)} کیلوگرم` : 'تناژ آزاد' },
      { icon:Truck, value:selected.vehicle },
    ];
    const publisherTypes = [...new Set(publisherLoads.map(load=>load.type))];
    const publisherSummary = publisherLoads.length
      ? `${fa(publisherLoads.length)} بار فعال · ${publisherTypes.slice(0,2).join('، ')}${publisherTypes.length>2?' و موارد دیگر':''}`
      : 'این اعلام کننده بار دیگری ثبت نکرده است';
    return <div className="space-y-3 pb-32">
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-[minmax(0,1fr)_6.5rem_minmax(0,1fr)] items-center gap-2" dir="rtl">
          <div className="min-w-0 text-center">
            <div className="mb-1 flex h-6 items-center justify-center" aria-label="مبدأ">
              <span className="relative block h-4 w-4 rounded-full border-2 border-[#FB9817] bg-[#FB9817]" aria-hidden="true"><span className="absolute inset-[3px] z-10 rounded-full bg-white"/></span>
            </div>
            <b className="block truncate text-xl font-black text-black">{selected.from}</b>
            <span className="mt-1 block truncate text-xs font-bold text-black">استان {cityProvinceName(selected.from)}</span>
          </div>
          <div className="flex min-w-0 flex-col items-center gap-1">
            <svg className="h-5 w-full text-[#FB9817]" viewBox="0 0 144 20" fill="none" aria-hidden="true">
              <path d="M142 10H8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="2 3"/>
              <path d="M8 10L14 5M8 10L14 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {Number.isFinite(selected.routeDistance) && selected.routeDistance >= 0 && <span className="whitespace-nowrap text-xs font-black text-black">{fa(selected.routeDistance)} کیلومتر</span>}
          </div>
          <div className="min-w-0 text-center">
            <MapPin className="mx-auto mb-1 h-5 w-5 text-[#FB9817]"/>
            <b className="block truncate text-xl font-black text-black">{selected.to}</b>
            <span className="mt-1 block truncate text-xs font-bold text-black">استان {cityProvinceName(selected.to)}</span>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-100 pt-3" dir="rtl">
          <span className="inline-flex items-center gap-2 text-sm font-black text-black"><CreditCard className="h-5 w-5 text-[#FB9817]"/> کرایه</span>
          <b className="block whitespace-nowrap text-2xl font-black leading-8 text-gray-950">{money(selected.price)} <span className="text-lg font-black">تومان{selected.priceMode === 'تنی' ? ' / تن' : ''}</span></b>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="grid grid-cols-3 gap-2" dir="rtl">
          {detailRows.map(({icon:Icon,value},index)=><div key={index} className="flex min-w-0 flex-col items-center gap-1.5 text-center">
            <Icon className="h-5 w-5 shrink-0 text-[#FB9817]"/>
            <b className="w-full break-words text-sm font-black text-black">{value}</b>
          </div>)}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-start gap-3" dir="rtl">
          <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[#FB9817]"/>
          <div className="min-w-0">
            <p className="whitespace-pre-wrap text-sm font-medium leading-7 text-black">{selected.description || 'توضیحی ثبت نشده است.'}</p>
          </div>
        </div>
      </section>

      <button type="button" onClick={()=>{if(publisherLoads.length)go('publisher-loads');}} disabled={!publisherLoads.length} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-right shadow-sm disabled:cursor-default" dir="rtl">
        <span className="flex min-w-0 items-center gap-2"><User className="h-5 w-5 shrink-0 text-[#FB9817]"/><span className="min-w-0"><b className="block text-sm font-black text-black">بارهای دیگر این اعلام‌کننده</b><span className="mt-1 block truncate text-xs font-medium text-black">{publisherSummary}</span></span></span>
        {publisherLoads.length>0 && <ChevronLeft className="h-5 w-5 shrink-0 text-[#FB9817]"/>}
      </button>

      <button type="button" onClick={()=>go('destination-loads')} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-right shadow-sm" dir="rtl">
        <span className="flex min-w-0 items-center gap-2"><Navigation className="h-5 w-5 shrink-0 text-[#FB9817]"/><b className="block text-sm font-black text-black">بارهای مقصد</b></span>
        <ChevronLeft className="h-5 w-5 shrink-0 text-[#FB9817]"/>
      </button>

      <section className="rounded-2xl border border-red-300 bg-red-50 p-3">
        <div className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#FB9817]"/>
          <p className="text-sm font-black leading-6 text-[#D00016]">لوجیران مسئولیتی در مورد تعیین کرایه و پرداخت آن ندارد.</p>
        </div>
        <button type="button" onClick={()=>setSafetyInfoOpen(true)} className="mt-2 inline-flex items-center gap-1 text-sm font-black text-black underline underline-offset-4">بیشتر بدانید <ChevronDown className="h-4 w-4 text-[#FB9817]"/></button>
      </section>

      <div className="w-full space-y-2">
        <button type="button" onClick={()=>{if(requireIdentityForContact(selected)) window.location.href=`tel:${selected.phone}`;}} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#F5A623] px-4 py-3 text-lg font-black text-slate-950 shadow-md shadow-amber-200/60 transition-colors hover:bg-amber-500 active:bg-amber-600">
          <PhoneCall className="h-5 w-5" aria-hidden="true"/> تماس
        </button>
        <button type="button" disabled={selected.acceptOffers !== true} onClick={()=>requestOffer(selected)} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#032E5C] px-4 py-3 text-lg font-black text-white shadow-md transition-colors hover:bg-[#064078] active:bg-[#021F3D] disabled:cursor-not-allowed disabled:opacity-50">
          <svg className="h-5 w-5 text-[#FB9817]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3.5" y="5" width="17" height="14" rx="3" stroke="currentColor" strokeWidth="1.8"/>
            <circle cx="8" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="16" cy="12" r="1" fill="currentColor"/>
          </svg>
          پیشنهاد قیمت
        </button>
      </div>

      {safetyInfoOpen && <div className="fixed inset-0 z-[60] bg-black/50" onMouseDown={event=>{if(event.target===event.currentTarget)setSafetyInfoOpen(false);}}>
        <section dir="rtl" role="dialog" aria-modal="true" aria-labelledby="cargo-safety-title" className="absolute inset-x-0 mx-auto flex max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl" style={{bottom:'calc(72px + env(safe-area-inset-bottom))',maxHeight:'calc(100dvh - 8rem)'}}>
          <div className="shrink-0 border-b border-slate-100 px-5 pb-3 pt-4">
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-slate-200"/>
            <div className="flex items-center justify-between gap-3">
              <h3 id="cargo-safety-title" className="text-lg font-black text-black">نکات مهم و امنیت حمل</h3>
              <button type="button" onClick={()=>setSafetyInfoOpen(false)} aria-label="بستن" className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-[#FB9817]"><X className="h-5 w-5"/></button>
            </div>
          </div>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4 pb-6 text-sm leading-7 text-black">
            <div className="rounded-xl border border-red-300 bg-red-50 p-3 font-black text-[#D00016]">لوجیران مسئولیتی در مورد تعیین کرایه و پرداخت آن ندارد. مبلغ، زمان و شیوه پرداخت را پیش از شروع حمل مستقیماً با صاحب بار توافق کنید.</div>
            {[
              ['ShieldCheck','هویت طرف مقابل را بررسی کنید','پیش از توافق، اطلاعات تماس و هویت صاحب بار یا نماینده او را بررسی کنید. کدهای یک‌بارمصرف و اطلاعات ورود حساب خود را در اختیار دیگران نگذارید.'],
              ['Package','مشخصات محموله را تطبیق دهید','نوع کالا، وزن واقعی، بسته‌بندی، تعداد، شرایط نگهداری و مجازبودن حمل محموله را پیش از بارگیری بررسی کنید.'],
              ['MapPin','مبدأ، مقصد و زمان‌بندی را قطعی کنید','نشانی دقیق بارگیری و تخلیه، مسئول تحویل، ساعت حضور، هزینه‌های جانبی و شرایط توقف یا معطلی را روشن کنید.'],
              ['CircleDollarSign','کرایه و پرداخت را شفاف کنید','مبلغ نهایی، واحد کرایه، پیش‌پرداخت احتمالی، زمان تسویه و مدارک پرداخت را مستقیم و مکتوب با طرف معامله مشخص کنید. رسید یا تصویر واریز به‌تنهایی تضمین قطعی پرداخت نیست.'],
              ['FileText','مدارک حمل را نگه دارید','اطلاعات بار، توافق‌ها، رسیدها، بارنامه و مدارک تحویل را تا پایان تسویه و رفع اختلاف احتمالی نگهداری کنید.'],
              ['AlertTriangle','در شرایط مشکوک توقف کنید','در صورت مغایرت بار، درخواست غیرعادی برای پرداخت، فشار برای تصمیم فوری یا ابهام در هویت و مدارک، بارگیری را متوقف و موضوع را از مسیرهای رسمی پیگیری کنید.']
            ].map(([iconName,heading,body])=>{
              const Icon=iconName==='ShieldCheck'?ShieldCheck:iconName==='Package'?Package:iconName==='MapPin'?MapPin:iconName==='CircleDollarSign'?CircleDollarSign:iconName==='FileText'?FileText:AlertTriangle;
              return <div key={heading} className="flex items-start gap-3">
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-orange-50 text-[#FB9817]"><Icon className="h-5 w-5"/></span>
                <div><b className="block text-black">{heading}</b><p>{body}</p></div>
              </div>;
            })}
            <p className="border-t border-slate-100 pt-3 text-xs text-black">این موارد یادآوری‌های احتیاطی هستند و جایگزین بررسی اسناد، مقررات حمل‌ونقل یا مشاوره تخصصی نیستند.</p>
          </div>
        </section>
      </div>}
    </div>;
  })() : <Empty title="بار انتخاب نشده" text="از جستجو یک بار را انتخاب کنید." action={()=>go('search')}/>;


  const saveContactResult = (loadId:string, status:'agreed'|'declined'|'uncertain'|'carried') => {
    const at = Date.now();
    setContactHistory(prev => {
      const next = [...prev.filter(item => item.loadId !== loadId), {loadId, status, at}];
      return next;
    });
    if (status === 'agreed' || status === 'carried') {
      setMyOffers(prev => prev.map(offer => offer.loadId === loadId ? {...offer, status:'accepted'} : offer));
    } else if (status === 'declined') {
      setMyOffers(prev => prev.map(offer => offer.loadId === loadId ? {...offer, status:'rejected'} : offer));
    }
  };

  const settleShipment = (load:Load, outcome:'carried'|'withdrawn') => {
    const existing = shipmentHistory.find(item => item.loadId === load.id);
    if (existing) {
      notify('این بار قبلاً تعیین تکلیف شده و امکان ثبت دوباره ندارد.');
      setAgreedFollowupLoadId(null);
      return;
    }
    const commission = Math.round(load.price * 0.05);
    const discount = Number((load as Load & {discount?:number}).discount || 0);
    const payableCommission = Math.max(0, commission - discount);
    const scoreChange = Math.max(1, Math.round(payableCommission / 50000));
    const at = Date.now();
    if (outcome === 'carried') {
      const walletBefore = walletBalance;
      const walletAfter = walletBefore - payableCommission;
      setWalletBalance(walletAfter);
      setDriverScore(prev => prev + scoreChange);
      setContactHistory(prev => [...prev, {loadId:load.id, status:'carried', at}]);
      setShipmentHistory(prev => [...prev, {loadId:load.id, outcome, commission:payableCommission, scoreChange, at}]);
      setAgreedFollowupLoadId(null);
      setShipmentRewardSummary({scoreChange, commission:payableCommission, discount, walletBefore, walletAfter});
      return;
    }
    setDriverScore(prev => prev - scoreChange);
    setContactHistory(prev => [...prev, {loadId:load.id, status:'declined', at}]);
    setShipmentHistory(prev => [...prev, {loadId:load.id, outcome, commission:0, scoreChange:-scoreChange, at}]);
    setAgreedFollowupLoadId(null);
  };

  const ViolationReportPage = () => {
    const reportLoad = selected;
    const reportOptions = [
      'اطلاعات بار با واقعیت مطابقت ندارد',
      'مبلغ یا شرایط بار متفاوت است',
      'رفتار نامناسب یا توهین‌آمیز',
      'مشکل در زمان یا محل بارگیری یا تحویل',
    ];
    const [selectedReports, setSelectedReports] = useState<string[]>([]);
    const [reportText, setReportText] = useState('');
    if (!reportLoad) return <Empty title="بار انتخاب نشده" text="ابتدا بار موردنظر را انتخاب کنید." action={()=>go('calls')}/>;
    const submitReport = () => {
      if (!selectedReports.length && !reportText.trim()) return notify('لطفاً حداقل یک مورد را انتخاب یا توضیحات بیشتری وارد کنید.');
      setReportedLoadIds(prev => prev.includes(reportLoad.id) ? prev : [...prev, reportLoad.id]);
      notify('گزارش تخلف با موفقیت ثبت شد و برای بررسی ارسال گردید.');
      goHome();
    };
    return <div className="space-y-4">
      <Card><CardBody className="p-5">
        <div className="mt-4 space-y-2">
          {reportOptions.map(option => {
            const checked = selectedReports.includes(option);
            return <button key={option} type="button" onClick={()=>setSelectedReports(prev=>checked ? prev.filter(item=>item!==option) : [...prev, option])} className={`w-full rounded-lg border p-3 text-right flex items-center gap-3 transition ${checked ? 'border-red-200 bg-red-50 text-red-700' : 'border-gray-200 bg-white text-gray-700'}`}>
              <span className={`w-5 h-5 rounded-md border-2 shrink-0 flex items-center justify-center ${checked ? 'border-red-600 bg-red-600 text-white' : 'border-gray-300 bg-white'}`}>{checked ? '✓' : ''}</span>
              <span className="text-sm font-bold">{option}</span>
            </button>;
          })}
        </div>
        <textarea value={reportText} onChange={e=>setReportText(e.target.value)} placeholder="توضیحات بیشتر (اختیاری)..." className="mt-4 w-full min-h-32 rounded-lg border border-gray-200 p-4 text-sm font-bold outline-none focus:border-primary-500 resize-none" />
        <Button size="full" className="mt-3 bg-red-600 hover:bg-red-700 text-white border-red-600" onClick={submitReport}>ارسال گزارش</Button>
      </CardBody></Card>
    </div>;
  };

  const ContactReportPage = () => {
    const declinedCount = selected ? (declinedContactCounts[selected.id] || 0) : 0;
    const declinedBlocked = declinedCount >= 2;
    const submitContactReport = () => {
      if (!contactReport) return notify('لطفاً یکی از سه نتیجه تماس را انتخاب کنید.');
      if (!selected) return notify('بار موردنظر پیدا نشد.');
      if (contactReport === 'agreed') {
        setPendingContactLoadId(null);
        saveContactResult(selected.id, 'agreed');
        setAgreedFollowupLoadId(selected.id);
        notify('توافق ثبت شد. نتیجه نهایی حمل را بعد از انجام حمل ثبت کنید.');
        goHome();
        return;
      }
      if (contactReport === 'declined') {
        if (declinedBlocked) return notify('این نتیجه برای این بار دو بار ثبت شده و دیگر قابل انتخاب نیست.');
        const nextCount = declinedCount + 1;
        setDeclinedContactCounts(prev => ({...prev, [selected.id]: nextCount}));
        saveContactResult(selected.id, 'declined');
        setPendingContactLoadId(null);
        notify(nextCount >= 2 ? 'این بار دو بار بدون توافق ثبت شد؛ انتخاب دوباره این گزینه برای همین بار بسته شد.' : 'عدم توافق ثبت شد.');
        goHome();
        return;
      }
      setPendingContactLoadId(selected.id);
      saveContactResult(selected.id, 'uncertain');
      notify('این بار در وضعیت «مشخص نیست» باقی ماند و یادآوری آن در برنامه نمایش داده می‌شود.');
      goHome();
    };
    const options = [
      ['agreed','توافق کردیم','bg-emerald-50 border-emerald-200 text-emerald-800'],
      ['declined','توافق نکردیم','bg-red-50 border-red-200 text-red-800'],
      ['uncertain','مشخص نیست','bg-amber-50 border-amber-200 text-amber-800'],
    ] as const;
    return <div className="space-y-4">
      <Card><CardBody className="p-5">
        <div className="flex items-start gap-3">
          <PhoneCall className="w-6 h-6 text-primary-600 shrink-0 mt-1"/>
          <div><h2 className="text-xl font-black">نتیجه تماس را ثبت کنید</h2><p className="text-sm text-gray-500 mt-2 leading-6">بعد از تماس یکی از سه گزینه را انتخاب کنید.</p></div>
        </div>
        {selected && <div className="mt-4 rounded-lg bg-gray-50 border border-gray-100 p-4"><b className="block">{selected.title}</b><span className="text-sm text-gray-500 mt-1 block">{selected.from} ← {selected.to}</span></div>}
      </CardBody></Card>
      <Card><CardBody className="p-4">
        <div className="space-y-2">
          {options.map(([value,title,cls])=>{
            const blocked = value==='declined' && declinedBlocked;
            return <button key={value} type="button" disabled={blocked} onClick={()=>setContactReport(value)} className={`w-full text-right rounded-lg border-2 p-4 transition ${contactReport===value?'border-primary-600 ring-2 ring-primary-100':'border-transparent'} ${cls} ${blocked?'opacity-45 cursor-not-allowed':''}`}>
              <span className="block font-black text-base">{title}</span>
              {value==='declined' && <span className="block text-xs font-black mt-2">{declinedCount}/۲ ثبت برای این بار</span>}
            </button>;
          })}
        </div>
        <Button size="full" className="mt-4 h-14 text-base font-black" onClick={submitContactReport}>ثبت نتیجه تماس</Button>
      </CardBody></Card>
    </div>;
  };

  const SimplePage = () => {
    if (page==='publisher-loads' || page==='destination-loads') {
      if (!selected) return <Empty title="باری انتخاب نشده" text="برای مشاهده بارها ابتدا یک بار را انتخاب کنید." action={()=>go('search')}/>;
      const phone = String(selected.phone || '').replace(/[^0-9]/g, '');
      const items = sortLoadsNewestFirst(loads.filter(load =>
        load.id !== selected.id && load.status === 'open' &&
        (page==='publisher-loads'
          ? phone && String(load.phone || '').replace(/[^0-9]/g, '') === phone
          : load.from === selected.to)
      ));
      const isPublisher = page==='publisher-loads';
      return <div className="space-y-3">
        {items.length ? items.map(load=><LoadCard key={load.id} load={load} showNewUserBadge={isFirstNewUserAnnouncement(load)} onOpen={()=>{setSelected(load);go('cargo-detail');window.scrollTo({top:0,behavior:'auto'});}} onOffer={()=>requestOffer(load)}/>) :
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-center text-sm font-medium text-slate-500">{isPublisher?'این اعلام کننده بار دیگری ثبت نکرده است':'باری یافت نشد'}</div>}
      </div>;
    }
    if (page==='features') return <div className="space-y-4">
      <section className="grid grid-cols-2 gap-3">
        <button type="button" onClick={()=>notify('خدمت فروشگاه هنوز به سامانه متصل نشده است.')} className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-2xl border border-orange-200 bg-white p-4 text-center shadow-sm"><Store className="h-7 w-7 text-accent-500"/><b className="text-sm">فروشگاه</b><span className="text-[10px] font-bold text-gray-400">به‌زودی</span></button>
        <button type="button" onClick={()=>notify('استعلام کارت هوشمند هنوز به سامانه متصل نشده است.')} className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-2xl border border-orange-200 bg-white p-4 text-center shadow-sm"><CreditCard className="h-7 w-7 text-primary-600"/><b className="text-sm">استعلام کارت هوشمند</b><span className="text-[10px] font-bold text-gray-400">به‌زودی</span></button>
        <button type="button" onClick={()=>notify('استعلام کارت سلامت هنوز به سامانه متصل نشده است.')} className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-2xl border border-orange-200 bg-white p-4 text-center shadow-sm"><HeartPulse className="h-7 w-7 text-emerald-600"/><b className="text-sm">استعلام کارت سلامت</b><span className="text-[10px] font-bold text-gray-400">به‌زودی</span></button>
      </section>
    </div>;
    if (page==='verification-intro') return <VerificationIntroPage/>;
    if (page==='verification') return <VerificationPage/>;
    if (page==='nearby') return <div className="space-y-4">{sortLoadsNewestFirst(loads.filter(l=>!l.id.startsWith('s') && l.status==='open' && l.distance<=50)).map(l=>{return <LoadCard key={l.id} load={l} showNewUserBadge={isFirstNewUserAnnouncement(l)} onOpen={()=>{setSelected(l);go('cargo-detail')}} onOffer={()=>requestOffer(l)}/>;})}</div>;
    if (page==='calls') return <div className="space-y-5">
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2"><h2 className="text-base font-black">وضعیت تماس‌ها</h2><span className="rounded-full bg-sky-100 text-sky-800 px-2.5 py-1 text-[11px] font-black">تماس</span></div>
        {contactHistory.length===0 ? <Card><CardBody className="p-4"><Empty title="هنوز تماسی ثبت نشده" text="بعد از تماس با صاحب بار، نتیجه تماس را مشخص کنید تا اینجا ثبت شود."/></CardBody></Card> : [...contactHistory].sort((a,b)=>b.at-a.at).map((item,idx)=>{
          const load=loads.find(l=>l.id===item.loadId);
          if(!load) return null;
          const shipmentResult=shipmentHistory.find(h=>h.loadId===load.id);
          const status=item.status==='carried' ? 'بارگیری کردم' : shipmentResult?.outcome==='carried' ? 'بارگیری کردم' : shipmentResult?.outcome==='withdrawn' ? 'انصراف از حمل' : item.status==='agreed' ? 'توافق کردیم' : item.status==='declined' ? 'عدم توافق' : 'هنوز مشخص نیست';
          const statusClass=shipmentResult?.outcome==='withdrawn'||item.status==='declined' ? 'bg-red-50 text-red-700 border-red-200' : item.status==='agreed'||item.status==='carried'||shipmentResult?.outcome==='carried' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200';
          const cardKey=item.loadId+'-'+item.at+'-'+idx;
          const expanded=expandedCallId===cardKey;
          const needsStatus=item.status==='uncertain'||item.status==='declined';
          return <div key={cardKey} className="overflow-hidden rounded-xl border border-sky-200 bg-sky-50/50 shadow-sm">
            <button type="button" aria-expanded={expanded} onClick={()=>setExpandedCallId(expanded?null:cardKey)} className="block w-full p-3 text-right">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-gray-500">{compactDateTime(item.at)}</span>
                <span className={'shrink-0 rounded-lg border px-2 py-1 text-[11px] font-black '+statusClass}>{status}</span>
              </div>
              <div className="mt-2 flex items-center gap-1 text-sm font-black text-gray-900"><MapPin className="h-4 w-4 shrink-0 text-sky-700" aria-hidden="true"/><span>{load.from}</span><span className="text-gray-400">&gt;</span><span className="relative mx-0.5 inline-block h-3 w-3 shrink-0 rounded-full border-2 border-sky-700 bg-sky-700" aria-hidden="true"><span className="absolute inset-[2px] rounded-full bg-white"/></span><span>{load.to}</span></div>
              <div className="mt-1 text-xs font-bold text-gray-600">📦 {load.type}</div>
              <div className="mt-2 flex items-center justify-between text-[10px] font-bold text-sky-800"><span>تماس</span><span>{expanded?'بستن منو':'لمس برای عملیات'}</span></div>
            </button>
            {expanded && <div className={"grid "+(needsStatus ? "grid-cols-3" : "grid-cols-2")+" gap-2 border-t border-sky-200 bg-white p-3"}>
              <a href={identityVerified ? 'tel:'+load.phone : undefined} onClick={event=>{if(!requireIdentityForContact(load)){event.preventDefault();return;}setSelected(load);contactCallStartedAt.current=Date.now();setPendingContactReturn(true);}} className="flex items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-2.5 text-sm font-black text-emerald-800"><Phone className="h-4 w-4"/>تماس</a>
              {needsStatus && <button type="button" onClick={()=>{setSelected(load);setContactReport(null);go('contact-report');}} className="flex items-center justify-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2 py-2.5 text-sm font-black text-amber-800">تعیین وضعیت</button>}
              <button type="button" onClick={()=>{setExpandedCallId(null);setSelected(load);go('cargo-detail');}} className="flex items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-2 py-2.5 text-sm font-black text-gray-800"><FileText className="h-4 w-4"/>جزئیات</button>
            </div>}
          </div>;
        })}
      </section>
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2"><h2 className="text-base font-black">پیشنهادهای قیمت</h2><span className="rounded-full bg-violet-100 text-violet-800 px-2.5 py-1 text-[11px] font-black">پیشنهاد</span></div>
        {myOffers.length===0 ? <Card><CardBody className="p-4"><Empty title="هنوز پیشنهادی ارسال نشده" text="پیشنهادهای قیمت شما پس از ارسال در همین صفحه نمایش داده می‌شوند."/></CardBody></Card> :
          [...myOffers].sort((a,b)=>b.at-a.at).map(offer=>{
            const load=loads.find(l=>l.id===offer.loadId); if(!load) return null;
            const statusText=offer.status==='accepted'?'پذیرفته شد':offer.status==='rejected'?'رد شد':'در انتظار';
            const statusClass=offer.status==='accepted'?'bg-emerald-50 text-emerald-700 border-emerald-200':offer.status==='rejected'?'bg-red-50 text-red-700 border-red-200':'bg-gray-100 text-gray-700 border-gray-200';
            return <button key={offer.loadId} type="button" onClick={()=>openOfferDetail(offer.loadId)} className="block w-full rounded-xl border border-violet-200 bg-violet-50/50 p-3 text-right shadow-sm">
              <div className="flex items-center justify-between gap-2"><span className="text-[11px] font-bold text-gray-500">{compactDateTime(offer.at)}</span><span className={'shrink-0 rounded-lg border px-2 py-1 text-[11px] font-black '+statusClass}>{statusText}</span></div>
              <div className="mt-2 flex items-center gap-1 text-sm font-black text-gray-900"><MapPin className="h-4 w-4 shrink-0 text-violet-700" aria-hidden="true"/><span>{load.from}</span><span className="text-gray-400">&gt;</span><span className="relative mx-0.5 inline-block h-3 w-3 shrink-0 rounded-full border-2 border-violet-700 bg-violet-700" aria-hidden="true"><span className="absolute inset-[2px] rounded-full bg-white"/></span><span>{load.to}</span></div>
              <div className="mt-1 text-xs font-bold text-gray-600">📦 {load.type}</div>
              <div className="mt-2 text-[10px] font-bold text-violet-800">پیشنهاد قیمت · لمس برای جزئیات</div>
            </button>;
          })}
      </section>
    </div>;
    if (page==='notifications') return <div className="space-y-4">
      <Card><CardBody className="px-3 py-2.5 flex items-center justify-between gap-3">
        <b className="text-sm">دریافت پیامک</b>
        <button type="button" role="switch" aria-checked={smsNotificationsEnabled} onClick={()=>setSmsNotificationsEnabled(v=>!v)} className={`relative w-11 h-6 shrink-0 rounded-full transition-colors ${smsNotificationsEnabled?'bg-emerald-600':'bg-gray-300'}`} aria-label="فعال یا غیرفعال‌کردن دریافت پیامک">
          <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${smsNotificationsEnabled?'right-1':'right-6'}`}/>
        </button>
      </CardBody></Card>
      <div className="space-y-3">{notificationItems.map(item=>{
        const isRead = readNotificationIds.includes(item.id);
        return <Card key={item.id}><CardBody className={`p-0 overflow-hidden border rounded-lg ${isRead?'border-gray-100 bg-white':'border-orange-200 bg-orange-50'}`}>
          <button type="button" onClick={()=>setReadNotificationIds(current=>current.includes(item.id)?current:[...current,item.id])} className={`w-full p-4 flex gap-3 text-right transition-colors ${isRead?'bg-white':'bg-orange-50'}`}>
            <Bell className={`w-5 h-5 shrink-0 mt-0.5 ${isRead?'text-gray-400':'text-orange-600'}`}/>
            <span className="min-w-0 flex-1"><b className="block text-sm">{item.message}</b><span className="block text-[11px] text-gray-400 mt-1">{item.date}</span><span className={`block text-[10px] font-bold mt-1 ${isRead?'text-gray-500':'text-orange-700'}`}>{isRead?'خوانده‌شده':'خوانده‌نشده'}</span></span>
          </button>
        </CardBody></Card>;
      })}</div>
    </div>;
    if (page==='offers') return <div className="space-y-3">
      {myOffers.length===0 ? <Card><CardBody className="p-4"><Empty title="هنوز پیشنهادی ارسال نشده" text="پیشنهادهای شما برای هر بار بعد از ارسال، جداگانه اینجا نمایش داده می‌شود."/></CardBody></Card> :
        [...myOffers].sort((a,b)=>b.at-a.at).map(offer=>{
          const load=loads.find(l=>l.id===offer.loadId); if(!load) return null;
          const statusText=offer.status==='accepted'?'پذیرفته شد':offer.status==='rejected'?'رد شد':'در انتظار';
          const statusClass=offer.status==='accepted'?'bg-emerald-50 text-emerald-700 border-emerald-200':offer.status==='rejected'?'bg-red-50 text-red-700 border-red-200':'bg-gray-100 text-gray-700 border-gray-200';
          return <button key={offer.loadId} type="button" onClick={()=>openOfferDetail(offer.loadId)} className="block w-full rounded-xl border border-violet-200 bg-violet-50/50 p-3 text-right shadow-sm">
            <div className="flex items-center justify-between gap-2"><span className="text-[11px] font-bold text-gray-500">{compactDateTime(offer.at)}</span><span className={'shrink-0 rounded-lg border px-2 py-1 text-[11px] font-black '+statusClass}>{statusText}</span></div>
            <div className="mt-2 flex items-center gap-1 text-sm font-black text-gray-900"><MapPin className="h-4 w-4 shrink-0 text-violet-700" aria-hidden="true"/><span>{load.from}</span><span className="text-gray-400">&gt;</span><span className="relative mx-0.5 inline-block h-3 w-3 shrink-0 rounded-full border-2 border-violet-700 bg-violet-700" aria-hidden="true"><span className="absolute inset-[2px] rounded-full bg-white"/></span><span>{load.to}</span></div>
            <div className="mt-1 text-xs font-bold text-gray-600">📦 {load.type}</div>
            <div className="mt-2 text-[10px] font-bold text-violet-800">پیشنهاد قیمت · لمس برای جزئیات</div>
          </button>;
        })}
    </div>;
    if (page==='shipment') return <div className="space-y-4">
      {agreedFollowupLoadId ? (() => {
        const followupLoad = loads.find(l=>l.id===agreedFollowupLoadId);
        if (!followupLoad) return null;
        const commission = Math.round(followupLoad.price * 0.05);
        const scoreChange = Math.max(1, Math.round(commission / 50000));
        return <Card><CardBody className="p-5">
          <div className="flex items-center gap-3"><CheckCircle2 className="w-7 h-7 text-emerald-600"/><div><b>تعیین تکلیف حمل</b><p className="text-xs text-gray-400 mt-1">{followupLoad.from} به {followupLoad.to}</p></div></div>
          <div className="mt-4 rounded-lg bg-gray-50 p-4 text-sm font-bold leading-7">برای این بار توافق ثبت شده است. پس از تعیین نتیجه، امتیاز و کمیسیون مطابق عملکرد شما ثبت می‌شود.</div>
          <div className="grid grid-cols-1 gap-3 mt-4">
            <Button size="full" className="h-14 text-base font-black" onClick={()=>settleShipment(followupLoad,'carried')}>۱. بار را حمل کردم</Button>
            <Button size="full" variant="outline" className="h-14 text-base font-black" onClick={()=>settleShipment(followupLoad,'withdrawn')}>۲. از حمل بار منصرف شدم</Button>
          </div>
        </CardBody></Card>;
      })() : <Card><CardBody className="p-5"><div className="flex items-center gap-3"><Truck className="w-7 h-7 text-primary-600"/><div><b>سفر جاری</b><p className="text-xs text-gray-400 mt-1">در حال حاضر حمل توافق‌شده‌ای برای تعیین تکلیف ندارید.</p></div></div></CardBody></Card>}
    </div>;
    if (page==='wallet') {
      const subscriptionPlans = [
        { id:'monthly' as const, duration:'یک‌ماهه', contacts:120, price:480000, durationMonths:1 },
        { id:'two-month' as const, duration:'دوماهه', contacts:250, price:890000, durationMonths:2 },
        { id:'three-month' as const, duration:'سه‌ماهه', contacts:390, price:1290000, durationMonths:3 },
      ];
      const selectedPlan = subscriptionPlans.find(plan => plan.id === selectedSubscriptionPlan) || subscriptionPlans[0];
      return <div dir="rtl" className="space-y-4 pb-[calc(220px+env(safe-area-inset-bottom))]">
        <Card><CardBody className="space-y-3 p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-black text-gray-900">وضعیت اشتراک</h2>
            <span className="shrink-0 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-1 text-[11px] font-bold text-orange-800">فعال‌سازی نشده</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold text-gray-600">
            <span>تماس باقی‌مانده: <b className="text-gray-900">—</b></span>
            <span>تاریخ پایان: <b className="text-gray-900">—</b></span>
          </div>
        </CardBody></Card>

        <div className="space-y-2">
          <div className="flex items-end justify-between gap-2 px-1">
            <div>
              <h3 className="text-base font-black text-gray-900">انتخاب بسته اشتراک</h3>
              <p className="mt-1 text-xs text-gray-500">مدت بیشتر، هزینه ماهانه کمتر</p>
            </div>
            <span className="text-[11px] font-bold text-gray-400">قیمت ویژه شروع لوجیران</span>
          </div>
          <div className="space-y-3">
            {subscriptionPlans.map(plan => {
              const selected = selectedSubscriptionPlan === plan.id;
              return <button key={plan.id} type="button" aria-pressed={selected} onClick={()=>setSelectedSubscriptionPlan(plan.id)} className={`flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-4 text-right transition-colors ${selected ? 'border-[#FB9817] bg-[#FFF7ED] shadow-sm' : 'border-gray-200 bg-white hover:border-gray-300'}`}>
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${selected ? 'border-[#FB9817] bg-[#FB9817] text-white' : 'border-gray-300 bg-white'}`}>{selected && <CheckCircle2 className="h-4 w-4"/>}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-black text-gray-900">اشتراک {plan.duration}</span>
                  <span className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-black ${selected ? 'bg-orange-100 text-orange-800' : 'bg-gray-100 text-gray-600'}`}><Phone className="h-3.5 w-3.5"/>{money(plan.contacts)} تماس</span>
                </span>
                <span className="shrink-0 text-left">
                  <b className="block text-base font-black text-gray-900">{money(plan.price)}</b>
                  <span className="mt-1 block text-[11px] font-bold text-gray-500">تومان</span>
                </span>
              </button>;
            })}
          </div>
        </div>

        <Card><CardBody className="space-y-2 p-4">
          <h3 className="flex items-center gap-2 font-black text-gray-900"><Globe2 className="h-4 w-4 text-[#032E5C]"/>راهنمای اشتراک</h3>
          <div className="space-y-2 text-xs font-medium leading-6 text-gray-600">
            <p>مدت اشتراک از زمان فعال‌سازی پس از پرداخت موفق آغاز می‌شود.</p>
            <p>تاریخ پایان اشتراک بر اساس مدت بسته خریداری‌شده و زمان فعال‌سازی محاسبه خواهد شد.</p>
            <p>تعداد تماس باقی‌مانده و تاریخ پایان اعتبار، پس از اتصال سامانه اشتراک در همین صفحه قابل مشاهده خواهد بود.</p>
            <p>خرید اشتراک امکان استفاده از قابلیت تماس را فراهم می‌کند و به معنی تضمین دریافت بار یا انجام معامله نیست.</p>
          </div>
        </CardBody></Card>

        <div className="fixed inset-x-0 bottom-[calc(72px+env(safe-area-inset-bottom))] z-40 mx-auto w-full max-w-lg rounded-2xl border border-orange-200 bg-white p-3 shadow-[0_8px_30px_rgba(3,46,92,0.22)]">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <span className="block text-xs font-bold text-gray-500">بسته انتخاب‌شده: {selectedPlan.duration} · {money(selectedPlan.contacts)} تماس</span>
              <b className="mt-1 block text-lg font-black text-[#032E5C]">{money(selectedPlan.price)} تومان</b>
            </div>
            <span className="text-xs font-bold text-gray-500">مبلغ قابل پرداخت</span>
          </div>
          <Button className="w-full h-14 text-base font-black" onClick={()=>notify('بسته انتخاب شد. اتصال درگاه پرداخت در مرحله بعد انجام می‌شود.')}>ادامه و پرداخت</Button>
          <p className="mt-2 text-center text-[10px] font-medium text-gray-400">پرداخت آنلاین پس از اتصال درگاه فعال خواهد شد.</p>
        </div>
      </div>;
    }
    if (page==='transactions') {
      const walletItems = [
        ...walletTransactions.map(item => ({id:item.id, type:item.type, amount:item.amount, at:item.at, title:item.title, description:item.description || (item.source === 'gift' ? 'هدیه افزایش موجودی از طرف اپلیکیشن' : ''), gift:item.source === 'gift'})),
        ...shipmentHistory.filter(item => item.outcome === 'carried' && item.commission > 0).map(item => {
          const load = loads.find(l=>l.id===item.loadId);
          return {id:'commission-'+item.loadId+'-'+item.at, type:'decrease' as const, amount:item.commission, at:item.at, title:'کسر کمیسیون حمل', description:load ? load.from+' ← '+load.to : 'کمیسیون بار', gift:false};
        })
      ].sort((a,b)=>b.at-a.at);
      return <div className="space-y-2">
        {walletItems.length===0 ? <Card><CardBody className="p-4"><Empty title="تراکنشی ثبت نشده" text="سوابق افزایش و کاهش موجودی کیف پول در این بخش نمایش داده می‌شود."/></CardBody></Card> : walletItems.map(item => {
          const incoming = item.type === 'increase';
          const color = incoming ? 'text-emerald-600' : 'text-red-600';
          return <Card key={item.id}><CardBody className="px-3 py-3">
            <div className="flex items-center gap-3">
              <WalletMovementIcon type={item.gift ? 'gift' : incoming ? 'increase' : 'decrease'}/>
              <div className="min-w-0 flex-1">
                <b className="block truncate text-sm font-black text-gray-900">{item.title}</b>
                <div className="mt-1 flex items-center gap-1 text-[11px] text-gray-500"><Clock3 className="h-3.5 w-3.5 shrink-0"/><span>{new Date(item.at).toLocaleDateString('fa-IR')}</span></div>
                {item.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-gray-600">{item.description}</p>}
              </div>
              <b className={`shrink-0 text-sm font-black ${color}`} dir="rtl"><span>{money(item.amount)}</span><span>{incoming?'+':'−'}</span><span className="text-[10px]">تومان</span></b>
            </div>
          </CardBody></Card>;
        })}
      </div>;
    }
    if (page==='vehicle-select') return <div className="space-y-4">
      <div className="px-1"><h2 className="font-black text-lg">نوع خودروی خود را انتخاب کنید</h2></div>
      <div className="space-y-3">
        {(['تریلی','جفت','تک','کامیونت','نیسان و وانت']).map(label=><button key={label} type="button" onClick={()=>{setVehicleForm(v=>({...v,type:label,usage:label==='تریلی'?v.usage:'',feature:''}));if(label==='تریلی'){go('trailer-select');}else if(label==='جفت'){go('jooft-usage');}else if(label==='تک'){go('tak-usage');}else if(label==='کامیونت'){go('komionet-usage');}else if(label==='نیسان و وانت'){go('van-usage');}else{go('vehicle-loader');}}} className="w-full rounded-lg border border-gray-200 bg-white p-4 flex items-center justify-between text-right shadow-[0_4px_14px_rgba(0,0,0,0.10)] active:scale-[0.99] transition-transform">
          <span className="flex items-center gap-3"><span className="w-11 h-11 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-center"><VehicleIcon type={label}/></span><span className="font-black">{label}</span></span><ChevronLeft className="w-5 h-5 text-gray-500"/>
        </button>)}
      </div>
    </div>;
    if (page==='jooft-usage') return <div className="space-y-4">
      <div className="px-1"><h2 className="font-black text-lg">نوع کاربری خودرو خود را انتخاب کنید</h2></div>
      <div className="space-y-3">
        {(['روباز','مسقف','کمپرسی','یخچالی']).map(label=><button key={label} type="button" onClick={()=>{
          if(label==='روباز'||label==='مسقف'){
            setVehicleForm(v=>({...v,type:'جفت',usage:label,feature:''}));
            go('jooft-feature');
          }else{
            setVehicleForm(v=>({...v,type:'جفت',usage:'',feature:label}));
            go('vehicle');
          }
        }} className="w-full rounded-lg border border-gray-200 bg-white p-4 flex items-center justify-between text-right shadow-[0_4px_14px_rgba(0,0,0,0.10)] active:scale-[0.99] transition-transform">
          <span className="font-black">{label}</span><ChevronLeft className="w-5 h-5 text-gray-500"/>
        </button>)}
      </div>
    </div>;
    if (page==='van-usage') return <div className="space-y-4">
      <div className="px-1"><h2 className="font-black text-lg">نوع کاربری خود را انتخاب کنید</h2></div>
      <div className="space-y-3">
        {(['وانت','نیسان']).map(label=><button key={label} type="button" onClick={()=>{
          setVehicleForm(v=>({...v,type:label,usage:'',feature:''}));
          go('van-feature');
        }} className="w-full rounded-lg border border-gray-200 bg-white p-4 flex items-center justify-between text-right shadow-[0_4px_14px_rgba(0,0,0,0.10)] active:scale-[0.99] transition-transform">
          <span className="font-black">{label}</span><ChevronLeft className="w-5 h-5 text-gray-500"/>
        </button>)}
      </div>
    </div>;
    if (page==='van-feature') {
      const featureOptions = ['روباز','مسقف','یخچالدار'];
      return <div className="space-y-4">
        <div className="px-1"><h2 className="font-black text-lg">ویژگی بارگیر خود را انتخاب کنید</h2></div>
        <div className="space-y-3">
          {featureOptions.map(label=><button key={label} type="button" onClick={()=>{setVehicleForm(v=>({...v,feature:label}));go('vehicle');}} className="w-full rounded-lg border border-gray-200 bg-white p-4 flex items-center justify-between text-right shadow-[0_4px_14px_rgba(0,0,0,0.10)] active:scale-[0.99] transition-transform"><span className="font-black">{label}</span><ChevronLeft className="w-5 h-5 text-gray-500"/></button>)}
        </div>
      </div>;
    }
    if (page==='komionet-usage') return <div className="space-y-4">
      <div className="px-1"><h2 className="font-black text-lg">نوع بارگیر خود را انتخاب کنید</h2></div>
      <div className="space-y-3">
        {(['روباز','مسقف','کمپرسی','یخچالی']).map(label=><button key={label} type="button" onClick={()=>{
          if(label==='روباز'||label==='مسقف'||label==='یخچالی'){
            setVehicleForm(v=>({...v,type:'کامیونت',usage:label,feature:''}));
            go('komionet-feature');
          }else{
            setVehicleForm(v=>({...v,type:'کامیونت',usage:'کمپرسی',feature:'کمپرسی'}));
            go('vehicle');
          }
        }} className="w-full rounded-lg border border-gray-200 bg-white p-4 flex items-center justify-between text-right shadow-[0_4px_14px_rgba(0,0,0,0.10)] active:scale-[0.99] transition-transform">
          <span className="font-black">{label}</span><ChevronLeft className="w-5 h-5 text-gray-500"/>
        </button>)}
      </div>
    </div>;
    if (page==='komionet-feature') {
      const featureOptions = vehicleForm.usage==='روباز'
        ? ['۲ تا ۳ تن','۳ تا ۵ تن','۵ تن به بالا','بغل بازشو']
        : vehicleForm.usage==='مسقف'
          ? ['۲ تا ۳ تن','۳ تا ۵ تن','۵ تن به بالا','اتاق بزرگ']
          : ['۲ تا ۳ تن','۳ تا ۵ تن'];
      return <div className="space-y-4">
        <div className="px-1"><h2 className="font-black text-lg">ویژگی بارگیر خود را انتخاب کنید</h2></div>
        <div className="space-y-3">
          {featureOptions.map(label=><button key={label} type="button" onClick={()=>{setVehicleForm(v=>({...v,type:'کامیونت',feature:label}));go('vehicle');}} className="w-full rounded-lg border border-gray-200 bg-white p-4 flex items-center justify-between text-right shadow-[0_4px_14px_rgba(0,0,0,0.10)] active:scale-[0.99] transition-transform"><span className="font-black">{label}</span><ChevronLeft className="w-5 h-5 text-gray-500"/></button>)}
        </div>
      </div>;
    }
    if (page==='tak-usage') return <div className="space-y-4">
      <div className="px-1"><h2 className="font-black text-lg">نوع کاربری خودرو خود را انتخاب کنید</h2></div>
      <div className="space-y-3">
        {(['روباز','مسقف','کمپرسی','یخچالی']).map(label=><button key={label} type="button" onClick={()=>{
          if(label==='روباز'||label==='مسقف'){
            setVehicleForm(v=>({...v,type:'تک',usage:label,feature:''}));
            go('tak-feature');
          }else{
            setVehicleForm(v=>({...v,type:'تک',usage:'',feature:label}));
            go('vehicle');
          }
        }} className="w-full rounded-lg border border-gray-200 bg-white p-4 flex items-center justify-between text-right shadow-[0_4px_14px_rgba(0,0,0,0.10)] active:scale-[0.99] transition-transform">
          <span className="font-black">{label}</span><ChevronLeft className="w-5 h-5 text-gray-500"/>
        </button>)}
      </div>
    </div>;
    if (page==='tak-feature') {
      const featureOptions = vehicleForm.usage==='مسقف' ? ['چادری','فلزی'] : ['معمولی','بغل بازشو'];
      return <div className="space-y-4">
        <div className="px-1"><h2 className="font-black text-lg">ویژگی کاربری</h2><p className="text-xs text-gray-400 mt-1">ویژگی {vehicleForm.usage || 'خودرو'} را انتخاب کنید.</p></div>
        <div className="space-y-3">
          {featureOptions.map(label=><button key={label} type="button" onClick={()=>{setVehicleForm(v=>({...v,type:'تک',feature:label}));go('vehicle');}} className="w-full rounded-lg border border-gray-200 bg-white p-4 flex items-center justify-between text-right shadow-[0_4px_14px_rgba(0,0,0,0.10)] active:scale-[0.99] transition-transform"><span className="font-black">{label}</span><ChevronLeft className="w-5 h-5 text-gray-500"/></button>)}
        </div>
      </div>;
    }
    if (page==='jooft-feature') {
      const featureOptions = vehicleForm.usage==='مسقف' ? ['چادری','فلزی'] : ['معمولی','بغل بازشو'];
      return <div className="space-y-4">
        <div className="px-1"><h2 className="font-black text-lg">ویژگی کاربری</h2><p className="text-xs text-gray-400 mt-1">ویژگی {vehicleForm.usage || 'خودرو'} را انتخاب کنید.</p></div>
        <div className="space-y-3">
          {featureOptions.map(label=><button key={label} type="button" onClick={()=>{setVehicleForm(v=>({...v,type:'جفت',feature:label}));go('vehicle');}} className="w-full rounded-lg border border-gray-200 bg-white p-4 flex items-center justify-between text-right shadow-[0_4px_14px_rgba(0,0,0,0.10)] active:scale-[0.99] transition-transform"><span className="font-black">{label}</span><ChevronLeft className="w-5 h-5 text-gray-500"/></button>)}
        </div>
      </div>;
    }
    if (page==='vehicle-dashboard') {
      const vehicleSummary = [vehicleForm.type, vehicleForm.usage, vehicleForm.feature]
        .filter(Boolean)
        .map((value, index) => index > 0 ? value.replace(/^طول\s+/, '') : value)
        .join(' ');
      return <div className="space-y-4">
        <div className="px-1"><h2 className="font-black text-lg">خودروی من</h2></div>

        <button type="button" onClick={()=>go('vehicle-select')} className="w-full rounded-lg border border-gray-200 bg-white p-4 text-right shadow-[0_4px_14px_rgba(0,0,0,0.10)] active:scale-[0.99] transition-transform">
          <span className="block text-xs font-bold text-gray-400">خودروی من</span>
          <span className="mt-1 flex items-center justify-between gap-3">
            <span className="text-lg font-black">{vehicleSummary || 'خودرو ثبت نشده'}</span>
            <ChevronLeft className="w-5 h-5 text-gray-500 shrink-0"/>
          </span>
        </button>

        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-[0_4px_14px_rgba(0,0,0,0.10)]">
          <span className="block text-xs font-bold text-gray-400 mb-3">شماره پلاک</span>
          <div className="relative mx-auto flex h-16 w-full max-w-[330px] items-stretch overflow-hidden rounded-lg border-2 border-gray-800 bg-white text-gray-900" dir="ltr" ref={plateWrapperRef} onClick={()=>{if(!plateEntryOpen)openPlateEntry();}}>
            <span className={`relative flex min-w-0 flex-1 items-center justify-center border-r border-gray-300 text-xl font-black tracking-wider ${plateEntryOpen && plateField==='p1'?'bg-blue-50':''}`} onClick={e=>{e.stopPropagation();openPlateEntry('p1')}}>
              {plateParts[0] ? fa(plateParts[0]) : '--'}
              <input ref={el=>{plateInputRefs.current.p1=el;}} type="tel" inputMode="numeric" enterKeyHint="next" autoComplete="off" aria-label="دو رقم اول پلاک" tabIndex={plateEntryOpen && plateField==='p1'?0:-1} value={plateParts[0] || ''} onFocus={()=>{setPlateField('p1');setPlateEntryOpen(true);}} onChange={e=>handlePlateNumericChange('p1',e.target.value)} onClick={e=>e.stopPropagation()} style={{display:plateEntryOpen && plateField==='p1'?'block':'none'}} className="absolute inset-0 h-full w-full cursor-text opacity-0" />
            </span>
            <span className={`flex w-12 items-center justify-center border-r border-gray-300 text-xl font-black ${plateEntryOpen && plateField==='letter'?'bg-blue-50':''}`} onClick={e=>{e.stopPropagation();openPlateEntry('letter')}}>{plateParts[2] || 'ع'}</span>
            <span className={`relative flex min-w-0 flex-[1.35] items-center justify-center border-r border-gray-300 text-xl font-black tracking-wider ${plateEntryOpen && plateField==='p2'?'bg-blue-50':''}`} onClick={e=>{e.stopPropagation();openPlateEntry('p2')}}>
              {plateParts[1] ? fa(plateParts[1]) : '---'}
              <input ref={el=>{plateInputRefs.current.p2=el;}} type="tel" inputMode="numeric" enterKeyHint="next" autoComplete="off" aria-label="سه رقم پلاک" tabIndex={plateEntryOpen && plateField==='p2'?0:-1} value={plateParts[1] || ''} onFocus={()=>{setPlateField('p2');setPlateEntryOpen(true);}} onChange={e=>handlePlateNumericChange('p2',e.target.value)} onClick={e=>e.stopPropagation()} style={{display:plateEntryOpen && plateField==='p2'?'block':'none'}} className="absolute inset-0 h-full w-full cursor-text opacity-0" />
            </span>
            <span className={`relative flex w-16 flex-col items-center justify-center bg-primary-700 text-white leading-none ${plateEntryOpen && plateField==='iran'?'ring-2 ring-inset ring-blue-300':''}`} onClick={e=>{e.stopPropagation();openPlateEntry('iran')}}>
              <span className="flex h-3.5 w-7 flex-col overflow-hidden rounded-[1px] border border-white/50" aria-label="پرچم ایران"><span className="h-1/3 bg-[#239f40]"/><span className="h-1/3 bg-white"/><span className="h-1/3 bg-[#da0000]"/></span><span className="mt-0.5 text-[8px] font-black">IRAN</span><b className="mt-0.5 text-lg">{plateParts[3] ? fa(plateParts[3]) : '--'}</b>
              <input ref={el=>{plateInputRefs.current.iran=el;}} type="tel" inputMode="numeric" enterKeyHint="done" autoComplete="off" aria-label="کد ایران" tabIndex={plateEntryOpen && plateField==='iran'?0:-1} value={plateParts[3] || ''} onFocus={()=>{setPlateField('iran');setPlateEntryOpen(true);}} onChange={e=>handlePlateNumericChange('iran',e.target.value)} onClick={e=>e.stopPropagation()} style={{display:plateEntryOpen && plateField==='iran'?'block':'none'}} className="absolute inset-0 h-full w-full cursor-text opacity-0" />
            </span>
          </div>
          <Button size="full" className="mt-4 h-12 text-base font-black" onClick={()=>{
            const plateComplete = plateParts[0].length===2 && plateParts[2] && plateParts[1].length===3 && plateParts[3].length===2;
            if (!plateComplete) { notify('ابتدا تمام بخش‌های شماره پلاک را کامل کنید.'); openPlateEntry(); return; }
            if (!vehicleForm.type || !vehicleForm.feature) { notify('ابتدا نوع و ویژگی خودرو را تکمیل کنید.'); go('vehicle-select'); return; }
            const savedVehicle = {...vehicleForm, plate:plateParts.join('-')};
            window.localStorage.setItem('bbberah_vehicle_v1', JSON.stringify(savedVehicle));
            notify('خودرو با موفقیت ثبت و ذخیره شد.');
            goHome();
          }}>ثبت خودرو</Button>
        </div>

        {plateEntryOpen && plateField==='letter' && <div className="fixed inset-x-0 top-0 bottom-[72px] z-[120] flex items-end justify-center bg-black/35" onClick={closePlateEntry}>
          <div dir="rtl" role="dialog" aria-label="انتخاب حرف پلاک" onClick={e=>e.stopPropagation()} className="max-h-[calc(100dvh_-_72px_-_env(safe-area-inset-bottom))] w-full max-w-lg overflow-y-auto overscroll-contain rounded-t-[24px] bg-white px-4 pt-3 pb-3 shadow-2xl">
            <div className="mx-auto mb-2 h-1.5 w-12 rounded-full bg-gray-300"/>
            <div className="grid grid-cols-5 gap-2 pb-1">
              {plateLetters.map(letter=><button key={letter} type="button" onClick={()=>{updatePlatePart(2,letter);setPlateField('p2');window.requestAnimationFrame(()=>{const input=plateInputRefs.current.p2;input?.focus();});}} className={`min-h-12 rounded-xl border-2 text-xl font-black ${plateParts[2]===letter?'border-primary-600 bg-primary-50 text-primary-700':'border-gray-200 bg-gray-50 text-gray-900'}`}>{letter}</button>)}
            </div>
          </div>
        </div>}
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-[0_4px_14px_rgba(0,0,0,0.10)]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="block text-xs font-bold text-gray-400">شماره هوشمند ناوگان</span>
              <b className="block mt-1 text-base font-black">ثبت نشده</b>
            </div>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-50 border border-gray-200">
              <CarFront className="w-5 h-5 text-primary-600"/>
            </span>
          </div>
        </div>
      </div>;
    }
    if (page==='vehicle') return <div className="space-y-4">
      <div className="px-1"><h2 className="font-black text-lg">خودروی من</h2><p className="text-xs text-gray-400 mt-1">مشخصات خودرو را بررسی یا ویرایش کنید.</p></div>
      <div className="space-y-3">
        <button type="button" onClick={()=>go('vehicle-select')} className="w-full rounded-lg border border-gray-200 bg-white p-4 text-right shadow-[0_4px_14px_rgba(0,0,0,0.10)] active:scale-[0.99] transition-transform">
          <span className="block text-xs font-bold text-gray-400">نوع خودرو</span>
          <span className="block mt-1 text-lg font-black">{vehicleForm.type}</span>
        </button>
        {vehicleForm.usage && <button type="button" onClick={()=>go('trailer-select')} className="w-full rounded-lg border border-gray-200 bg-white p-4 text-right shadow-[0_4px_14px_rgba(0,0,0,0.10)] active:scale-[0.99] transition-transform">
          <span className="block text-xs font-bold text-gray-400">نوع کاربری</span>
          <span className="block mt-1 text-lg font-black">{vehicleForm.usage}</span>
        </button>}
        {vehicleForm.feature && <button type="button" onClick={()=>go(vehicleForm.type==='جفت' ? 'jooft-feature' : vehicleForm.type==='تک' ? 'tak-feature' : vehicleForm.usage==='کفی'||vehicleForm.usage==='بغلدار'||vehicleForm.usage==='چادری' ? 'flatbed-size' : 'trailer-select')} className="w-full rounded-lg border border-gray-200 bg-white p-4 text-right shadow-[0_4px_14px_rgba(0,0,0,0.10)] active:scale-[0.99] transition-transform">
          <span className="block text-xs font-bold text-gray-400">ویژگی کاربری</span>
          <span className="block mt-1 text-lg font-black">{vehicleForm.feature}</span>
        </button>}
      </div>
      <Button size="full" className="h-14 text-base font-black mt-2" disabled={!vehicleForm.type || !vehicleForm.feature} onClick={()=>{window.localStorage.setItem('bbberah_vehicle_v1',JSON.stringify(vehicleForm));notify('خودرو با موفقیت ثبت و ذخیره شد.');goHome();}}>ثبت خودرو</Button>
    </div>;
    if (page==='trailer-select') return <div className="space-y-4">
      <div className="px-1"><h2 className="font-black text-lg">نوع کاربری</h2><p className="text-xs text-gray-400 mt-1">نوع کاربری تریلی را انتخاب کنید.</p></div>
      <div className="space-y-3">
        {(['تیغه','کمپرسی','تانکر','یخچالی','کفی','بغلدار','چادری']).map(label=><button key={label} type="button" onClick={()=>{
          if(label==='کفی'||label==='بغلدار'||label==='چادری'){
            setVehicleForm(v=>({...v,type:'تریلی',usage:label,feature:''}));
            go('flatbed-size');
          }else{
            setVehicleForm(v=>({...v,type:'تریلی',usage:'',feature:label}));
            go('vehicle');
          }
        }} className="w-full rounded-lg border border-gray-200 bg-white p-4 flex items-center justify-between text-right shadow-[0_4px_14px_rgba(0,0,0,0.10)] active:scale-[0.99] transition-transform">
          <span className="font-black">{label}</span><ChevronLeft className="w-5 h-5 text-gray-500"/>
        </button>)}
      </div>
    </div>;
    if (page==='flatbed-size') {
      const featureOptions = vehicleForm.usage==='بغلدار'
        ? ['طول ۹','طول ۱۱','طول ۱۲.۲۰','طول ۱۲.۶۰','طول ۱۳.۶۰']
        : vehicleForm.usage==='چادری'
          ? ['ارتفاع ۲.۷۰','ارتفاع ۲۹۰','ارتفاع ۳']
          : ['طول ۹','طول ۱۱','طول ۱۲.۲۰','طول ۱۲.۶۰','طول ۱۳.۶۰','کفی کشویی'];
      return <div className="space-y-4">
        <div className="px-1"><h2 className="font-black text-lg">ویژگی کاربری</h2><p className="text-xs text-gray-400 mt-1">ویژگی {vehicleForm.usage || 'بارگیر'} را انتخاب کنید.</p></div>
        <div className="space-y-3">
          {featureOptions.map(label=><button key={label} type="button" onClick={()=>{setVehicleForm(v=>({...v,feature:label}));go('vehicle');}} className="w-full rounded-lg border border-gray-200 bg-white p-4 flex items-center justify-between text-right shadow-[0_4px_14px_rgba(0,0,0,0.10)] active:scale-[0.99] transition-transform"><span className="font-black">{label}</span><ChevronLeft className="w-5 h-5 text-gray-500"/></button>)}
        </div>
      </div>;
    }
    
    if (page==='account') return <div className="w-full space-y-3" dir="rtl">
      <Card><CardBody className="p-4 space-y-0">
        <div className="mb-3 flex items-center gap-2 border-b border-gray-100 pb-3"><User className="h-5 w-5 text-primary-600"/><h2 className="font-black text-base">اطلاعات حساب کاربری</h2></div>
        <div className="flex items-center justify-between gap-3 border-b border-gray-100 py-3"><span className="shrink-0 text-sm font-bold text-gray-500">نام و نام خانوادگی</span><b className="min-w-0 text-left text-sm font-black">{profile?.full_name || accountName || 'ثبت نشده'}</b></div>
        <div className="flex items-center justify-between gap-3 border-b border-gray-100 py-3"><span className="shrink-0 text-sm font-bold text-gray-500">کد ملی</span><b className="text-sm font-black" dir="ltr">{(profile as any)?.national_id || 'ثبت نشده'}</b></div>
        <div className="flex items-center justify-between gap-3 border-b border-gray-100 py-3"><span className="shrink-0 text-sm font-bold text-gray-500">شماره موبایل</span><b className="text-sm font-black" dir="ltr">{profile?.phone || 'ثبت نشده'}</b></div>
        <div className="flex items-center justify-between gap-3 border-b border-gray-100 py-3"><span className="shrink-0 text-sm font-bold text-gray-500">شماره هوشمند راننده</span><b className="text-sm font-black">{(profile as any)?.driver_smart_number || 'هنوز صادر نشده'}</b></div>
      </CardBody></Card>
      <Card><CardBody className="p-4">
        <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-primary-600"/><b className="font-black">وضعیت احراز هویت</b></div><span className={identityVerified ? 'rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-black text-emerald-700' : identityRejected ? 'rounded-lg bg-red-50 px-3 py-1.5 text-xs font-black text-red-700' : identityPending ? 'rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-black text-amber-700' : 'rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-black text-gray-700'}>{identityVerified ? 'تأیید شده' : identityRejected ? 'نیازمند اصلاح' : identityPending ? 'در انتظار بررسی' : 'تأیید نشده'}</span></div>
        <p className="mt-3 text-sm leading-7 text-gray-600">{identityVerified ? 'هویت شما تأیید شده و حساب کاربری آماده استفاده از خدمات است.' : identityRejected ? 'مدارک نیازمند اصلاح هستند؛ برای تکمیل دوباره فرایند را باز کنید.' : identityPending ? 'مدارک ثبت شده و در انتظار بررسی هستند.' : 'برای فعال شدن امکانات حساب، فرایند احراز هویت را تکمیل کنید.'}</p>
        <Button size="full" className="mt-3" onClick={()=>go(identityPending || identityRejected || identityVerified ? 'verification' : 'verification-intro')}>{identityVerified ? 'مشاهده وضعیت احراز هویت' : identityPending ? 'پیگیری وضعیت' : identityRejected ? 'اصلاح مدارک' : 'شروع احراز هویت'}</Button>
      </CardBody></Card>
    </div>;
    if (page==='support') return <div className="space-y-3"><Card><CardBody className="p-5"><Headset className="w-7 h-7 text-primary-600"/><h3 className="font-black mt-3">مرکز پشتیبانی</h3><p className="text-sm text-gray-500 leading-7 mt-2">برای مشکلات حساب، بار یا سفر، موضوع خود را از مسیرهای زیر پیگیری کنید.</p><div className="grid grid-cols-2 gap-2 mt-4"><Button size="sm" variant="outline" onClick={()=>notify('چت پشتیبانی در نسخه نهایی فعال می‌شود.')}>گفتگوی آنلاین</Button><a href="tel:02100000000" className="min-h-11 rounded-xl bg-primary-600 text-white flex items-center justify-center gap-2 text-sm font-bold"><Phone className="w-4 h-4"/> تماس</a></div></CardBody></Card><Card><CardBody><b>وضعیت سرویس</b><div className="mt-3 flex items-center gap-2 text-emerald-700 text-sm"><CheckCircle2 className="w-4 h-4"/> همه بخش‌های آزمایشی فعال هستند</div></CardBody></Card></div>;
    if (page==='rules') return <RulesContent onAccept={()=>{setTermsAccepted(v=>!v);notify(!termsAccepted?'پذیرش قوانین ثبت شد.':'پذیرش قوانین لغو شد.')}} />;
    return ProfilePage();
  };

  const currentPageTitle = title[page] || 'لوجیران';
  const pageHelpText:Partial<Record<Page,string>> = {
    calls:'در این صفحه سوابق تماس‌ها و پیشنهادهای قیمت خود را یکجا می‌بینید.',
    profile:'از این بخش می‌توانید به اطلاعات حساب و امکانات کاربری دسترسی داشته باشید.',
    wallet:'وضعیت اشتراک، تعداد تماس و مدت اعتبار بسته خود را در این بخش پیگیری و بسته جدید انتخاب کنید.',
    account:'در این بخش اطلاعات شخصی و وضعیت احراز هویت نمایش داده می‌شود.',
    notifications:'اعلان‌های برنامه را ببینید و وضعیت خوانده‌شدن هر پیام را مشخص کنید.',
    display:'از این بخش می‌توانید حالت نمایش روز، شب یا خودکار را انتخاب کنید.',
    offers:'پیشنهادهای قیمت ثبت‌شده و وضعیت آن‌ها در این بخش نمایش داده می‌شود.',
    support:'از این بخش می‌توانید برای پیگیری مشکلات حساب، بار یا سفر اقدام کنید.'
  };
  const OfferDetailPage = () => {
    const detailOffer = myOffers.find(o=>o.loadId===offerDetailLoadId);
    const detailLoad = loads.find(l=>l.id===offerDetailLoadId);
    if (!offerDetailLoadId || !detailOffer || !detailLoad) return null;
    return <div className="mx-auto w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-4 shadow-sm" dir="rtl">
        <div className="flex items-center justify-between gap-3"><h3 className="text-lg font-black text-gray-900">جزئیات پیشنهاد قیمت</h3><button type="button" onClick={goBack} aria-label="بازگشت" className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center"><X className="w-5 h-5"/></button></div>
        <div className="mt-4 rounded-lg bg-gray-50 p-4">
          <div className="text-center text-lg font-black text-gray-900"><span>⚫️{detailLoad.from}</span><span className="mx-2 text-gray-400">---&gt;</span><span className="text-primary-600">🔵{detailLoad.to}</span></div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-gray-100 bg-white p-3 text-center"><WeightIcon className="mx-auto w-5 h-5 text-gray-500"/><span className="block mt-1 text-xs font-bold text-gray-400">وزن بار</span><b className="block mt-1 text-sm font-black text-gray-900">{fa(detailLoad.weight)} کیلو</b></div>
            <div className="rounded-xl border border-gray-100 bg-white p-3 text-center"><Package className="mx-auto w-5 h-5 text-gray-500"/><span className="block mt-1 text-xs font-bold text-gray-400">نوع بار</span><b className="block mt-1 text-sm font-black text-gray-900">{detailLoad.type}</b></div>
            <div className="rounded-xl border border-gray-100 bg-white p-3 text-center"><CircleDollarSign className="mx-auto w-5 h-5 text-gray-500"/><span className="block mt-1 text-xs font-bold text-gray-400">کرایه اعلامی</span><b className="block mt-1 text-sm font-black text-gray-900">{money(detailLoad.price)} تومان</b></div>
            <div className="rounded-xl border border-gray-100 bg-white p-3 text-center"><Route className="mx-auto w-5 h-5 text-gray-500"/><span className="block mt-1 text-xs font-bold text-gray-400">قیمت پیشنهادی</span><b className="block mt-1 text-sm font-black text-gray-900">{money(detailOffer.price)} تومان</b></div>
          </div>
          <p className="mt-4 text-sm font-bold leading-7 text-gray-700">{detailLoad.description}</p>
          <div className="mt-3 rounded-xl bg-white p-3 text-sm"><span className="text-gray-500">وضعیت پیشنهاد: </span><b className="text-gray-900">{detailOffer.status==='accepted'?'پذیرفته شد':detailOffer.status==='rejected'?'رد شد':'در انتظار'}</b></div>
        </div>
      </div>;
  };

  return <div dir="rtl" data-theme={effectiveDark ? "dark" : "light"} className={`${page === 'home' || page === 'profile' ? 'h-[100dvh] overflow-hidden overscroll-none' : 'min-h-screen'} ${effectiveDark ? "bg-gray-950 text-gray-100" : "bg-white text-gray-900"}`}>
    {page==='home' ? <Header/> : <div className="max-w-lg mx-auto px-4 pt-4">
      <div className="flex items-center justify-between gap-3 border-b border-gray-200 pb-3">
        <button type="button" onClick={goBack} className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center text-gray-600 bg-white border border-gray-200" aria-label="بازگشت" title="بازگشت"><ArrowRight className="w-5 h-5"/></button>
        <h1 className="flex-1 text-center text-lg font-black">{currentPageTitle}</h1>
        <button type="button" onClick={()=>setShowPageHelp(true)} className="w-10 h-10 shrink-0 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-primary-600" aria-label="توضیحات این صفحه" title="توضیحات این صفحه"><Info className="w-5 h-5"/></button>
      </div>
    </div>}
    <main key={page} style={{ viewTransitionName: 'app-page' }} className={`relative ${page === 'profile' ? 'w-full max-w-none mx-0 px-0 pt-1' : 'max-w-lg mx-auto px-4 pt-3'} ${page === 'home' ? 'pb-2 h-[calc(100dvh-8.5rem)] min-h-0 overflow-hidden flex flex-col' : page === 'profile' ? 'h-[calc(100dvh-9.5rem)] min-h-0 w-full max-w-none overflow-hidden flex flex-col px-0 pb-2' : 'pb-24'}`}>
      {(page === 'search' || page === 'nearby' || page === 'nearby-results' || page === 'frequent-route') && (pullToRefreshDistance >= 5 || isRefreshingLoads) && <div className="pointer-events-none absolute inset-x-0 top-0 z-10 w-full overflow-visible transition-[height] duration-100 ease-out" style={{height:`${isRefreshingLoads ? 58 : Math.max(5, Math.min(pullToRefreshDistance, 85))}px`}} aria-label="به‌روزرسانی کارت‌های بار" aria-live="polite">
        <svg
          className={`absolute left-1/2 -translate-x-1/2 drop-shadow-sm ${isRefreshingLoads ? 'animate-spin' : ''}`}
          style={{
            top: 'calc(100% - 18px)',
            width: 36,
            height: 36,
            opacity: 1,
            transform: isRefreshingLoads ? undefined : `translateX(-50%) scale(${0.55 + 0.45 * Math.min(1, Math.max(0, (pullToRefreshDistance - 5) / 80))})`,
            transition: 'transform 80ms linear'
          }}
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="18" cy="18" r="17" fill="#1677E8" opacity={isRefreshingLoads ? 1 : Math.min(1, Math.max(0, (pullToRefreshDistance - 5) / 10))} />
          <g transform={isRefreshingLoads ? undefined : `rotate(${180 * Math.min(1, Math.max(0, (pullToRefreshDistance - 5) / 80))} 18 18)`}>
            <path
              d="M27.2 14.2A10 10 0 1 0 27.1 22 M27.2 7.8V14.5H20.5"
              pathLength="100"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="100"
              strokeDashoffset={isRefreshingLoads ? 0 : 100 * (1 - Math.min(1, Math.max(0, (pullToRefreshDistance - 5) / 80)))}
            />
          </g>
        </svg>
      </div>}
      <div className={`transition-[filter,opacity] duration-300 ease-out ${isRefreshingLoads ? 'blur-[1.5px] opacity-65' : 'blur-0 opacity-100'}`}>
        {pendingContactLoadId && page!=='contact-report' && <button type="button" onClick={()=>{const load=loads.find(l=>l.id===pendingContactLoadId); if(load){setSelected(load);go('contact-report');}}} className="w-full mb-4 rounded-lg border-2 border-amber-200 bg-amber-50 p-4 text-right text-amber-900 shadow-sm"><b className="block">⚠️ این بار هنوز تعیین تکلیف نشده است</b><span className="block text-xs font-bold mt-1">نتیجه تماس را ثبت کنید تا این یادآوری بسته شود.</span></button>}
        {page==='home' ? <HomePage/> : page==='search' ? <SearchPage/> : page==='profile' ? <AccountHome/> : page==='features' ? SimplePage() : page==='cargo-detail' ? <DetailPage/> : page==='publisher-loads' || page==='destination-loads' ? SimplePage() : page==='offer-detail' ? <OfferDetailPage/> : page==='verification-intro' ? <VerificationIntroPage/> : page==='verification' ? <VerificationPage/> : page==='vehicle-dashboard' ? SimplePage() : page==='vehicle-select' ? SimplePage() : page==='vehicle' ? SimplePage() : page==='vehicle-loader' ? SimplePage() : page==='trailer-select' ? SimplePage() : page==='jooft-usage' ? SimplePage() : page==='jooft-feature' ? SimplePage() : page==='tak-usage' ? SimplePage() : page==='tak-feature' ? SimplePage() : page==='komionet-usage' ? SimplePage() : page==='komionet-feature' ? SimplePage() : page==='van-usage' ? SimplePage() : page==='van-feature' ? SimplePage() : page==='flatbed-size' ? SimplePage() : page==='report' ? <ViolationReportPage/> : page==='origin-select' ? <LocationSelectPage mode="origin"/> : page==='destination-select' ? <LocationSelectPage mode="destination"/> : page==='nearby-destination-select' ? <LocationSelectPage mode="nearby-destination"/> : page==='nearby-results' ? <NearbyResultsPage/> : page==='destination-all' ? <AllDestinationCitiesPage/> : page==='frequent-route' ? <FrequentRoutePage/> : page==='contact-report' ? <ContactReportPage/> : SimplePage()}
      </div>
    </main>
    <BottomNav />
    <Toast message={toast} onClose={()=>setToast('')} />
    {showIdentityGate && <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 px-4" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setShowIdentityGate(false); }}><div dir="rtl" role="dialog" aria-modal="true" aria-labelledby="identity-gate-title" className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl"><div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-600"><ShieldCheck className="h-7 w-7"/></div><h2 id="identity-gate-title" className="text-center text-xl font-black text-gray-900">{identityPending ? 'احراز هویت در انتظار بررسی است' : identityRejected ? 'مدارک نیاز به اصلاح دارد' : 'ابتدا احراز هویت کنید'}</h2><p className="mt-3 text-center text-sm leading-7 text-gray-600">{identityPending ? 'تا زمانی که بررسی و تأیید نهایی انجام نشود، تماس با صاحب بار فعال نمی‌شود.' : identityRejected ? 'برای ادامه ارتباط با صاحب بار، اطلاعات و مدارک خود را اصلاح کنید.' : 'برای حفظ اعتماد و امنیت راننده‌ها و صاحبان بار، پیش از اولین تماس باید هویت شما بررسی و تأیید شود.'}</p><Button className="w-full mt-5" onClick={() => { setShowIdentityGate(false); go(identityPending || identityRejected ? 'verification' : 'verification-intro'); }}>{identityPending ? 'مشاهده وضعیت' : identityRejected ? 'اصلاح مدارک' : 'متوجه شدم'}</Button><button type="button" onClick={() => setShowIdentityGate(false)} className="mt-3 w-full rounded-xl border border-gray-200 py-3 font-bold text-gray-600">فعلاً نه</button></div></div>}
    {showPageHelp && <div className="fixed inset-0 z-[90] bg-black/40 flex items-center justify-center p-5" onClick={()=>setShowPageHelp(false)}><div className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl text-gray-900" onClick={e=>e.stopPropagation()}><div className="flex items-center justify-between gap-3"><h3 className="font-black text-lg">درباره {currentPageTitle}</h3><button type="button" onClick={()=>setShowPageHelp(false)} className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center" aria-label="بستن"><X className="w-4 h-4"/></button></div><p className="mt-3 text-sm leading-7 text-gray-600">{pageHelpText[page] || `این بخش برای مشاهده و مدیریت «${currentPageTitle}» در برنامه لوجیران استفاده می‌شود.`}</p><Button className="w-full mt-4" onClick={()=>setShowPageHelp(false)}>متوجه شدم</Button></div></div>}
    {shipmentRewardSummary && <div className="fixed inset-0 z-[75] bg-black/40 flex items-center justify-center p-5">
      <div className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-lg bg-emerald-50 flex items-center justify-center"><Star className="w-6 h-6 text-emerald-600"/></div>
          <div><h3 className="font-black text-lg">امتیاز حمل ثبت شد</h3><p className="text-xs text-gray-500 mt-1">جزئیات نتیجه حمل</p></div>
        </div>
        <div className="mt-5 space-y-2 text-sm font-bold">
          <div className="flex items-center justify-between rounded-xl bg-gray-50 p-3"><span className="text-gray-500">امتیاز دریافت‌شده</span><b className="text-emerald-700">+{fa(shipmentRewardSummary.scoreChange)} امتیاز</b></div>
          <div className="flex items-center justify-between rounded-xl bg-gray-50 p-3"><span className="text-gray-500">کسر از کیف پول</span><b>{money(shipmentRewardSummary.commission)} تومان</b></div>
          {shipmentRewardSummary.discount > 0 && <div className="flex items-center justify-between rounded-xl bg-emerald-50 p-3"><span className="text-gray-500">تخفیف</span><b className="text-emerald-700">{money(shipmentRewardSummary.discount)} تومان</b></div>}
          <div className="flex items-center justify-between rounded-xl bg-gray-50 p-3"><span className="text-gray-500">موجودی باقی‌مانده کیف پول</span><b>{money(shipmentRewardSummary.walletAfter)} تومان</b></div>
        </div>
        <Button className="w-full mt-5" onClick={()=>{setShipmentRewardSummary(null);goHome();}}>باشه</Button>
      </div>
    </div>}
    {confirmAction && <div className="fixed inset-0 z-[70] bg-black/40 flex items-center justify-center p-5"><div className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl"><h3 className="font-black text-lg">تأیید عملیات</h3><p className="text-sm text-gray-500 mt-2">{confirmAction==='cancel-offer'?'آیا می‌خواهید پیشنهاد انتخاب‌شده لغو شود؟':'آیا می‌خواهید این بار لغو شود؟ این عملیات در نسخه آزمایشی فقط وضعیت رابط را تغییر می‌دهد.'}</p><div className="grid grid-cols-2 gap-2 mt-5"><Button variant="outline" onClick={()=>setConfirmAction(null)}>انصراف</Button><Button onClick={()=>{setConfirmAction(null);setActionBusy(true);setTimeout(()=>{setActionBusy(false);notify('پیشنهاد لغو شد.');},500)}}>{actionBusy?'در حال انجام...':'تأیید'}</Button></div></div></div>}
    {page==='shipment' && shipmentStage==='delivered' && <div className="fixed inset-x-0 bottom-20 z-40 mx-auto max-w-lg px-4"><div className="rounded-lg bg-white border shadow-xl p-4"><b>سفر با موفقیت تحویل شد</b><p className="text-xs text-gray-500 mt-1">صاحب کالا امتیاز راننده را ثبت می‌کند.</p><div className="flex gap-2 mt-3" dir="ltr">{[1,2,3,4,5].map(n=><button key={n} onClick={()=>setOwnerDriverRating(n)} className={`text-3xl ${n<=ownerDriverRating?'text-amber-400':'text-gray-300'}`}>★</button>)}</div><Button className="w-full mt-3" onClick={()=>notify(ownerDriverRating?'امتیاز صاحب کالا ثبت شد.':'لطفاً امتیاز را انتخاب کنید.')}>ثبت امتیاز راننده</Button></div></div>}
    {offerOpen && selected && <div className="fixed inset-0 z-50 bg-black/40 flex items-end justify-center overscroll-none" style={{touchAction:"none"}} onTouchMove={e=>e.preventDefault()} onWheel={e=>e.preventDefault()}><div className="w-full max-w-lg bg-white rounded-t-[28px] p-5 pb-7 select-none overscroll-none" onTouchStart={e=>{const target=e.target as HTMLElement;if(target.closest('button,a,[role="slider"]'))return;offerTouchStartY.current=e.touches[0].clientY;}} onTouchMove={e=>{const start=offerTouchStartY.current;if(start===null)return;e.preventDefault();setOfferDragY(Math.max(0,e.touches[0].clientY-start));}} onTouchEnd={e=>{const start=offerTouchStartY.current;offerTouchStartY.current=null;if(start!==null){const delta=e.changedTouches[0].clientY-start;if(delta>70){setOfferOpen(false);setOfferDragY(0);}else setOfferDragY(0);}}} style={{transform:`translateY(${offerDragY}px)`,transition:offerTouchStartY.current===null?'transform 180ms ease-out':'none',touchAction:"none"}}> <div className="w-12 h-1.5 rounded-full bg-gray-300 mx-auto mb-3 touch-none" aria-hidden="true"/><div className="flex items-center justify-between"><h3 className="font-black text-lg">ثبت پیشنهاد</h3><button onClick={()=>setOfferOpen(false)} className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center"><X className="w-5 h-5"/></button></div><p className="text-sm text-gray-500 mt-2">{selected.title}</p><div className="mt-4 rounded-lg bg-gray-50 p-4"><div className="flex items-center justify-between"><span className="text-base font-bold text-gray-500">قیمت اعلامی</span><b className="text-xl font-black">{money(selected.price)} تومان</b></div></div><div className="mt-4"><label className="block text-base font-bold text-gray-700">قیمت پیشنهادی</label><div className="mt-2 w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-4 text-center text-xl font-black text-gray-900" dir="ltr">{money(Number(offerPrice)||0)} تومان</div><div className="mt-4 px-1" dir="ltr">
  <div className="flex items-center gap-3">
    <button type="button" aria-label="کاهش ۵۰ هزار تومان" className="w-10 h-10 shrink-0 rounded-xl border border-gray-200 bg-gray-50 text-2xl font-black text-gray-700 flex items-center justify-center" onClick={()=>adjustOfferPrice(-50000)}>−</button>
    <div className="relative flex-1 h-10 flex items-center cursor-pointer touch-none select-none" role="slider" aria-label="تغییر قیمت پیشنهاد" aria-valuemin={0} aria-valuemax={100} aria-valuenow={offerSlider} tabIndex={-1}
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);updateOfferSlider(e.clientX,e.currentTarget);}}
      onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)) updateOfferSlider(e.clientX,e.currentTarget);}}
      onPointerUp={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);}}>
      <div className="absolute left-0 right-0 h-3 rounded-full bg-gray-200"/>
      <div className="absolute left-0 h-3 rounded-full bg-primary-500" style={{width:`${offerSlider}%`}}/>
      <div className="absolute top-1/2 w-7 h-7 rounded-full bg-white border-4 border-primary-600 shadow-md -translate-x-1/2 -translate-y-1/2 pointer-events-none" style={{left:`${offerSlider}%`}}/>
    </div>
    <button type="button" aria-label="افزایش ۵۰ هزار تومان" className="w-10 h-10 shrink-0 rounded-xl border border-gray-200 bg-gray-50 text-2xl font-black text-gray-700 flex items-center justify-center" onClick={()=>adjustOfferPrice(50000)}>+</button>
  </div>
  
</div></div>{!termsAccepted && <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 px-3 py-3 text-sm font-bold"><label className="flex items-center gap-3"><input type="checkbox" checked={termsAccepted} onChange={e=>setTermsAccepted(e.target.checked)} className="w-5 h-5 accent-primary-600"/><span>قوانین و مقررات را مطالعه کردم و می‌پذیرم.</span></label><button type="button" className="mt-2 text-primary-600 font-black underline underline-offset-2" onClick={()=>{setOfferOpen(false);setOfferDragY(0);go('rules');}}>مشاهده قوانین و مقررات</button></div>}<Button size="full" className="mt-4 h-14 text-base font-black" disabled={actionBusy} onClick={submitOffer}>{actionBusy?'در حال ثبت...':'ارسال پیشنهاد'}</Button></div></div>}
  </div>;
}
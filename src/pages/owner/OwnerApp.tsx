import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { iranDistanceLocations } from '@/data/iranDistanceLocations';
import { getRoadDistanceKm } from '@/lib/roadDistance';
import { supabase } from '@/lib/supabase';
import { IdentityVerificationForm } from '@/features/verification/IdentityVerificationForm';
import { ShipmentList } from '@/features/shipments/ShipmentList';
import type { IdentityVerificationStatus } from '@/features/verification/verificationStatus';
import { useAuth } from '@/contexts/AuthContext';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { dispatchBack, registerBackHandler } from '@/navigation/backManager';
import { ArrowRight, Bell, Headset, Home, PackagePlus, ClipboardList, UserRound, CheckCircle2, X, ChevronLeft, Save } from 'lucide-react';

type OwnerOffer={id:string;cargoId:string;driverId:string;price:number;status:'pending'|'accepted'|'rejected'|'withdrawn'};
type OwnerLoad = {
  id:string; title:string; from:string; to:string; type:string; vehicle:string;
  weight:number; price:number; pickup:string; delivery:string; status:'open'|'assigned'|'in_transit'|'delivered'|'completed'|'cancelled'|'expired';
  distance:number; routeDistance:number; fromLocationId?:string; toLocationId?:string; description:string; phone:string; publishedAt:number;
  isNew:boolean; isUrgent?:boolean; publisherType?:string; publisherRating?:number; rubari:boolean; barbari:boolean; freeCall:boolean; priceIndex:number; priceMode:'سرویسی'|'تنی'; acceptOffers:boolean;
};
const vehicleTypeForDb=(vehicle:string)=>({
 'تریلی':'trailer','جفت':'truck_heavy','تک':'truck_medium','کامیونت':'truck_light',
 'نیسان و وانت':'pickup','خاور':'truck_light','کامیون':'truck_heavy'
} as Record<string,string>)[vehicle]||'any';
const vehicleLabelFromDb=(value:string)=>({
 trailer:'تریلی',truck_heavy:'کامیون',truck_medium:'تک',truck_light:'خاور',pickup:'نیسان و وانت',van:'نیسان و وانت',any:'همه خودروهای مجاز'
} as Record<string,string>)[value]||'خودروی مجاز';
const ownerLoadFromRow=(row:any,phone:string):OwnerLoad=>{
 const priceMode=row.price_mode==='تنی'?'تنی':'سرویسی';
 const loadMode=row.load_mode==='روباری'?'روباری':'دربستی';
 return {
  id:String(row.id),title:String(row.title||''),from:String(row.origin_city||''),to:String(row.destination_city||''),fromLocationId:'',toLocationId:'',
  type:String(row.title||row.cargo_type||'بار'),vehicle:vehicleLabelFromDb(String(row.required_vehicle_type||'any')),
  weight:Number(row.weight_kg||0),price:Number(priceMode==='تنی'?row.price_per_ton_toman:row.price_toman)||0,
  pickup:String(row.pickup_note||'زمان بارگیری با هماهنگی'),delivery:'با هماهنگی',
  status:row.status==='open'?'open':row.status==='assigned'?'assigned':row.status==='in_transit'?'in_transit':row.status==='delivered'?'delivered':row.status==='completed'?'completed':row.status==='cancelled'?'cancelled':'expired',distance:0,routeDistance:Number(row.road_distance_km||0),
  description:String(row.description||''),phone,publishedAt:Date.parse(String(row.created_at))||Date.now(),
  isNew:false,isUrgent:Boolean(row.is_urgent),publisherType:'صاحب کالا',rubari:loadMode==='روباری',
  barbari:loadMode==='دربستی',freeCall:false,priceIndex:0,priceMode,acceptOffers:Boolean(row.accept_offers)
 };
};
const fa=(v:string|number)=>String(v).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
const money=(v:string|number)=>new Intl.NumberFormat('fa-IR').format(Number(v)||0);
const logo=`${import.meta.env.BASE_URL}1000049799.svg`;
const field='w-full min-w-0 rounded-2xl border border-slate-200 bg-white px-4 py-4 text-right text-base text-slate-800 outline-none transition focus:border-[#FB9817] focus:ring-4 focus:ring-orange-100 placeholder:text-slate-400';
const label='mb-2 block text-sm font-bold text-slate-600';


const ownerCityOptions = iranDistanceLocations.map(location => ({
  id: location.id,
  city: location.name,
  county: location.county,
  province: location.province,
}));
const normalizeCitySearch = (value:string) => value
  .replace(/[يى]/g,'ی')
  .replace(/ك/g,'ک')
  .replace(/[ةۀ]/g,'ه')
  .replace(/[إأآ]/g,'ا')
  .replace(/[\u200c\u200f\u202a-\u202e]/g,'')
  .replace(/\s+/g,'');

function OwnerCityAutocomplete({ labelText, value, placeholder, onChange, onLocationChange }: {
  labelText:string; value:string; placeholder:string; onChange:(value:string)=>void; onLocationChange:(id:string)=>void;
}) {
  const [focused,setFocused]=useState(false);
  const normalized=normalizeCitySearch(value.trim());
  const matches=useMemo(()=>{
    if(!normalized)return [];
    return ownerCityOptions
      // Match the city name as well as its county and province so searches such as
      // "قزوین" can discover cities like "الوند" in Qazvin province.
      .filter(option=>
        normalizeCitySearch(option.city).includes(normalized) ||
        normalizeCitySearch(option.county).includes(normalized) ||
        normalizeCitySearch(option.province).includes(normalized)
      )
      .sort((a,b)=>{
        const rank=(option:typeof ownerCityOptions[number])=>{
          const city=normalizeCitySearch(option.city);
          const county=normalizeCitySearch(option.county);
          const province=normalizeCitySearch(option.province);
          if(city===normalized)return 0;
          if(city.startsWith(normalized))return 1;
          if(city.includes(normalized))return 2;
          if(county===normalized)return 3;
          if(county.startsWith(normalized))return 4;
          if(province===normalized)return 5;
          return 6;
        };
        return rank(a)-rank(b) || a.city.localeCompare(b.city,'fa');
      });
  },[normalized]);
  const showMenu=focused && normalized.length>0;
  return <div className="relative min-w-0">
    <label className={label}>{labelText}</label>
    <input
      className={field}
      placeholder={placeholder}
      value={value}
      onChange={event=>{onChange(event.target.value);onLocationChange('');setFocused(true);}}
      onFocus={()=>setFocused(true)}
      onBlur={()=>setFocused(false)}
      autoComplete="off"
      role="combobox"
      aria-autocomplete="list"
      aria-expanded={showMenu}
    />
    {showMenu&&<div role="listbox" className="absolute inset-x-0 top-full z-40 mt-1 max-h-[264px] overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
      {matches.length>0?matches.map((option,index)=><button
        key={`${option.province}-${option.city}-${index}`}
        type="button"
        role="option"
        aria-selected={false}
        onMouseDown={event=>event.preventDefault()}
        onClick={()=>{onChange(option.city);onLocationChange(option.id);setFocused(false);}}
        className="flex min-h-11 w-full items-center justify-between gap-3 border-b border-slate-100 px-4 py-2 text-right text-sm font-bold text-slate-800 last:border-b-0 hover:bg-orange-50 active:bg-orange-100"
      ><span>{option.city}</span><span className="shrink-0 text-xs font-medium text-slate-500">[ {option.county} · {option.province} ]</span></button>):<div className="px-4 py-3 text-center text-sm text-slate-400">شهری با این نام پیدا نشد.</div>}
    </div>}
  </div>;
}

export default function OwnerApp(){
  const { profile } = useAuth();
  const [identityVerificationStatus,setIdentityVerificationStatus]=useState<IdentityVerificationStatus>('unverified');
  const [page,setPage]=useState<'home'|'create'|'history'|'profile'|'support'|'notifications'>('home');
  const pageRef=useRef(page);
  pageRef.current=page;
  const handleBackNavigation=useCallback(()=>{
    if(pageRef.current==='home'){
      if(Capacitor.isNativePlatform()&&Capacitor.getPlatform()==='android'){
        void CapacitorApp.exitApp().catch(()=>{});
        return true;
      }
      return false;
    }
    pageRef.current='home';
    setPage('home');
    window.scrollTo({top:0,behavior:'auto'});
    if(!Capacitor.isNativePlatform()||Capacitor.getPlatform()==='ios'){
      window.history.replaceState({ownerPage:'home',ownerGuard:true},'','#home');
    }
    return true;
  },[]);
  const backHandlerRef=useRef(handleBackNavigation);
  backHandlerRef.current=handleBackNavigation;
  useEffect(()=>registerBackHandler(()=>backHandlerRef.current(),0),[]);
  useEffect(()=>{
    if(!Capacitor.isNativePlatform()||Capacitor.getPlatform()!=='android')return;
    let disposed=false;
    let listener:{remove:()=>Promise<void>}|undefined;
    CapacitorApp.addListener('backButton',()=>{
      if(!dispatchBack())backHandlerRef.current();
    }).then(item=>{if(disposed)void item.remove();else listener=item;}).catch(()=>{});
    return()=>{disposed=true;if(listener)void listener.remove();};
  },[]);
  useEffect(()=>{
    if(Capacitor.isNativePlatform()&&Capacitor.getPlatform()!=='ios')return;
    if(window.history.state?.ownerGuard!==true){
      window.history.pushState({ownerPage:'home',ownerGuard:true},'','#home');
    }
    const onPopState=(event:PopStateEvent)=>{
      if(pageRef.current!=='home'){
        pageRef.current='home';
        setPage('home');
        window.history.pushState({ownerPage:'home',ownerGuard:true},'','#home');
        window.scrollTo({top:0,behavior:'auto'});
        return;
      }
      if((event.state as {ownerGuard?:boolean}|null)?.ownerGuard===true)window.history.back();
    };
    window.addEventListener('popstate',onPopState);
    return()=>window.removeEventListener('popstate',onPopState);
  },[]);
  const [loads,setLoads]=useState<OwnerLoad[]>([]);
  const [loadingLoads,setLoadingLoads]=useState(true);
  const [offersByCargo,setOffersByCargo]=useState<Record<string,OwnerOffer[]>>({});
  const [notice,setNotice]=useState('');
  const [phone,setPhone]=useState('');
  const [name,setName]=useState('');
  useEffect(()=>{setPhone(profile?.phone||'');setName(profile?.full_name||'');},[profile?.id,profile?.phone,profile?.full_name]);
  useEffect(()=>{
    if(!profile?.id){setIdentityVerificationStatus('unverified');return;}
    setIdentityVerificationStatus('unverified');
    let active=true;
    void supabase.from('identity_verification_submissions')
      .select('status')
      .eq('user_id',profile.id)
      .eq('user_role','shipper')
      .order('submitted_at',{ascending:false})
      .limit(1)
      .maybeSingle()
      .then(({data,error})=>{
        if(!active)return;
        if(error){console.error('Owner identity status load failed:',error);return;}
        const value=data?.status;
        setIdentityVerificationStatus(value==='pending'||value==='needs_correction'||value==='verified'||value==='rejected'?value:'unverified');
      });
    return()=>{active=false;};
  },[profile?.id]);
  const refreshLoads=useCallback(async()=>{
    if(!profile?.id){setLoads([]);setLoadingLoads(false);return;}
    setLoadingLoads(true);
    const {data,error}=await supabase.from('cargo')
      .select('id,title,description,origin_city,destination_city,cargo_type,weight_kg,required_vehicle_type,price_toman,price_per_ton_toman,price_mode,load_mode,accept_offers,is_urgent,pickup_note,road_distance_km,status,created_at')
      .eq('shipper_id',profile.id).order('created_at',{ascending:false});
    if(error){console.error('Owner cargo load failed:',error);setNotice('دریافت تاریخچه اعلام بار انجام نشد.');setLoadingLoads(false);return;}
    const cargoRows=data||[];
    setLoads(cargoRows.map(row=>ownerLoadFromRow(row,profile.phone||'')));
    const cargoIds=cargoRows.map(row=>String(row.id));
    if(cargoIds.length){
      const {data:offerRows,error:offerError}=await supabase.from('offers')
        .select('id,cargo_id,driver_id,offered_price_toman,status')
        .in('cargo_id',cargoIds).order('created_at',{ascending:false});
      if(offerError){console.error('Owner offers load failed:',offerError);setOffersByCargo({});}
      else{
        const grouped:Record<string,OwnerOffer[]>={};
        for(const row of offerRows||[]){
          const key=String(row.cargo_id);
          (grouped[key]??=[]).push({id:String(row.id),cargoId:key,driverId:String(row.driver_id),price:Number(row.offered_price_toman)||0,status:row.status as OwnerOffer['status']});
        }
        setOffersByCargo(grouped);
      }
    }else setOffersByCargo({});
    setLoadingLoads(false);
  },[profile?.id,profile?.phone]);
  useEffect(()=>{void refreshLoads();},[refreshLoads]);
  const [from,setFrom]=useState(''),[to,setTo]=useState(''),[fromLocationId,setFromLocationId]=useState(''),[toLocationId,setToLocationId]=useState(''),[vehicle,setVehicle]=useState('تریلی'),[goods,setGoods]=useState('');
  const [weight,setWeight]=useState(''),[freeWeight,setFreeWeight]=useState(false),[price,setPrice]=useState(''),[description,setDescription]=useState('');
  const [loadMode,setLoadMode]=useState<'دربستی'|'روباری'>('دربستی');
  const [priceMode,setPriceMode]=useState<'سرویسی'|'تنی'>('سرویسی');
  const [pickup,setPickup]=useState('');
  const [urgent,setUrgent]=useState(false);
  const [acceptOffers,setAcceptOffers]=useState(false);
  const [publishing,setPublishing]=useState(false);
  // Older owner announcements may not have a saved route distance yet.
  // Resolve those distances here in the cargo-owner app, never in the driver app.
  const routeDistanceRequestsRef=useRef(new Set<string>());
  useEffect(()=>{
    const pending=loads.filter(load=>{
      const hasCanonicalStoredDistance =
        Number.isFinite(Number(load.routeDistance)) &&
        (Number(load.routeDistance)>0 || Boolean(load.fromLocationId && load.toLocationId));
      return !hasCanonicalStoredDistance &&
        normalizeCitySearch(load.from)!==normalizeCitySearch(load.to) &&
        !routeDistanceRequestsRef.current.has(load.id);
    });
    if(!pending.length)return;
    pending.forEach(load=>routeDistanceRequestsRef.current.add(load.id));
    let active=true;
    void Promise.all(pending.map(async load=>{
      try{return {id:load.id,km:await getRoadDistanceKm(load.fromLocationId||load.from,load.toLocationId||load.to)};}
      catch{return null;}
    })).then(results=>{
      if(!active)return;
      const distances=new Map(results.filter((item):item is {id:string;km:number}=>Boolean(item&&Number.isFinite(item.km)&&item.km>=0)).map(item=>[item.id,item.km]));
      if(distances.size) setLoads(current=>current.map(load=>distances.has(load.id)?{...load,routeDistance:distances.get(load.id)!}:load));
    });
    return()=>{active=false;};
  },[loads]);
  useEffect(()=>{if(!notice)return;const t=window.setTimeout(()=>setNotice(''),2600);return()=>window.clearTimeout(t)},[notice]);
  const activeLoads=useMemo(()=>loads.filter(x=>x.status==='open'),[loads]);
  const go=(next:typeof page)=>{setPage(next);window.scrollTo({top:0,behavior:'smooth'})};
  const back=()=>go('home');
  const publish=async()=>{
    if(publishing)return;
    const phoneDigits=phone.replace(/\D/g,'');if(!(/^09\d{9}$/.test(phoneDigits)||/^989\d{9}$/.test(phoneDigits))){setNotice('شماره تأییدشده حساب کاربری در دسترس نیست.');return}
    if(!from.trim()||!to.trim()||!goods.trim()||!weight||(!freeWeight&&Number(weight)<=0)||!price||Number(price)<=0){setNotice('مبدأ، مقصد، کالا، وزن و کرایه را کامل کنید.');return}
    if(!fromLocationId||!toLocationId){setNotice('مبدأ و مقصد را از فهرست شهرهای بانک مسافت انتخاب کنید.');return}
    if(fromLocationId===toLocationId){setNotice('شهر مبدأ و مقصد باید متفاوت باشند.');return}
    setPublishing(true);
    let routeDistance=0;
    try {
      routeDistance=await getRoadDistanceKm(fromLocationId,toLocationId);
    } catch {
      setPublishing(false);
      setNotice('ثبت اعلام بار انجام نشد. لطفاً دوباره تلاش کنید.');
      return;
    }
    if(!Number.isFinite(routeDistance)||routeDistance<0){
      setPublishing(false);
      setNotice('برای این مسیر مسافت معتبر پیدا نشد؛ بار ثبت نشد.');
      return;
    }
    const {error}=await supabase.rpc('publish_cargo',{
      p_title:`${goods.trim()} ${from.trim()} به ${to.trim()}`,
      p_description:description.trim()||null,
      p_origin_city:from.trim(),p_destination_city:to.trim(),p_cargo_type:'other',
      p_weight_kg:freeWeight?0:Number(weight)*1000,p_required_vehicle_type:vehicleTypeForDb(vehicle),
      p_loading_type:'manual',p_price_toman:priceMode==='سرویسی'?Number(price):0,
      p_price_per_ton_toman:priceMode==='تنی'?Number(price):null,p_road_distance_km:routeDistance,
      p_pickup_note:pickup.trim()||null,p_load_mode:loadMode,p_price_mode:priceMode,
      p_accept_offers:acceptOffers,p_is_urgent:urgent,p_idempotency_key:crypto.randomUUID()
    });
    if(error){setPublishing(false);setNotice(error.message||'ثبت اعلام بار انجام نشد.');return;}
    await refreshLoads();setFrom('');setTo('');setFromLocationId('');setToLocationId('');setGoods('');setWeight('');setPrice('');setDescription('');setPickup('');setFreeWeight(false);setUrgent(false);setAcceptOffers(false);setPublishing(false);setNotice('اعلام بار در سامانه ثبت شد.');go('history');
  };
  const acceptOffer=async(offerId:string)=>{const {error}=await supabase.rpc('accept_offer',{p_offer_id:offerId,p_idempotency_key:crypto.randomUUID()});if(error){setNotice(error.message||'پذیرش پیشنهاد انجام نشد.');return;}await refreshLoads();setNotice('پیشنهاد پذیرفته شد و حمل ایجاد شد.');};
  const finish=async(id:string)=>{const {error}=await supabase.rpc('close_cargo',{p_cargo_id:id,p_reason:'اعلام بار توسط صاحب کالا پایان یافت.',p_idempotency_key:crypto.randomUUID()});if(error){setNotice(error.message||'پایان اعلام بار انجام نشد.');return;}await refreshLoads();setNotice('اعلام بار پایان یافت.');};
  const title=page==='create'?'اعلام بار جدید':page==='history'?'تاریخچه اعلام بار':page==='profile'?'پروفایل صاحب کالا':page==='support'?'پشتیبانی':page==='notifications'?'اعلان‌ها':'';
  return <div dir="rtl" className="min-h-[100dvh] w-full overflow-x-hidden bg-[#F5F7FA] pb-8 text-slate-800">
    <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/95 backdrop-blur">
      <div className="relative mx-auto flex h-[68px] w-full max-w-lg items-center justify-between px-4">
        <button onClick={()=>go('support')} aria-label="پشتیبانی" className="grid h-10 w-10 place-items-center rounded-xl text-[#032E5C] hover:bg-slate-50"><Headset size={23}/></button>
        <button onClick={back} aria-label="خانه" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"><img src={logo} alt="لوجیران" className="h-12 w-[150px] object-contain"/></button>
        <button onClick={()=>go('notifications')} aria-label="اعلان‌ها" className="relative grid h-10 w-10 place-items-center rounded-xl text-[#032E5C] hover:bg-slate-50"><Bell size={22}/></button>
      </div>
    </header>
    <main className="mx-auto w-full max-w-lg px-4 pb-24 pt-4">
      {page==='home'&&<>
        <section className="relative mb-5 overflow-hidden rounded-[26px] bg-gradient-to-l from-[#032E5C] via-[#074477] to-[#0B6680] p-5 text-white shadow-lg">
          <div className="absolute -left-8 -top-10 h-40 w-40 rounded-full border-[18px] border-white/10"/>
          <p className="text-sm font-medium text-white/75">سامانه هوشمند ارتباط در حمل‌ونقل</p>
          <h1 className="mt-2 text-2xl font-black leading-9">بار خود را آسان و سریع اعلام کنید</h1>
          <p className="mt-2 max-w-[85%] text-sm leading-6 text-white/80">رانندگان مناسب مسیرتان، آگهی بار شما را در لوجیران مشاهده می‌کنند.</p>
          <button onClick={()=>go('create')} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#FB9817] px-5 py-3 font-black text-[#032E5C] shadow">ثبت اعلام بار <ChevronLeft size={18}/></button>
        </section>
        <div className="space-y-3">
          <button onClick={()=>go('create')} className="flex min-h-[92px] w-full items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 text-right shadow-sm active:scale-[.99]">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-orange-50 text-[#E88708]"><PackagePlus size={29}/></span><span className="min-w-0 flex-1"><b className="block text-lg">اعلام بار کنید</b><small className="mt-1 block text-slate-500">ثبت مبدأ، مقصد، نوع بار و کرایه</small></span><ChevronLeft className="text-slate-400"/>
          </button>
          <button onClick={()=>go('history')} className="flex min-h-[92px] w-full items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 text-right shadow-sm active:scale-[.99]">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-blue-50 text-[#1769AA]"><ClipboardList size={28}/></span><span className="min-w-0 flex-1"><b className="block text-lg">تاریخچه اعلام بار</b><small className="mt-1 block text-slate-500">{fa(activeLoads.length)} آگهی فعال از {fa(loads.length)} اعلام بار</small></span><ChevronLeft className="text-slate-400"/>
          </button>
          <button onClick={()=>go('profile')} className="flex min-h-[92px] w-full items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 text-right shadow-sm active:scale-[.99]">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-emerald-700"><UserRound size={28}/></span><span className="min-w-0 flex-1"><b className="block text-lg">پروفایل</b><small className="mt-1 block text-slate-500">اطلاعات و شماره تماس صاحب کالا</small></span><ChevronLeft className="text-slate-400"/>
          </button>
        </div>
      </>}
      {page!=='home'&&<div className="mb-5 flex items-center gap-3"><button onClick={back} className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white"><ArrowRight size={20}/></button><h1 className="text-xl font-black">{title}</h1></div>}
      {page==='create'&&<div className="space-y-5">
        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <label className={label}>شماره تماس جهت هماهنگی</label><div className={field+' text-left'} dir="ltr">{phone||'شماره تأییدشده حساب'}</div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"><OwnerCityAutocomplete labelText="شهر مبدأ" placeholder="مثلاً تهران" value={from} onChange={setFrom} onLocationChange={setFromLocationId}/><OwnerCityAutocomplete labelText="شهر مقصد" placeholder="مثلاً مشهد" value={to} onChange={setTo} onLocationChange={setToLocationId}/></div>
        </section>
        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <div className="mb-4 grid grid-cols-2 rounded-2xl bg-slate-100 p-1">{(['روباری','دربستی'] as const).map(x=><button key={x} onClick={()=>setLoadMode(x)} className={`rounded-xl py-3 font-bold ${loadMode===x?'bg-white text-[#032E5C] shadow-sm':'text-slate-500'}`}>{x}</button>)}</div>
          <label className={label}>نوع وسیله نقلیه</label><select className={field} value={vehicle} onChange={e=>setVehicle(e.target.value)}>{['تریلی','جفت','تک','کامیونت','نیسان و وانت','خاور','کامیون'].map(x=><option key={x}>{x}</option>)}</select>
          <div className="mt-4"><label className={label}>نوع کالا</label><input className={field} placeholder="مثلاً مواد غذایی، مصالح، کالای تجاری" value={goods} onChange={e=>setGoods(e.target.value)}/></div>
          <div className="mt-4 flex items-end gap-3"><div className="min-w-0 flex-1"><label className={label}>وزن بار (تن)</label><input className={field} type="number" min="0" step="0.1" placeholder="وزن بار" value={weight} onChange={e=>setWeight(e.target.value)} disabled={freeWeight}/></div><label className="flex shrink-0 items-center gap-2 pb-4 text-sm font-bold"><input type="checkbox" checked={freeWeight} onChange={e=>setFreeWeight(e.target.checked)} className="h-5 w-5 accent-[#FB9817]"/>تناژ آزاد</label></div>
        </section>
        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-2"><b>کرایه بار</b><span className="text-xs text-slate-400">مبلغ به تومان</span></div>
          <div className="mb-3 grid grid-cols-2 rounded-2xl bg-slate-100 p-1">{(['سرویسی','تنی'] as const).map(x=><button key={x} onClick={()=>setPriceMode(x)} className={`rounded-xl py-3 font-bold ${priceMode===x?'bg-white text-[#032E5C] shadow-sm':'text-slate-500'}`}>{x}</button>)}</div>
          <input className={field} type="number" min="1" placeholder={priceMode==='تنی'?'کرایه هر تن':'کرایه کل بار'} value={price} onChange={e=>setPrice(e.target.value)}/>
          <div className="mt-4"><label className={label}>زمان بارگیری (اختیاری)</label><input className={field} placeholder="مثلاً فردا صبح" value={pickup} onChange={e=>setPickup(e.target.value)}/></div>
          <label className="mt-4 flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-3 text-sm font-bold text-red-800"><input type="checkbox" checked={urgent} onChange={e=>setUrgent(e.target.checked)} className="h-5 w-5 accent-red-700"/>درخواست نمایش برچسب فوری برای این بار</label>
          <label className="mt-3 flex items-start gap-3 rounded-xl border border-[#F7D6A5] bg-[#FFF8EC] p-3 text-sm font-bold text-[#7A4A08]"><input type="checkbox" checked={acceptOffers} onChange={e=>setAcceptOffers(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#FB9817]"/><span>اجازه دریافت پیشنهاد قیمت از رانندگان<p className="mt-1 text-xs font-medium leading-5 text-slate-500">با فعال‌کردن این گزینه، رانندگان می‌توانند برای این اعلام بار پیشنهاد قیمت ارسال کنند.</p></span></label>
        </section>
        <section className="rounded-2xl bg-white p-4 shadow-sm"><label className={label}>توضیحات برای راننده</label><textarea className={field+' min-h-28 resize-y'} placeholder="توضیحات تکمیلی بار، شرایط بارگیری و..." value={description} onChange={e=>setDescription(e.target.value)}/></section>
        <button onClick={publish} disabled={publishing} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#00A991] text-lg font-black text-white shadow-lg shadow-emerald-100 disabled:cursor-wait disabled:opacity-70"><Save size={20}/> {publishing ? "در حال ثبت اعلام بار..." : "ثبت اعلام بار"}</button>
      </div>}
      {page==='history'&&<div className="space-y-4"><ShipmentList role="shipper"/><div className="space-y-3">{loadingLoads?<div className="rounded-2xl bg-white p-8 text-center text-slate-500">در حال دریافت اعلام بارها...</div>:loads.length===0?<div className="rounded-2xl bg-white p-8 text-center text-slate-500">هنوز اعلام باری ثبت نکرده‌اید.</div>:loads.map(x=><article key={x.id} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"><div className="flex items-start justify-between gap-2"><b className="min-w-0 text-base">{x.from} ← {x.to}</b><span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${x.status==='open'?'bg-emerald-50 text-emerald-700':x.status==='assigned'?'bg-amber-50 text-amber-700':x.status==='in_transit'?'bg-blue-50 text-blue-700':'bg-slate-100 text-slate-500'}`}>{x.status==='open'?'فعال':x.status==='assigned'?'راننده انتخاب شد':x.status==='in_transit'?'در حال حمل':x.status==='delivered'?'تحویل‌شده':x.status==='completed'?'تکمیل‌شده':x.status==='cancelled'?'لغوشده':'منقضی‌شده'}</span></div><p className="mt-2 text-sm text-slate-500">{x.type} · {x.vehicle} · {x.weight?fa(x.weight/1000)+' تن':'تناژ آزاد'}</p><p className="mt-2 font-black text-[#032E5C]">{money(x.price)} تومان</p><p className="mt-1 text-xs text-slate-400">{new Intl.DateTimeFormat('fa-IR',{dateStyle:'medium',timeStyle:'short'}).format(x.publishedAt)}</p>{(offersByCargo[x.id]||[]).filter(o=>o.status==='pending').length>0&&<div className="mt-4 rounded-xl border border-amber-100 bg-amber-50 p-3"><b className="text-sm">پیشنهادهای دریافتی</b>{(offersByCargo[x.id]||[]).filter(o=>o.status==='pending').map(o=><div key={o.id} className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-white p-3"><span className="text-sm font-bold">{money(o.price)} تومان</span><button onClick={()=>void acceptOffer(o.id)} className="rounded-lg bg-[#032E5C] px-3 py-2 text-xs font-bold text-white">پذیرش پیشنهاد</button></div>)}</div>}{x.status==='open'&&<button onClick={()=>finish(x.id)} className="mt-3 w-full rounded-xl border border-slate-200 py-2.5 text-sm font-bold text-slate-600">پایان اعلام بار</button>}</article>)}</div></div>}
      {page==='profile'&&<div className="space-y-4"><div className="space-y-4 rounded-2xl bg-white p-4 shadow-sm"><div><label className={label}>نام صاحب کالا / شرکت</label><input className={field} value={name} onChange={e=>setName(e.target.value)} placeholder="نام و نام خانوادگی یا نام شرکت"/></div><div><label className={label}>شماره تماس</label><div className={field+' text-left'} dir="ltr">{phone||'شماره تأییدشده حساب'}</div></div><button onClick={async()=>{if(!profile?.id){setNotice('حساب کاربری معتبر نیست.');return;}const {error}=await supabase.from('profiles').update({full_name:name}).eq('id',profile.id);if(error){setNotice(error.message||'ذخیره پروفایل انجام نشد.');return;}setNotice('نام پروفایل ذخیره شد.')}} className="w-full rounded-xl bg-[#032E5C] py-3 font-bold text-white">ذخیره اطلاعات</button></div><div className="rounded-2xl bg-white p-4 shadow-sm"><IdentityVerificationForm role="shipper" status={identityVerificationStatus} onSubmitted={()=>setIdentityVerificationStatus('pending')}/></div></div>}
      {page==='support'&&<div className="rounded-2xl bg-white p-5 text-center shadow-sm"><Headset className="mx-auto text-[#032E5C]" size={38}/><h2 className="mt-3 font-black">پشتیبانی لوجیران</h2><p className="mt-2 text-sm leading-7 text-slate-500">راه ارتباط با پشتیبانی در نسخه بعدی تکمیل می‌شود.</p></div>}
      {page==='notifications'&&<div className="rounded-2xl bg-white p-5 text-center shadow-sm"><Bell className="mx-auto text-[#032E5C]" size={36}/><p className="mt-3 text-sm text-slate-500">در حال حاضر اعلان جدیدی ندارید.</p></div>}
    </main>
    {notice&&<div role="status" className="fixed bottom-4 left-4 right-4 z-50 mx-auto flex max-w-lg items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white shadow-xl"><CheckCircle2 size={18} className="shrink-0 text-emerald-400"/><span className="flex-1">{notice}</span><button onClick={()=>setNotice('')} aria-label="بستن"><X size={16}/></button></div>}
    <nav className="fixed bottom-0 inset-x-0 z-20 border-t border-slate-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"><div className="mx-auto grid h-16 max-w-lg grid-cols-4 px-2">{[['home','خانه',Home],['create','اعلام بار',PackagePlus],['history','تاریخچه',ClipboardList],['profile','پروفایل',UserRound]].map(([p,l,I])=>{const Icon=I as typeof Home;return <button key={p as string} onClick={()=>go(p as typeof page)} className={`flex flex-col items-center justify-center gap-1 text-[11px] font-bold ${page===p?'text-[#E88708]':'text-slate-400'}`}><Icon size={20}/>{String(l)}</button>})}</div></nav>
  </div>;
}

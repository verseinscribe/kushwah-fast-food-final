import React, { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck, CheckCircle2, ChevronDown, CircleDollarSign, Clock3,
  Download, History, LogOut, Plus, RefreshCw, Search, ShieldCheck,
  Ticket, Wallet, X
} from 'lucide-react';
import { supabase } from '../services/supabase';

type CouponType = 'golden' | 'silver' | 'legacy';
type Coupon = {
  id: string;
  coupon_number: string;
  coupon_type: CouponType;
  discount_amount: number;
  minimum_claim_purchase: number;
  minimum_redeem_purchase: number;
  minimum_eligible_purchase: number;
  created_at: string;
  expires_at: string;
  status: 'active' | 'redeemed' | 'expired';
  png_storage_path?: string | null;
  redeemed_at?: string | null;
  redeemed_by?: string | null;
};
type Redemption = {
  id: string;
  coupon_id: string;
  coupon_number: string;
  coupon_type: CouponType;
  total_subtotal: number;
  discount_amount: number;
  final_payable: number;
  redeemed_at: string;
  redeemed_by?: string | null;
};
type CouponTerms = {
  discount: number;
  claim: number;
  redeem: number;
  title: string;
};
const TERMS: Record<'golden' | 'silver', CouponTerms> = {
  golden: { discount: 100, claim: 200, redeem: 500, title: 'Golden Card' },
  silver: { discount: 50, claim: 100, redeem: 300, title: 'Silver Card' },
};
const money = (value: number) => '₹' + Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const formatDate = (value?: string | null) => value ? new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—';
const typeLabel = (type?: CouponType) => type === 'golden' ? 'Golden' : type === 'silver' ? 'Silver' : 'Legacy';
const minimumToRedeem = (coupon: Coupon) => Number(coupon.minimum_redeem_purchase ?? coupon.minimum_eligible_purchase ?? 500);

async function buildCouponPng(coupon: Coupon, categories: string[]): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not create the coupon image.');
  const golden = coupon.coupon_type === 'golden';
  const accent = golden ? '#e3c46f' : '#cbd5e1';
  const accentSoft = golden ? '#a98636' : '#718096';
  const cardTitle = golden ? 'GOLDEN CARD' : 'SILVER CARD';
  const background = ctx.createLinearGradient(0, 0, 900, 1350);
  background.addColorStop(0, '#07090d');
  background.addColorStop(0.55, golden ? '#211b0d' : '#17202a');
  background.addColorStop(1, '#05070a');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 900, 1350);
  const glow = ctx.createRadialGradient(450, 600, 25, 450, 600, 630);
  glow.addColorStop(0, golden ? 'rgba(220,180,85,.2)' : 'rgba(190,205,225,.18)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 900, 1350);
  ctx.strokeStyle = accentSoft;
  ctx.lineWidth = 5;
  ctx.strokeRect(24, 24, 852, 1302);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(44, 44, 812, 1262);
  const center = (text: string, y: number, font: string, color = '#fff4d6') => {
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.fillText(text, 450, y);
  };
  const divider = (y: number) => {
    ctx.strokeStyle = accentSoft;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(235, y);
    ctx.lineTo(665, y);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(450, y, 5, 0, Math.PI * 2);
    ctx.fill();
  };
  center('KUSHWAH FAST FOOD', 180, '700 25px Arial', accent);
  center(cardTitle, 335, '800 70px Georgia');
  divider(405);
  center(money(coupon.discount_amount) + ' OFF', 565, '800 100px Georgia', accent);
  center(coupon.coupon_number, 690, '700 50px monospace');
  divider(765);
  center('ELIGIBLE ON', 835, '700 24px Arial', accent);
  const categoryText = categories.length ? categories.join(' • ') : 'Cakes • Pastry • Fast Food • Decoration Items';
  ctx.font = '24px Arial';
  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'center';
  const words = categoryText.split(' ');
  let line = '';
  const lines: string[] = [];
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > 720 && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  lines.slice(0, 2).forEach((value, index) => center(value, 890 + index * 38, '23px Arial', '#f8fafc'));
  divider(1000);
  const terms = coupon.coupon_type === 'legacy'
    ? { claim: 0, redeem: minimumToRedeem(coupon) }
    : TERMS[coupon.coupon_type];
  center('CLAIM WITH PURCHASE ' + money(terms.claim), 1070, '600 22px Arial');
  center('REDEEM WITH PURCHASE ' + money(terms.redeem), 1115, '600 22px Arial');
  center('One-time use  •  Valid for 10 days', 1170, '500 20px Arial');
  center('EXPIRES: ' + new Date(coupon.expires_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }), 1225, '700 23px Arial', accent);
  center('THANK YOU FOR CHOOSING KFF', 1280, '600 17px Arial', accent);
  ctx.textAlign = 'start';
  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG export failed.')), 'image/png');
  });
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export default function KFFControl() {
  const [session, setSession] = useState<any>(null);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [email, setEmail] = useState('kushwah.foods@gmail.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [tab, setTab] = useState<'dashboard' | 'create' | 'redeem' | 'history'>('dashboard');
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [couponType, setCouponType] = useState<'golden' | 'silver'>('golden');
  const [createdCoupon, setCreatedCoupon] = useState<Coupon | null>(null);
  const [createdPng, setCreatedPng] = useState<Blob | null>(null);
  const [couponNumber, setCouponNumber] = useState('');
  const [checkedCoupon, setCheckedCoupon] = useState<Coupon | null>(null);
  const [purchaseAmount, setPurchaseAmount] = useState('');
  const [redemptionResult, setRedemptionResult] = useState<any>(null);
  const [historyQuery, setHistoryQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadData = async () => {
    setLoadingData(true);
    try {
      const [couponRes, redemptionRes, categoryRes] = await Promise.all([
        supabase.from('kff_coupons')
          .select('id,coupon_number,coupon_type,discount_amount,minimum_claim_purchase,minimum_redeem_purchase,minimum_eligible_purchase,created_at,expires_at,status,png_storage_path,redeemed_at,redeemed_by')
          .order('created_at', { ascending: false }).limit(500),
        supabase.from('kff_coupon_redemptions')
          .select('id,coupon_id,coupon_number,coupon_type,total_subtotal,discount_amount,final_payable,redeemed_at,redeemed_by')
          .order('redeemed_at', { ascending: false }).limit(1000),
        supabase.from('kff_coupon_eligible_categories')
          .select('category_name').eq('is_eligible', true).order('category_name')
      ]);
      if (couponRes.error) throw couponRes.error;
      if (redemptionRes.error) throw redemptionRes.error;
      if (categoryRes.error) throw categoryRes.error;
      setCoupons((couponRes.data || []) as Coupon[]);
      setRedemptions((redemptionRes.data || []) as Redemption[]);
      setCategories((categoryRes.data || []).map((row: any) => row.category_name));
    } catch (err: any) {
      setError(err.message || 'Could not load coupon data.');
    } finally {
      setLoadingData(false);
    }
  };

  const authorizeSession = async (nextSession: any) => {
    if (!nextSession) {
      setSession(null);
      setChecking(false);
      return;
    }
    const { data: allowed, error: checkError } = await supabase.rpc('is_admin');
    if (checkError || !allowed) {
      await supabase.auth.signOut();
      setSession(null);
      setError('This account is not authorised for the KFF admin panel.');
    } else {
      setSession(nextSession);
      await loadData();
    }
    setChecking(false);
  };

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(async ({ data, error: sessionError }) => {
      if (!mounted) return;
      if (sessionError) setError(sessionError.message);
      await authorizeSession(data.session);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
    });
    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signIn = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });
      if (authError || !data.user) throw authError || new Error('Sign in failed.');
      const { data: allowed, error: checkError } = await supabase.rpc('is_admin');
      if (checkError || !allowed) {
        await supabase.auth.signOut();
        throw new Error('This account is not listed as a KFF admin.');
      }
      setSession(data.session);
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Sign in failed.');
    } finally {
      setBusy(false);
      setChecking(false);
    }
  };

  const createCoupon = async () => {
    setBusy(true);
    setError('');
    setNotice('');
    setCreatedCoupon(null);
    setCreatedPng(null);
    try {
      const terms = TERMS[couponType];
      const { data: number, error: numberError } = await supabase.rpc('kff_next_typed_coupon_number', {
        p_coupon_type: couponType
      });
      if (numberError) throw numberError;
      if (!number) throw new Error('Could not generate a coupon number.');
      const expiresAt = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString();
      const { data, error: insertError } = await supabase.from('kff_coupons').insert({
        coupon_number: number,
        coupon_type: couponType,
        discount_amount: terms.discount,
        minimum_eligible_purchase: terms.redeem,
        minimum_claim_purchase: terms.claim,
        minimum_redeem_purchase: terms.redeem,
        created_by: session.user.id,
        expires_at: expiresAt
      }).select('*').single();
      if (insertError) throw insertError;
      const coupon = data as Coupon;
      const png = await buildCouponPng(coupon, categories);
      const storagePath = coupon.coupon_number + '.png';
      const { error: uploadError } = await supabase.storage.from('kff-coupons').upload(storagePath, png, {
        contentType: 'image/png',
        upsert: true
      });
      if (!uploadError) {
        const { error: pathError } = await supabase.from('kff_coupons')
          .update({ png_storage_path: storagePath }).eq('id', coupon.id);
        if (pathError) setNotice('Coupon created. PNG downloaded; storage path could not be saved.');
        else coupon.png_storage_path = storagePath;
      } else {
        setNotice('Coupon created. PNG downloaded locally; storage upload was unavailable.');
      }
      setCreatedCoupon(coupon);
      setCreatedPng(png);
      downloadBlob(png, storagePath);
      await loadData();
      setNotice(current => current || (typeLabel(couponType) + ' coupon created successfully.'));
    } catch (err: any) {
      setError(err.message || 'Coupon creation failed.');
    } finally {
      setBusy(false);
    }
  };

  const checkCoupon = async () => {
    setBusy(true);
    setError('');
    setNotice('');
    setCheckedCoupon(null);
    setRedemptionResult(null);
    setPurchaseAmount('');
    try {
      const number = couponNumber.trim().toUpperCase();
      if (!number) throw new Error('Enter a coupon ID first.');
      const { data, error: lookupError } = await supabase.from('kff_coupons')
        .select('id,coupon_number,coupon_type,discount_amount,minimum_claim_purchase,minimum_redeem_purchase,minimum_eligible_purchase,created_at,expires_at,status,png_storage_path,redeemed_at,redeemed_by')
        .eq('coupon_number', number).maybeSingle();
      if (lookupError) throw lookupError;
      if (!data) throw new Error('Coupon not found.');
      const coupon = data as Coupon;
      if (coupon.status !== 'active') throw new Error('Coupon is not active. Current status: ' + coupon.status + '.');
      if (new Date(coupon.expires_at).getTime() <= Date.now()) throw new Error('This coupon has expired.');
      setCheckedCoupon(coupon);
      setNotice('Coupon verified. Enter the total bill amount to continue.');
    } catch (err: any) {
      setError(err.message || 'Could not verify coupon.');
    } finally {
      setBusy(false);
    }
  };

  const confirmRedemption = async () => {
    if (!checkedCoupon) return;
    const amount = Number(purchaseAmount);
    const minimum = minimumToRedeem(checkedCoupon);
    if (!Number.isFinite(amount) || amount < minimum) {
      setError('Minimum purchase for this coupon is ' + money(minimum) + '.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const { data, error: redeemError } = await supabase.rpc('redeem_kff_coupon', {
        p_coupon_number: checkedCoupon.coupon_number,
        p_purchase_amount: amount
      });
      if (redeemError) throw redeemError;
      setRedemptionResult(data);
      setNotice('Coupon redeemed successfully.');
      setCheckedCoupon(null);
      setCouponNumber('');
      setPurchaseAmount('');
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Redemption failed.');
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setCoupons([]);
    setRedemptions([]);
    setCheckedCoupon(null);
    setCouponNumber('');
    setPassword('');
  };

  const activeCoupons = coupons.filter(c => c.status === 'active' && new Date(c.expires_at).getTime() > Date.now());
  const expiredCoupons = coupons.filter(c => c.status !== 'redeemed' && new Date(c.expires_at).getTime() <= Date.now());
  const grossSales = redemptions.reduce((sum, row) => sum + Number(row.total_subtotal || 0), 0);
  const discounts = redemptions.reduce((sum, row) => sum + Number(row.discount_amount || 0), 0);
  const netSales = redemptions.reduce((sum, row) => sum + Number(row.final_payable || 0), 0);
  const filteredHistory = useMemo(() => redemptions.filter(row =>
    row.coupon_number.toLowerCase().includes(historyQuery.trim().toLowerCase()) ||
    typeLabel(row.coupon_type).toLowerCase().includes(historyQuery.trim().toLowerCase())
  ), [redemptions, historyQuery]);
  const previewAmount = Number(purchaseAmount);
  const previewMinimum = checkedCoupon ? minimumToRedeem(checkedCoupon) : 0;
  const previewValid = Boolean(checkedCoupon && Number.isFinite(previewAmount) && previewAmount >= previewMinimum);
  const previewDiscount = checkedCoupon ? Number(checkedCoupon.discount_amount) : 0;
  const previewPayable = previewValid ? Math.max(0, previewAmount - previewDiscount) : 0;

  if (checking) {
    return <div className="min-h-screen bg-[#101820] text-white grid place-items-center"><RefreshCw className="animate-spin" /></div>;
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-[#101820] text-white flex items-center justify-center p-5">
        <form onSubmit={signIn} className="w-full max-w-md rounded-3xl border border-white/10 bg-[#18232d] p-8 shadow-2xl">
          <div className="mb-7 flex items-center gap-3">
            <div className="rounded-2xl bg-[#f26a45] p-3"><ShieldCheck size={26} /></div>
            <div><p className="text-xs tracking-[.22em] text-[#f6a58d]">KFF CONTROL</p><h1 className="text-2xl font-black">Admin sign in</h1></div>
          </div>
          <p className="mb-6 text-sm text-slate-400">Sign in with your existing Kushwah Fast Food admin account.</p>
          <label className="mb-2 block text-xs font-bold text-slate-300">ADMIN EMAIL</label>
          <input type="email" value={email} onChange={event => setEmail(event.target.value)} className="mb-4 w-full rounded-xl border border-white/10 bg-[#101820] px-4 py-3 outline-none focus:border-[#f26a45]" required />
          <label className="mb-2 block text-xs font-bold text-slate-300">PASSWORD</label>
          <input type="password" value={password} onChange={event => setPassword(event.target.value)} className="mb-4 w-full rounded-xl border border-white/10 bg-[#101820] px-4 py-3 outline-none focus:border-[#f26a45]" required />
          {error && <p className="mb-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
          <button disabled={busy} className="w-full rounded-xl bg-[#f26a45] px-4 py-3 font-bold text-white disabled:opacity-50">{busy ? 'Signing in…' : 'Sign in securely'}</button>
          <a href="/" className="mt-5 flex items-center justify-center text-sm text-slate-400 hover:text-white">Back to store</a>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f2ee] text-[#17212b]">
      <header className="bg-[#101820] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#f26a45] p-2.5"><Ticket size={22} /></div>
            <div><p className="text-[10px] tracking-[.25em] text-[#f6a58d]">KUSHWAH FAST FOOD</p><h1 className="text-xl font-black">Coupon Control</h1></div>
          </div>
          <button onClick={logout} className="flex items-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-sm text-slate-300 hover:bg-white/10"><LogOut size={16} /> Logout</button>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-xs font-black tracking-[.2em] text-[#e65e3c]">ADMIN WORKSPACE</p><h2 className="mt-1 text-3xl font-black">Coupon operations</h2><p className="text-sm text-slate-500">Golden and Silver cards, single-use validation and redemption history.</p></div>
          <button onClick={() => void loadData()} disabled={loadingData} className="inline-flex items-center gap-2 rounded-xl border border-[#dcd7cf] bg-white px-4 py-2.5 text-sm font-bold"><RefreshCw size={15} className={loadingData ? 'animate-spin' : ''} /> Refresh</button>
        </div>

        {error && <div className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"><span>{error}</span><button onClick={() => setError('')}><X size={16} /></button></div>}
        {notice && <div className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"><span>{notice}</span><button onClick={() => setNotice('')}><X size={16} /></button></div>}

        <div className="mb-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'Total coupons', value: coupons.length, icon: Ticket },
            { label: 'Coupons remaining', value: activeCoupons.length, icon: BadgeCheck },
            { label: 'Total discount given', value: money(discounts), icon: CircleDollarSign },
            { label: 'Redeemed sales', value: money(netSales), icon: Wallet }
          ].map(item => {
            const Icon = item.icon;
            return <div key={item.label} className="rounded-2xl border border-[#e7e2db] bg-white p-5"><div className="flex items-center justify-between text-sm text-slate-500"><span>{item.label}</span><Icon size={18} className="text-[#e65e3c]" /></div><p className="mt-2 text-3xl font-black">{item.value}</p></div>;
          })}
        </div>

        <div className="mb-6 flex flex-wrap gap-2 rounded-2xl border border-[#e7e2db] bg-white p-2">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: Wallet },
            { id: 'create', label: 'Create coupon', icon: Plus },
            { id: 'redeem', label: 'Redeem coupon', icon: CheckCircle2 },
            { id: 'history', label: 'Coupon history', icon: History }
          ].map(item => {
            const Icon = item.icon;
            const active = tab === item.id;
            return <button key={item.id} onClick={() => { setTab(item.id as any); setError(''); setNotice(''); }} className={'flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold ' + (active ? 'bg-[#101820] text-white' : 'text-slate-500 hover:bg-slate-100')}><Icon size={16} />{item.label}</button>;
          })}
        </div>

        {tab === 'dashboard' && (
          <section className="space-y-6">
            <div><p className="text-xs font-black tracking-[.2em] text-[#e65e3c]">OVERVIEW</p><h3 className="mt-1 text-2xl font-black">Performance</h3><p className="text-sm text-slate-500">A quick view of coupon activity and sales.</p></div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ['Gross bill value', money(grossSales)],
                ['Total sales after discount', money(netSales)],
                ['Total discounts', money(discounts)],
                ['Expired coupons', expiredCoupons.length]
              ].map(([label, value]) => <div key={label} className="rounded-2xl border border-[#e7e2db] bg-white p-5"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-2xl font-black">{value}</p></div>)}
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              {(['golden', 'silver'] as const).map(type => {
                const cardCoupons = coupons.filter(c => c.coupon_type === type);
                const active = cardCoupons.filter(c => c.status === 'active' && new Date(c.expires_at).getTime() > Date.now()).length;
                const redeemed = redemptions.filter(r => r.coupon_type === type).length;
                const terms = TERMS[type];
                return <div key={type} className="rounded-2xl border border-[#e7e2db] bg-white p-6">
                  <div className="flex items-center justify-between"><div><p className="text-xs font-black tracking-[.18em] text-slate-500">{terms.title.toUpperCase()}</p><h4 className="mt-1 text-2xl font-black">{money(terms.discount)} off</h4></div><span className={'rounded-full px-3 py-1 text-xs font-black ' + (type === 'golden' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700')}>{type.toUpperCase()}</span></div>
                  <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Created</p><p className="text-xl font-black">{cardCoupons.length}</p></div>
                    <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Active</p><p className="text-xl font-black">{active}</p></div>
                    <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Redeemed</p><p className="text-xl font-black">{redeemed}</p></div>
                  </div>
                  <p className="mt-4 text-sm text-slate-500">Claim from {money(terms.claim)} purchase · Redeem from {money(terms.redeem)} purchase · Valid 10 days</p>
                </div>;
              })}
            </div>
            <div className="rounded-2xl border border-[#e7e2db] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3"><div><h4 className="text-lg font-black">Recent redemptions</h4><p className="text-sm text-slate-500">Latest coupon activity.</p></div><button onClick={() => setTab('history')} className="text-sm font-bold text-[#e65e3c]">View full history</button></div>
              {redemptions.slice(0, 5).length === 0 ? <p className="mt-5 text-sm text-slate-500">No redemptions yet.</p> : <div className="mt-4 divide-y">{redemptions.slice(0, 5).map(row => <div key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"><div><p className="font-bold">{row.coupon_number} <span className="ml-2 text-xs text-slate-500">{typeLabel(row.coupon_type)}</span></p><p className="text-xs text-slate-500">{formatDate(row.redeemed_at)}</p></div><div className="text-right"><p className="font-black">{money(row.final_payable)}</p><p className="text-xs text-slate-500">{money(row.discount_amount)} discount</p></div></div>)}</div>}
            </div>
          </section>
        )}

        {tab === 'create' && (
          <section className="grid gap-5 lg:grid-cols-[1fr_1fr]">
            <div className="rounded-2xl border border-[#e7e2db] bg-white p-6">
              <p className="text-xs font-black tracking-[.2em] text-[#e65e3c]">NEW COUPON</p><h3 className="mt-2 text-2xl font-black">Create a card</h3><p className="mt-1 text-sm text-slate-500">Each coupon is unique, single-use and valid for 10 days.</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {(['golden', 'silver'] as const).map(type => {
                  const terms = TERMS[type];
                  const selected = couponType === type;
                  return <button type="button" key={type} onClick={() => setCouponType(type)} className={'rounded-2xl border-2 p-4 text-left transition ' + (selected ? (type === 'golden' ? 'border-amber-500 bg-amber-50' : 'border-slate-500 bg-slate-50') : 'border-slate-100 bg-white hover:border-slate-300')}>
                    <div className="flex items-center justify-between"><span className="text-xs font-black tracking-wider">{terms.title.toUpperCase()}</span>{selected && <CheckCircle2 size={18} />}</div>
                    <p className="mt-3 text-3xl font-black">{money(terms.discount)} OFF</p>
                    <p className="mt-2 text-xs text-slate-500">Claim from {money(terms.claim)}</p>
                    <p className="text-xs text-slate-500">Redeem from {money(terms.redeem)}</p>
                  </button>;
                })}
              </div>
              <div className="mt-5 rounded-xl bg-slate-50 p-4">
                <div className="flex justify-between text-sm"><span className="text-slate-500">Eligible on</span><span className="text-right font-bold">{categories.join(' • ') || 'Cakes • Pastry • Fast Food • Decoration Items'}</span></div>
                <div className="mt-3 flex justify-between text-sm"><span className="text-slate-500">Expiry</span><span className="font-bold">10 days from creation</span></div>
                <div className="mt-3 flex justify-between text-sm"><span className="text-slate-500">Usage</span><span className="font-bold">One time only</span></div>
              </div>
              <button onClick={() => void createCoupon()} disabled={busy} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#101820] px-5 py-3.5 font-bold text-white disabled:opacity-50"><Plus size={17} />{busy ? 'Creating…' : 'Create ' + TERMS[couponType].title}</button>
            </div>
            <div className="rounded-2xl border border-[#e7e2db] bg-white p-6">
              <p className="text-xs font-black tracking-[.2em] text-slate-400">COUPON PREVIEW</p>
              <div className={'mt-4 overflow-hidden rounded-2xl border p-6 text-center text-white shadow-xl ' + (couponType === 'golden' ? 'border-amber-500/50 bg-gradient-to-br from-[#0a0a08] via-[#2b230f] to-black' : 'border-slate-400/50 bg-gradient-to-br from-[#0b1118] via-[#283442] to-black')}>
                <p className={'text-xs font-bold tracking-[.3em] ' + (couponType === 'golden' ? 'text-amber-300' : 'text-slate-300')}>KUSHWAH FAST FOOD</p>
                <p className="mt-8 text-3xl font-black tracking-wider">{TERMS[couponType].title.toUpperCase()}</p>
                <p className={'mt-5 text-5xl font-black ' + (couponType === 'golden' ? 'text-amber-300' : 'text-slate-200')}>{money(TERMS[couponType].discount)} OFF</p>
                <div className="mx-auto my-6 h-px max-w-xs bg-white/25" />
                <p className="font-mono text-sm">KFF-{couponType === 'golden' ? 'G' : 'S'}-0001</p>
                <p className="mt-6 text-xs font-bold tracking-widest">ELIGIBLE ON</p>
                <p className="mt-2 text-sm">{categories.join(' • ') || 'Cakes • Pastry • Fast Food • Decoration Items'}</p>
                <div className="mt-7 space-y-1 text-sm text-white/80"><p>Claim from {money(TERMS[couponType].claim)} purchase</p><p>Redeem from {money(TERMS[couponType].redeem)} purchase</p><p>One-time use · 10 days validity</p></div>
              </div>
              {createdCoupon && <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4"><p className="font-bold text-emerald-800">Coupon created: {createdCoupon.coupon_number}</p><p className="mt-1 text-sm text-emerald-700">The PNG has been downloaded to this device.</p><button type="button" onClick={() => createdPng && downloadBlob(createdPng, createdCoupon.coupon_number + '.png')} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#101820] px-4 py-2 text-sm font-bold text-white"><Download size={15} /> Download PNG again</button></div>}
            </div>
          </section>
        )}

        {tab === 'redeem' && (
          <section className="mx-auto max-w-3xl rounded-2xl border border-[#e7e2db] bg-white p-6">
            <p className="text-xs font-black tracking-[.2em] text-[#e65e3c]">ONE-TIME REDEMPTION</p><h3 className="mt-2 text-2xl font-black">Redeem coupon</h3><p className="mt-1 text-sm text-slate-500">Enter the coupon ID, verify it, then enter only the total bill amount.</p>
            {!checkedCoupon && !redemptionResult && <div className="mt-6">
              <label className="block text-sm font-bold">Coupon ID</label>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row"><input value={couponNumber} onChange={event => setCouponNumber(event.target.value.toUpperCase())} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); void checkCoupon(); } }} placeholder="KFF-G-0001 or KFF-S-0001" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 font-mono uppercase outline-none focus:border-[#e65e3c]" /><button onClick={() => void checkCoupon()} disabled={busy || !couponNumber.trim()} className="rounded-xl bg-[#101820] px-5 py-3 font-bold text-white disabled:opacity-50">{busy ? 'Checking…' : 'Verify coupon'}</button></div>
            </div>}
            {checkedCoupon && <div className="mt-6">
              <div className={'rounded-xl border p-4 ' + (checkedCoupon.coupon_type === 'golden' ? 'border-amber-200 bg-amber-50' : checkedCoupon.coupon_type === 'silver' ? 'border-slate-300 bg-slate-50' : 'border-blue-200 bg-blue-50')}>
                <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-mono text-lg font-black">{checkedCoupon.coupon_number}</p><span className="rounded-full bg-white px-3 py-1 text-xs font-black">{typeLabel(checkedCoupon.coupon_type)} CARD</span></div>
                <div className="mt-3 grid gap-3 sm:grid-cols-3"><div><p className="text-xs text-slate-500">Discount</p><p className="text-xl font-black">{money(checkedCoupon.discount_amount)}</p></div><div><p className="text-xs text-slate-500">Minimum bill</p><p className="text-xl font-black">{money(minimumToRedeem(checkedCoupon))}</p></div><div><p className="text-xs text-slate-500">Expires</p><p className="text-sm font-bold">{formatDate(checkedCoupon.expires_at)}</p></div></div>
              </div>
              <label className="mt-6 block text-sm font-bold">Total purchase amount (₹)<input type="number" min={minimumToRedeem(checkedCoupon)} step="0.01" value={purchaseAmount} onChange={event => setPurchaseAmount(event.target.value)} placeholder="Enter total bill amount" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-lg font-bold outline-none focus:border-[#e65e3c]" /></label>
              {purchaseAmount && <div className="mt-4 rounded-xl bg-slate-50 p-4">
                <div className="flex justify-between text-sm"><span className="text-slate-500">Purchase amount</span><span className="font-bold">{money(previewAmount || 0)}</span></div>
                <div className="mt-2 flex justify-between text-sm"><span className="text-slate-500">Coupon discount</span><span className="font-bold text-emerald-700">−{money(previewDiscount)}</span></div>
                <div className="mt-3 flex justify-between border-t border-slate-200 pt-3"><span className="font-black">Final payable</span><span className="text-xl font-black">{previewValid ? money(previewPayable) : '—'}</span></div>
                {!previewValid && <p className="mt-2 text-xs font-semibold text-red-600">Minimum purchase is {money(previewMinimum)}.</p>}
              </div>}
              <div className="mt-5 flex flex-wrap gap-3"><button onClick={() => void confirmRedemption()} disabled={busy || !previewValid} className="rounded-xl bg-[#e65e3c] px-5 py-3 font-bold text-white disabled:opacity-40">{busy ? 'Redeeming…' : 'Confirm redemption'}</button><button onClick={() => { setCheckedCoupon(null); setCouponNumber(''); setPurchaseAmount(''); }} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold">Cancel</button></div>
            </div>}
            {redemptionResult && <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5"><div className="flex items-center gap-2 text-emerald-800"><CheckCircle2 size={22} /><h4 className="text-lg font-black">Redemption successful</h4></div><p className="mt-2 font-mono font-bold">{redemptionResult.coupon_number}</p><div className="mt-4 grid gap-3 sm:grid-cols-3"><div><p className="text-xs text-slate-500">Purchase</p><p className="text-xl font-black">{money(redemptionResult.purchase_amount)}</p></div><div><p className="text-xs text-slate-500">Discount</p><p className="text-xl font-black text-emerald-700">{money(redemptionResult.discount_amount)}</p></div><div><p className="text-xs text-slate-500">Final payable</p><p className="text-xl font-black">{money(redemptionResult.final_payable)}</p></div></div><button onClick={() => { setRedemptionResult(null); setTab('redeem'); }} className="mt-4 rounded-lg bg-[#101820] px-4 py-2 text-sm font-bold text-white">Redeem another coupon</button></div>}
          </section>
        )}

        {tab === 'history' && (
          <section className="rounded-2xl border border-[#e7e2db] bg-white p-6">
            <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-black tracking-[.2em] text-[#e65e3c]">RECORDS</p><h3 className="mt-1 text-2xl font-black">Coupon history</h3><p className="text-sm text-slate-500">Select a coupon row to see its full transaction summary.</p></div><div className="relative w-full sm:w-72"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={historyQuery} onChange={event => setHistoryQuery(event.target.value)} placeholder="Search coupon ID or card type" className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#e65e3c]" /></div></div>
            {filteredHistory.length === 0 ? <p className="mt-6 rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">No coupon redemptions found.</p> : <div className="mt-5 space-y-3">
              {filteredHistory.map(row => {
                const expanded = expandedId === row.id;
                return <div key={row.id} className="overflow-hidden rounded-xl border border-slate-200">
                  <button onClick={() => setExpandedId(expanded ? null : row.id)} className="flex w-full flex-wrap items-center justify-between gap-3 p-4 text-left hover:bg-slate-50">
                    <div><p className="font-mono font-black">{row.coupon_number}</p><p className="mt-1 text-xs text-slate-500">{typeLabel(row.coupon_type)} · {formatDate(row.redeemed_at)}</p></div>
                    <div className="flex items-center gap-5"><div className="text-right"><p className="font-black">{money(row.final_payable)}</p><p className="text-xs text-slate-500">−{money(row.discount_amount)} discount</p></div><ChevronDown size={18} className={'transition ' + (expanded ? 'rotate-180' : '')} /></div>
                  </button>
                  {expanded && <div className="grid gap-4 border-t border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div><p className="text-xs text-slate-500">Purchase amount</p><p className="font-black">{money(row.total_subtotal)}</p></div>
                    <div><p className="text-xs text-slate-500">Discount</p><p className="font-black text-emerald-700">{money(row.discount_amount)}</p></div>
                    <div><p className="text-xs text-slate-500">Final payable</p><p className="font-black">{money(row.final_payable)}</p></div>
                    <div><p className="text-xs text-slate-500">Redeemed on</p><p className="text-sm font-bold">{formatDate(row.redeemed_at)}</p></div>
                    <div className="sm:col-span-2 lg:col-span-4"><p className="text-xs text-slate-500">Customer</p><p className="text-sm font-semibold">Customer name was not captured in the existing coupon records.</p><p className="mt-1 text-xs text-slate-500">Admin user ID: {row.redeemed_by || 'Not recorded'}</p></div>
                  </div>}
                </div>;
              })}
            </div>}
          </section>
        )}
        <p className="mt-8 text-center text-xs text-slate-400">KFF Coupon Control · Golden and Silver coupon rules</p>
      </main>
    </div>
  );
}

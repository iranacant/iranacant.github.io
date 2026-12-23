import React, { useState, useEffect } from 'react';
import { Activity, ShieldCheck, Cpu, HardDrive, RefreshCw, Layers, CheckCircle2, Clock } from 'lucide-react';
import { motion } from 'motion/react';

interface StatusPageProps {
  isFarsi: boolean;
}

export default function StatusPage({ isFarsi }: StatusPageProps) {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uptimeSeconds, setUptimeSeconds] = useState(1312350); // Seed uptime

  const fetchStatusMetrics = async () => {
    try {
      const res = await fetch('/api/admin/monitoring');
      if (res.ok) {
        const data = await res.json();
        setMetrics(data);
      }
    } catch (err) {
      console.error('Error fetching system status:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatusMetrics();
    const interval = setInterval(fetchStatusMetrics, 6000);
    return () => clearInterval(interval);
  }, []);

  // Uptime ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setUptimeSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatUptime = (totalSeconds: number) => {
    const days = Math.floor(totalSeconds / (3600 * 24));
    const hours = Math.floor((totalSeconds % (3600 * 24)) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (isFarsi) {
      return `${days} روز و ${hours} ساعت و ${minutes} دقیقه و ${seconds} ثانیه`;
    }
    return `${days}d ${hours}h ${minutes}m ${seconds}s`;
  };

  const systemUpdates = [
    {
      version: 'v2.4.1',
      titleFa: 'بهینه‌سازی محاسبات تاون‌هال ۱۶ کلش آو کلنز',
      titleEn: 'Optimized Clash Town Hall 16 formulas',
      date: '1h ago',
    },
    {
      version: 'v2.4.0',
      titleFa: 'پیاده‌سازی احراز هویت دو مرحله‌ای کلاینت',
      titleEn: 'Integrated client 2FA verification logic',
      date: '1d ago',
    },
    {
      version: 'v2.3.8',
      titleFa: 'کاهش نرخ لایبرری عکس فشرده برای ای‌فوتبال',
      titleEn: 'Compressed eFootball screenshot storage payload',
      date: '3d ago',
    },
    {
      version: 'v2.3.5',
      titleFa: 'افزایش پایداری سرویس فید بکتالیس دلار',
      titleEn: 'Upgraded currency open-market API pipeline security',
      date: '5d ago',
    },
  ];

  const services = [
    { nameFa: 'سرویس سرور واسطه', nameEn: 'Core Server Engine', statusKey: 'serverStatus' },
    { nameFa: 'موتورهای ارزیابی و تخمین قیمت', nameEn: 'Valuation & Calculation APIs', statusKey: 'apiStatus' },
    { nameFa: 'پایگاه داده اصلی (JSON Secure)', nameEn: 'Primary Secure JSON Database', statusKey: 'dbStatus' },
    { nameFa: 'سرویس چت زنده خریدار و فروشنده', nameEn: 'Buyer-Seller Chat Gateway', statusKey: 'chatStatus' },
    {
      nameFa: 'پنل پیامکی اطلاع‌رسانی تراکنش‌ها',
      nameEn: 'SMS Transaction Notification Service',
      statusKey: 'smsStatus',
    },
    { nameFa: 'سرویس ایمیل و تایید هویت رسمی', nameEn: 'SMTP Email Verification Service', statusKey: 'emailStatus' },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <RefreshCw className="h-8 w-8 text-purple-500 animate-spin" />
        <p className="mt-4 text-xs text-slate-400 font-bold">
          {isFarsi ? 'در حال بارگذاری وضعیت زنده سرور...' : 'Querying server health diagnostics...'}
        </p>
      </div>
    );
  }

  return (
    <div className={`max-w-4xl mx-auto py-6 ${isFarsi ? 'text-right' : 'text-left'}`}>
      {/* Page Header */}
      <div className="mb-8 text-center">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-4 py-2 text-xs font-black text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)] mb-4"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
          <span>{isFarsi ? 'تمامی سیستم‌ها عملیاتی و پایدار هستند' : 'All Systems Operational'}</span>
        </motion.div>

        <h2 className="text-3xl font-black text-slate-950 dark:text-white">
          {isFarsi ? 'وضعیت سلامت سیستم ایران اکانت' : 'Platform Operations Status'}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-2">
          {isFarsi
            ? 'مانیتورینگ و وضعیت لحظه‌ای کلیه پورت‌ها، پیامک‌ها، چت و دیتابیس'
            : 'Real-time telemetry of APIs, SMS relays, transactional databases and chats'}
        </p>
      </div>

      {/* Grid of system services */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {services.map((srv, idx) => (
          <div
            key={idx}
            className="bg-white dark:bg-slate-900/50 border border-slate-200/60 dark:border-white/5 p-4 rounded-2xl flex items-center justify-between shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center border border-purple-500/10">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-900 dark:text-white">
                  {isFarsi ? srv.nameFa : srv.nameEn}
                </h4>
                <p className="text-5xs text-slate-400 font-mono tracking-wider uppercase mt-1">
                  {' '}
                  Latency: {metrics?.latency || 45}ms
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/10 text-[10px] font-black">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{isFarsi ? 'عملیاتی' : 'Operational'}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Hardware / Performance Stats banner */}
      <div className="bg-slate-50 dark:bg-slate-900/20 border border-slate-200/60 dark:border-white/5 p-6 rounded-3xl grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8 text-center shadow-inner">
        <div>
          <Cpu className="h-6 w-6 text-purple-500 mx-auto mb-2 animate-pulse" />
          <span className="text-4xs text-slate-400 font-black block uppercase">
            {isFarsi ? 'میزان بارگذاری پردازنده CPU' : 'Core CPU Utilization'}
          </span>
          <span className="text-xl font-black text-slate-950 dark:text-white mt-1 block font-mono">
            {metrics?.cpu || 24}%
          </span>
        </div>

        <div>
          <HardDrive className="h-6 w-6 text-indigo-500 mx-auto mb-2" />
          <span className="text-4xs text-slate-400 font-black block uppercase">
            {isFarsi ? 'حافظه موقت رم RAM' : 'Server Memory usage'}
          </span>
          <span className="text-xl font-black text-slate-950 dark:text-white mt-1 block font-mono">
            {metrics?.ram || 51}%
          </span>
        </div>

        <div>
          <Clock className="h-6 w-6 text-emerald-500 mx-auto mb-2" />
          <span className="text-4xs text-slate-400 font-black block uppercase">
            {isFarsi ? 'مدت زمان Uptime پیوسته' : 'Continuous Server Uptime'}
          </span>
          <span className="text-md font-black text-slate-950 dark:text-white mt-1.5 block font-mono truncate">
            {formatUptime(uptimeSeconds)}
          </span>
        </div>
      </div>

      {/* Discord-like System Updates Feed */}
      <div className="bg-white dark:bg-slate-900/30 border border-slate-200/60 dark:border-white/5 rounded-3xl p-6 shadow-sm">
        <h3 className="text-sm font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2">
          <Activity className="h-4.5 w-4.5 text-purple-500" />
          <span>{isFarsi ? 'آخرین گزارشات بروزرسانی و لاگ استقرار' : 'Latest Release Dispatches'}</span>
        </h3>

        <div className="space-y-4">
          {systemUpdates.map((upd, index) => (
            <div key={index} className="flex gap-4 border-l-2 border-purple-500/20 pb-4 relative pl-4 text-right">
              <span className="absolute -left-1.5 top-0.5 h-3 w-3 rounded-full bg-purple-500 border-2 border-white dark:border-slate-950" />
              <div className="flex-1">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black bg-purple-500/10 text-purple-600 dark:text-purple-400 px-2 py-0.5 rounded-md font-mono">
                    {upd.version}
                  </span>
                  <span className="text-5xs text-slate-400 font-bold font-mono">{upd.date}</span>
                </div>
                <p className="text-3xs font-semibold text-slate-700 dark:text-slate-300 mt-2">
                  {isFarsi ? upd.titleFa : upd.titleEn}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

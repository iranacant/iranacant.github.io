import React, { useState, useEffect, useRef } from 'react';
import { Search, Terminal, ArrowRight, X, User, Ticket, Gamepad, Settings, ShieldAlert, Activity } from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  isFarsi: boolean;
  setCurrentTab: (tab: string) => void;
  isAdmin: boolean;
  onNavigateAdminSubTab?: (subTab: string) => void;
}

export default function CommandPalette({
  isOpen,
  onClose,
  isFarsi,
  setCurrentTab,
  isAdmin,
  onNavigateAdminSubTab,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        onClose();
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Define searchable shortcuts
  const items = [
    {
      id: 'home',
      category: isFarsi ? 'صفحات سایت' : 'Navigation',
      label: isFarsi ? 'برو به صفحه اصلی' : 'Go to Home Page',
      labelEn: 'Go to Home Page',
      icon: Gamepad,
      action: () => {
        setCurrentTab('home');
        onClose();
      },
    },
    {
      id: 'valuation',
      category: isFarsi ? 'صفحات سایت' : 'Navigation',
      label: isFarsi ? 'بخش تخمین قیمت آنلاین بازی‌ها' : 'Launch Valuation Engines',
      labelEn: 'Launch Valuation Engines',
      icon: Terminal,
      action: () => {
        setCurrentTab('valuation');
        onClose();
      },
    },
    {
      id: 'escrow',
      category: isFarsi ? 'صفحات سایت' : 'Navigation',
      label: isFarsi ? 'بخش معامله واسطه‌ای ایمن' : 'Open Safe Escrow Panel',
      labelEn: 'Open Safe Escrow Panel',
      icon: Activity,
      action: () => {
        setCurrentTab('escrow');
        onClose();
      },
    },
    {
      id: 'support',
      category: isFarsi ? 'صفحات سایت' : 'Navigation',
      label: isFarsi ? 'ارسال پیام پشتیبانی و تیکت' : 'Contact Support & Help Desk',
      labelEn: 'Contact Support & Help Desk',
      icon: ShieldAlert,
      action: () => {
        setCurrentTab('support');
        onClose();
      },
    },
    {
      id: 'dashboard',
      category: isFarsi ? 'صفحات سایت' : 'Navigation',
      label: isFarsi ? 'پیگیری تیکت‌ها و گواهی‌ها' : 'My Personal Dashboard',
      labelEn: 'My Personal Dashboard',
      icon: User,
      action: () => {
        setCurrentTab('dashboard');
        onClose();
      },
    },
  ];

  // Admin exclusive shortcuts
  if (isAdmin) {
    items.push(
      {
        id: 'admin-analytics',
        category: isFarsi ? 'پنل مدیریت (ادمین)' : 'Admin Actions',
        label: isFarsi ? 'داشبورد نمودارها و آمار پیشرفته' : 'View Admin Analytics Dashboard',
        labelEn: 'View Admin Analytics Dashboard',
        icon: Activity,
        action: () => {
          setCurrentTab('dashboard');
          if (onNavigateAdminSubTab) onNavigateAdminSubTab('analytics');
          onClose();
        },
      },
      {
        id: 'admin-users',
        category: isFarsi ? 'پنل مدیریت (ادمین)' : 'Admin Actions',
        label: isFarsi ? 'مدیریت و فیلتر کاربران (بستن حساب / تغییر نقش)' : 'Manage Platform Users',
        labelEn: 'Manage Platform Users',
        icon: User,
        action: () => {
          setCurrentTab('dashboard');
          if (onNavigateAdminSubTab) onNavigateAdminSubTab('users');
          onClose();
        },
      },
      {
        id: 'admin-settings',
        category: isFarsi ? 'پنل مدیریت (ادمین)' : 'Admin Actions',
        label: isFarsi ? 'تنظیمات و تغییر محتوای کل سایت (CMS)' : 'Configure Site Content & CMS',
        labelEn: 'Configure Site Content & CMS',
        icon: Settings,
        action: () => {
          setCurrentTab('dashboard');
          if (onNavigateAdminSubTab) onNavigateAdminSubTab('settings');
          onClose();
        },
      },
      {
        id: 'admin-logs',
        category: isFarsi ? 'پنل مدیریت (ادمین)' : 'Admin Actions',
        label: isFarsi ? 'مشاهده لاگ‌های امنیتی و رویدادها' : 'View Server Security Logs',
        labelEn: 'View Server Security Logs',
        icon: Terminal,
        action: () => {
          setCurrentTab('dashboard');
          if (onNavigateAdminSubTab) onNavigateAdminSubTab('logs');
          onClose();
        },
      },
      {
        id: 'admin-database',
        category: isFarsi ? 'پنل مدیریت (ادمین)' : 'Admin Actions',
        label: isFarsi ? 'کنسول مدیریت دیتابیس SQL' : 'Open Database SQL Terminal',
        labelEn: 'Open Database SQL Terminal',
        icon: Terminal,
        action: () => {
          setCurrentTab('dashboard');
          if (onNavigateAdminSubTab) onNavigateAdminSubTab('database');
          onClose();
        },
      },
    );
  }

  // Filter items
  const filtered = items.filter((item) => {
    const term = query.toLowerCase();
    return (
      item.label.toLowerCase().includes(term) ||
      item.labelEn.toLowerCase().includes(term) ||
      item.category.toLowerCase().includes(term)
    );
  });

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filtered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filtered.length) % Math.max(1, filtered.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        filtered[selectedIndex].action();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-sm flex items-start justify-center pt-[15vh] p-4">
      <div
        ref={containerRef}
        className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Search header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 dark:border-slate-800">
          <Search className="h-5 w-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none border-none py-1"
            placeholder={
              isFarsi
                ? 'بنویسید: تنظیمات، کاربر، تیکت، پنل، یا میانبرها...'
                : 'Type a command, page name or navigation shortcut...'
            }
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
          />
          <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-400 shrink-0">
            {' '}
            ESC
          </kbd>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-[320px] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">
              {isFarsi ? 'هیچ دستور یا میانبری یافت نشد.' : 'No commands or settings found matching query.'}
            </div>
          ) : (
            <div>
              {/* Group items by category */}
              {Array.from(new Set(filtered.map((f) => f.category))).map((cat) => (
                <div key={cat} className="mb-2">
                  <div className="px-3 py-1 text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                    {cat}
                  </div>
                  <div className="space-y-0.5">
                    {filtered
                      .filter((f) => f.category === cat)
                      .map((item, idx) => {
                        const globalIdx = filtered.indexOf(item);
                        const isSelected = globalIdx === selectedIndex;
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            onClick={item.action}
                            className={`w-full text-right flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                              isSelected
                                ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/50 border border-transparent'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Icon
                                className={`h-4 w-4 shrink-0 ${isSelected ? 'text-purple-500' : 'text-slate-400'}`}
                              />
                              <span className="truncate">{isFarsi ? item.label : item.labelEn}</span>
                            </div>
                            {isSelected && <ArrowRight className={`h-3 w-3 shrink-0 ${isFarsi ? 'rotate-180' : ''}`} />}
                          </button>
                        );
                      })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Keyboard instructions footer */}
        <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-between items-center text-[10px] text-slate-400">
          <div className="flex items-center gap-1.5">
            <kbd className="rounded bg-slate-100 dark:bg-slate-800 px-1 py-0.5 border border-slate-200 dark:border-slate-700 font-mono">
              ↑↓
            </kbd>
            <span>{isFarsi ? 'حرکت' : 'Navigate'}</span>
            <kbd className="rounded bg-slate-100 dark:bg-slate-800 px-1 py-0.5 border border-slate-200 dark:border-slate-700 font-mono">
              ↵
            </kbd>
            <span>{isFarsi ? 'انتخاب' : 'Select'}</span>
          </div>
          <div>{isFarsi ? 'ایران اکانت - فرمان کدهای ادمین' : 'Iran Account - Command Palette'}</div>
        </div>
      </div>
    </div>
  );
}

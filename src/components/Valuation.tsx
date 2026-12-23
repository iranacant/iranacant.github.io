import React, { useState, useEffect, useRef } from 'react';
import { GameType, PricingFormulas } from '../types';
import { gamesList, calculateRealGamePrice, GameMetadata } from '../gamesData';
import {
  Calculator,
  Award,
  ShieldAlert,
  Sparkles,
  Check,
  Upload,
  ShieldCheck,
  HelpCircle,
  Search,
  ArrowRight,
  ArrowLeft,
  FileText,
  Star,
  Shield,
  TrendingUp,
  Info,
  Printer,
  Sparkle,
  PlayCircle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ValuationProps {
  isFarsi: boolean;
  formulas: PricingFormulas;
  onAddEFootballTicket: (payload: {
    teamStrength: number;
    epicPlayers: number;
    legendPlayers: number;
    gpPoints: number;
    coins: number;
    screenshotBase64: string;
    addMessage: string;
  }) => void;
  onAddValuationTicket: (game: string, stats: string, calculatedValue: number) => void;
  onAddManualValuationTicket: (payload: {
    id?: string;
    game: string;
    details: any;
    screenshotBase64: string;
    addMessage: string;
  }) => void;
}

export default function Valuation({
  isFarsi,
  formulas,
  onAddEFootballTicket,
  onAddValuationTicket,
  onAddManualValuationTicket,
}: ValuationProps) {
  // Wizard Steps: 0 = Game Select, 1 = Game Parameters & Rank, 2 = Asset Uploads, 3 = Pricing Report
  const [currentStep, setCurrentStep] = useState<number>(0);

  // Game Select Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(() => {
    const preset = sessionStorage.getItem('valuationCategory');
    const known = ['FPS', 'MOBA', 'Strategy', 'RPG', 'Sandbox', 'Mobile', 'Sports'];
    return preset && known.includes(preset) ? preset : 'All';
  });

  // Active Selected Game & Platform
  const [selectedGame, setSelectedGame] = useState<GameMetadata>(gamesList[0]);
  const [selectedPlatform, setSelectedPlatform] = useState<string>('');
  const [selectedRank, setSelectedRank] = useState<string>('');

  // Dynamic values of the active game attributes
  const [attributes, setAttributes] = useState<Record<string, any>>({});

  // Asset Upload States (Support multiple screenshots + 1 video)
  const [uploadedImages, setUploadedImages] = useState<{ name: string; base64: string; preview: string }[]>([]);
  const [uploadedVideo, setUploadedVideo] = useState<{ name: string; preview: string } | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [userNotes, setUserNotes] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Auto-Save Drafts to localStorage
  useEffect(() => {
    const preset = sessionStorage.getItem('valuationCategory');
    if (preset) queueMicrotask(() => sessionStorage.removeItem('valuationCategory'));

    const savedDraft = localStorage.getItem('valuation_draft');
    if (savedDraft) {
      try {
        const parsed = JSON.parse(savedDraft);
        if (parsed.gameId) {
          const game = gamesList.find((g) => g.id === parsed.gameId);
          if (game) {
            setSelectedGame(game);
            setSelectedPlatform(parsed.platform || '');
            setSelectedRank(parsed.rank || '');
            setAttributes(parsed.attributes || {});
            setUserNotes(parsed.userNotes || '');
            if (parsed.step) setCurrentStep(parsed.step);
          }
        }
      } catch (e) {
        console.error('Failed to restore valuation draft', e);
      }
    }

    const known = ['FPS', 'MOBA', 'Strategy', 'RPG', 'Sandbox', 'Mobile', 'Sports'];
    if (preset && known.includes(preset)) {
      setSelectedCategory(preset);
      setCurrentStep(0);
    }
  }, []);

  // Sync draft on state changes
  useEffect(() => {
    const draft = {
      gameId: selectedGame.id,
      platform: selectedPlatform,
      rank: selectedRank,
      attributes,
      userNotes,
      step: currentStep,
    };
    localStorage.setItem('valuation_draft', JSON.stringify(draft));
  }, [selectedGame, selectedPlatform, selectedRank, attributes, userNotes, currentStep]);

  // Handle Game Switch -> Reset Rank and Default Attributes
  const handleGameSelect = (game: GameMetadata) => {
    setSelectedGame(game);
    setSelectedPlatform(game.platforms[0] || '');
    setSelectedRank(game.ranks[0] || '');

    // Initialize default attributes
    const defaults: Record<string, any> = {};
    game.customAttributes.forEach((attr) => {
      defaults[attr.name] = attr.defaultValue;
    });
    setAttributes(defaults);
    setCurrentStep(1); // Proceed to details
  };

  const handleAttrChange = (name: string, value: any) => {
    setAttributes((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Mock Upload Progress bar
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, isVideo: boolean) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setUploadError(null);
    setIsUploading(true);
    setUploadProgress(10);

    const file = e.target.files[0];
    const maxImgSize = 6 * 1024 * 1024; // 6MB
    const maxVideoSize = 40 * 1024 * 1024; // 40MB

    if (isVideo) {
      if (file.size > maxVideoSize) {
        setUploadError(
          isFarsi ? 'حجم ویدیو بیش از حد مجاز است (حداکثر ۴۰ مگابایت).' : 'Video file too large! Max limit is 40MB.',
        );
        setIsUploading(false);
        return;
      }

      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsUploading(false);
            setUploadedVideo({ name: file.name, preview: URL.createObjectURL(file) });
            return 100;
          }
          return prev + 15;
        });
      }, 150);
    } else {
      if (file.size > maxImgSize) {
        setUploadError(
          isFarsi ? 'حجم تصویر بیش از حد مجاز است (حداکثر ۶ مگابایت).' : 'Image too large! Max limit is 6MB.',
        );
        setIsUploading(false);
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const interval = setInterval(() => {
          setUploadProgress((prev) => {
            if (prev >= 100) {
              clearInterval(interval);
              setIsUploading(false);
              setUploadedImages((prevImgs) => [
                ...prevImgs,
                { name: file.name, base64: reader.result as string, preview: URL.createObjectURL(file) },
              ]);
              return 100;
            }
            return prev + 20;
          });
        }, 100);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (index: number) => {
    setUploadedImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Live Prices Calculations
  const pricingData = calculateRealGamePrice(selectedGame.id, selectedRank, attributes);
  const usdToTomanRate = 60000;

  const formatCurrency = (usd: number) => {
    if (isFarsi) {
      return `${((usd * usdToTomanRate) / 1000000).toFixed(2)} میلیون تومان`;
    }
    return `$${usd}`;
  };

  // Submit Final appraisal ticket
  const [successTicketId, setSuccessTicketId] = useState<string | null>(null);

  const handleFinalAppraisalSubmission = () => {
    const screenshot =
      uploadedImages[0]?.base64 ||
      'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600&auto=format&fit=crop';

    // Package description
    const attrSummary = selectedGame.customAttributes
      .map((attr) => {
        const val = attributes[attr.name] !== undefined ? attributes[attr.name] : attr.defaultValue;
        return `${attr.label}: ${val}`;
      })
      .join(', ');

    const fullMessage = isFarsi
      ? `درخواست معتبرسازی اکانت ${selectedGame.name} در پلتفرم ${selectedPlatform}.\nرنک: ${selectedRank}\nمتغیرها: ${attrSummary}\nیادداشت کاربر: ${userNotes}`
      : `Appraisal request for ${selectedGame.name} on ${selectedPlatform}.\nRank: ${selectedRank}\nParams: ${attrSummary}\nUser notes: ${userNotes}`;

    const generatedId = `T-${Math.floor(Math.random() * 9000 + 1000)}`;

    onAddManualValuationTicket({
      id: generatedId,
      game: selectedGame.name,
      details: {
        platform: selectedPlatform,
        rank: selectedRank,
        ...attributes,
        screenshotUrlCount: uploadedImages.length,
        hasVideoUploaded: !!uploadedVideo,
      },
      screenshotBase64: screenshot,
      addMessage: fullMessage,
    });

    setSuccessTicketId(generatedId);

    // Clear draft
    localStorage.removeItem('valuation_draft');
  };

  // Printable layout trigger
  const handlePrintCertificate = () => {
    window.print();
  };

  // Group games categories
  const categories = ['All', 'FPS', 'MOBA', 'Strategy', 'RPG', 'Sandbox', 'Mobile', 'Sports'];

  const filteredGames = gamesList.filter((g) => {
    const matchesSearch = g.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || g.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div
      className={`mx-auto max-w-6xl rounded-3xl glass-panel p-6 md:p-8 shadow-2xl transition duration-300 relative text-right ${isFarsi ? 'rtl' : 'ltr'}`}
    >
      {/* Absolute Hologram Glows */}
      <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-purple-500 via-indigo-600 to-blue-500 rounded-t-3xl" />
      <div className="absolute top-1/4 right-1/4 h-72 w-72 rounded-full bg-purple-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 h-72 w-72 rounded-full bg-blue-500/5 blur-[120px] pointer-events-none" />

      {/* TOP COMPONENT HEADER */}
      <div className="text-center mb-8 relative">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400 mb-3 shadow-[0_0_15px_rgba(168,85,247,0.15)]">
          <Calculator className="h-7 w-7 text-purple-400 animate-pulse" />
        </div>
        <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-center justify-center gap-2">
          <span>{isFarsi ? 'ببینیم این اکانت چقدر می‌ارزد' : 'Let’s see what this account is worth'}</span>
        </h2>
        <p className="mt-2 text-xs text-slate-300 max-w-2xl mx-auto leading-relaxed">
          {isFarsi
            ? 'بازی، رنک و اسکین را بگویید. اگر با فرمول دربیاید قیمت را همان‌جا می‌بینید. اگر نه، برای ما می‌فرستیم تا یک نفر نگاه کند.'
            : 'Tell us the game, rank, and skins. If the formula can price it, you’ll see the number here. If not, send it over and one of us will look.'}
        </p>
      </div>

      {/* WIZARD PROGRESS BAR */}
      <div className="max-w-xl mx-auto mb-10">
        <div className="flex justify-between items-center text-4xs font-bold text-slate-400 mb-2">
          <span>{isFarsi ? '۱. بازی' : '1. Game'}</span>
          <span>{isFarsi ? '۲. مشخصات' : '2. Details'}</span>
          <span>{isFarsi ? '۳. عکس' : '3. Photos'}</span>
          <span>{isFarsi ? '۴. قیمت' : '4. Price'}</span>
        </div>
        <div className="h-2 bg-white/5 rounded-full overflow-hidden flex border border-white/5">
          <div
            className="h-full bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 transition-all duration-300"
            style={{ width: `${(currentStep + 1) * 25}%` }}
          />
        </div>
      </div>

      {/* STEP OVERLAYS */}
      <div className="relative min-h-[400px]">
        {/* STEP 0: SELECT GAME */}
        {currentStep === 0 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* Search and Category filters */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between border-b border-white/5 pb-5">
              <div className="flex flex-wrap gap-1.5 justify-center">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2.5 rounded-xl text-4xs font-black transition-all duration-200 cursor-pointer border ${
                      selectedCategory === cat
                        ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/15 border-purple-500/30'
                        : 'bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border-white/5'
                    }`}
                    style={{ minHeight: '44px' }}
                  >
                    {isFarsi
                      ? cat === 'All'
                        ? 'همه سبک‌ها'
                        : cat === 'FPS'
                          ? 'تفنگی (FPS)'
                          : cat === 'MOBA'
                            ? 'موبا (MOBA)'
                            : cat === 'Strategy'
                              ? 'استراتژیک'
                              : cat === 'RPG'
                                ? 'نقش‌آفرینی'
                                : cat === 'Sandbox'
                                  ? 'جهان‌باز'
                                  : cat === 'Mobile'
                                    ? 'موبایل'
                                    : cat === 'Sports'
                                      ? 'ورزشی'
                                      : cat
                      : cat}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-64">
                <input
                  type="text"
                  placeholder={isFarsi ? 'جستجوی بازی...' : 'Search game catalog...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-white/10 px-4 py-3 pl-11 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30"
                  style={{ minHeight: '44px' }}
                />
                <Search className="h-4.5 w-4.5 text-slate-500 absolute left-3.5 top-3.5" />
              </div>
            </div>

            {/* Games Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {filteredGames.map((game) => (
                <div
                  key={game.id}
                  onClick={() => handleGameSelect(game)}
                  className="glass-card hover:border-purple-500/40 rounded-2xl p-4 text-center cursor-pointer transition-all duration-300 transform hover:-translate-y-1 hover:shadow-purple-950/25 hover:shadow-xl group"
                >
                  <div className="h-10 w-10 mx-auto rounded-xl bg-purple-500/10 border border-white/10 flex items-center justify-center mb-3 text-purple-400 font-bold font-mono group-hover:scale-110 transition duration-300">
                    {game.name.slice(0, 2).toUpperCase()}
                  </div>
                  <h4 className="text-3xs font-black text-white group-hover:text-purple-400 transition">{game.name}</h4>
                  <p className="text-5xs text-slate-400 mt-1 font-bold">
                    {game.category} • {game.platforms.join(', ')}
                  </p>
                </div>
              ))}
            </div>

            {filteredGames.length === 0 && (
              <p className="text-center text-3xs text-slate-500 py-12">
                {isFarsi ? 'هیچ بازی با این مشخصات یافت نشد.' : 'No game found matching your query.'}
              </p>
            )}
          </motion.div>
        )}

        {/* STEP 1: PARAMETERS FORM */}
        {currentStep === 1 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start"
          >
            {/* Form details input */}
            <div className="md:col-span-8 glass-card p-5 md:p-6 rounded-2xl space-y-5">
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <span className="text-xs font-black text-white flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-purple-500 animate-ping" />
                  {isFarsi ? `مشخصات اکانت ${selectedGame.name}` : `Configure ${selectedGame.name} Account`}
                </span>
                <button
                  onClick={() => setCurrentStep(0)}
                  className="text-4xs font-bold text-slate-400 hover:text-white transition flex items-center gap-1 cursor-pointer"
                  style={{ minHeight: '44px' }}
                >
                  <ArrowRight className="h-3 w-3" />
                  <span>{isFarsi ? 'تغییر بازی' : 'Change Game'}</span>
                </button>
              </div>

              {/* Platform Selector */}
              <div>
                <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                  {isFarsi ? 'پلتفرم بازی:' : 'Game Platform:'}
                </label>
                <div className="flex gap-2">
                  {selectedGame.platforms.map((p) => (
                    <button
                      key={p}
                      onClick={() => setSelectedPlatform(p)}
                      className={`flex-1 py-3 rounded-xl text-3xs font-bold transition-all duration-300 cursor-pointer border ${
                        selectedPlatform === p
                          ? 'bg-purple-500/20 text-purple-400 border-purple-500/40 shadow-[0_0_15px_rgba(168,85,247,0.15)]'
                          : 'bg-white/5 text-slate-300 border-white/5 hover:bg-white/10'
                      }`}
                      style={{ minHeight: '44px' }}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rank Selector */}
              <div>
                <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                  {isFarsi ? 'رنک یا تیر فعلی اکانت:' : 'Current Account Rank Tier:'}
                </label>
                <select
                  value={selectedRank}
                  onChange={(e) => setSelectedRank(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-white/10 px-3.5 py-3 text-xs text-white focus:outline-none focus:border-purple-500"
                  style={{ minHeight: '44px' }}
                >
                  {selectedGame.ranks.map((r) => (
                    <option key={r} value={r} className="bg-slate-950">
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              {/* Custom attributes loop */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {selectedGame.customAttributes.map((attr) => {
                  const val = attributes[attr.name] !== undefined ? attributes[attr.name] : attr.defaultValue;

                  if (attr.type === 'number') {
                    return (
                      <div key={attr.name} className="space-y-1.5">
                        <label className="text-3xs font-bold text-slate-400 flex justify-between">
                          <span>{isFarsi ? attr.labelFarsi : attr.label}:</span>
                          <span className="font-mono text-purple-400 font-bold">{val}</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={val}
                          onChange={(e) => handleAttrChange(attr.name, Math.max(0, parseInt(e.target.value) || 0))}
                          className="w-full rounded-xl bg-slate-950 border border-white/10 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                          style={{ minHeight: '44px' }}
                        />
                      </div>
                    );
                  }

                  if (attr.type === 'boolean') {
                    return (
                      <div
                        key={attr.name}
                        className="flex items-center justify-between p-3.5 bg-slate-950/60 rounded-xl border border-white/5 mt-5"
                        style={{ minHeight: '52px' }}
                      >
                        <span className="text-3xs font-bold text-slate-300">
                          {isFarsi ? attr.labelFarsi : attr.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAttrChange(attr.name, !val)}
                          className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none ${val ? 'bg-purple-500' : 'bg-slate-800'}`}
                          style={{ minHeight: '24px' }}
                        >
                          <div
                            className={`bg-white w-4 h-4 rounded-full shadow-md transform duration-200 ${val ? (isFarsi ? '-translate-x-6' : 'translate-x-6') : 'translate-x-0'}`}
                          />
                        </button>
                      </div>
                    );
                  }

                  if (attr.type === 'select') {
                    return (
                      <div key={attr.name} className="space-y-1.5">
                        <label className="text-3xs font-bold text-slate-400">
                          {isFarsi ? attr.labelFarsi : attr.label}:
                        </label>
                        <select
                          value={val}
                          onChange={(e) => handleAttrChange(attr.name, e.target.value)}
                          className="w-full rounded-xl bg-slate-950 border border-white/10 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                          style={{ minHeight: '44px' }}
                        >
                          {attr.options?.map((o) => (
                            <option key={o} value={o} className="bg-slate-950">
                              {o}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  }

                  return null;
                })}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => setCurrentStep(2)}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-xs py-3.5 rounded-xl transition shadow-lg hover:opacity-90 flex items-center justify-center gap-1.5 cursor-pointer"
                  style={{ minHeight: '48px' }}
                >
                  <span>{isFarsi ? 'ادامه به مدارک و آپلود' : 'Proceed to Assets Upload'}</span>
                  <ArrowLeft className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Mini report simulator sidebar */}
            <div className="md:col-span-4 glass-card rounded-2xl p-5 text-center space-y-4">
              <span className="text-5xs bg-purple-500/10 border border-purple-500/20 text-purple-400 px-2.5 py-1 rounded-full font-bold">
                Real-time valuation
              </span>
              <p className="text-xs font-black text-white">{isFarsi ? 'ارزش تخمینی اولیه' : 'Live Calculation'}</p>

              <div className="py-4 bg-slate-950 rounded-2xl border border-white/5">
                <span className="text-lg font-black text-purple-400 font-mono block">
                  {formatCurrency(pricingData.avg)}
                </span>
                <span className="text-5xs text-slate-400 mt-1 block font-bold">
                  {isFarsi ? 'دقت آماری:' : 'Accuracy:'} {pricingData.confidence}%
                </span>
              </div>

              <p className="text-4xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {isFarsi
                  ? 'این عدد از فرمول همین لحظه است. اگر عکس بفرستید، یک نفر هم نگاه می‌کند و قیمت نهایی را می‌گوید.'
                  : 'This number is from the formula right now. Send photos and one of us will look and confirm the final price.'}
              </p>
            </div>
          </motion.div>
        )}

        {/* STEP 2: ASSETS UPLOAD */}
        {currentStep === 2 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div className="glass-card p-5 md:p-6 rounded-2xl space-y-6">
              <div className="border-b border-white/5 pb-3">
                <h3 className="text-xs font-black text-white flex items-center gap-2">
                  <Upload className="h-4 w-4 text-purple-400" />
                  {isFarsi
                    ? 'آپلود مدارک و تصویر اکانت (تصویر ترکیب، تفنگ‌ها، لابی)'
                    : 'Upload proof images & video clip'}
                </h3>
              </div>

              {uploadError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-3xs font-bold">
                  {uploadError}
                </div>
              )}

              {/* Drag and Drop Box */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Images upload box */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-white/10 hover:border-purple-500/50 rounded-2xl p-6 text-center cursor-pointer transition bg-white/3 hover:bg-white/5"
                  style={{ minHeight: '120px' }}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={(e) => handleFileUpload(e, false)}
                    className="hidden"
                    accept="image/*"
                  />
                  <Upload className="h-8 w-8 text-slate-400 mx-auto mb-2 animate-bounce" />
                  <p className="text-2xs font-bold text-slate-200">
                    {isFarsi ? 'افزودن عکس اسکرین‌شات اکانت' : 'Upload Proof Images'}
                  </p>
                  <p className="text-4xs text-slate-400 mt-1">
                    {isFarsi ? 'فرمت‌های مجاز JPG, PNG (تا ۶ مگابایت)' : 'Only JPG, PNG (Max 6MB)'}
                  </p>
                </div>

                {/* Video upload box */}
                <div
                  onClick={() => videoInputRef.current?.click()}
                  className="border-2 border-dashed border-white/10 hover:border-purple-500/50 rounded-2xl p-6 text-center cursor-pointer transition bg-white/3 hover:bg-white/5"
                  style={{ minHeight: '120px' }}
                >
                  <input
                    type="file"
                    ref={videoInputRef}
                    onChange={(e) => handleFileUpload(e, true)}
                    className="hidden"
                    accept="video/*"
                  />
                  <PlayCircle className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-2xs font-bold text-slate-200">
                    {isFarsi ? 'افزودن ویدیو بررسی گیمپلی/انبار (اختیاری)' : 'Upload Inventory Video (Optional)'}
                  </p>
                  <p className="text-4xs text-slate-400 mt-1">
                    {isFarsi ? 'فرمت‌های مجاز MP4, MOV (تا ۴۰ مگابایت)' : 'Only MP4, MOV (Max 40MB)'}
                  </p>
                </div>
              </div>

              {/* Loading indicator */}
              {isUploading && (
                <div className="p-4 bg-slate-950 rounded-xl space-y-2 border border-white/5">
                  <div className="flex justify-between text-5xs font-bold text-purple-400">
                    <span>{isFarsi ? 'در حال پردازش و فشرده‌سازی فایل...' : 'Uploading and optimizing file...'}</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-500" style={{ width: `${uploadProgress}%` }} />
                  </div>
                </div>
              )}

              {/* Previews grid */}
              {(uploadedImages.length > 0 || uploadedVideo) && (
                <div className="space-y-3">
                  <p className="text-3xs font-black text-white">
                    {isFarsi ? 'فایل‌های پیوست شده:' : 'Attached Files:'}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {uploadedImages.map((img, idx) => (
                      <div
                        key={idx}
                        className="relative w-24 h-24 rounded-xl overflow-hidden border border-white/10 shadow group"
                      >
                        <img src={img.preview} alt="Attached" className="w-full h-full object-cover" />
                        <button
                          onClick={() => removeImage(idx)}
                          className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-red-400 text-3xs font-bold"
                        >
                          {isFarsi ? 'حذف' : 'Remove'}
                        </button>
                      </div>
                    ))}
                    {uploadedVideo && (
                      <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-purple-500/40 bg-slate-950 flex flex-col items-center justify-center text-purple-400">
                        <PlayCircle className="h-6 w-6" />
                        <span className="text-5xs mt-1 text-center font-bold px-1 truncate w-full">
                          {uploadedVideo.name}
                        </span>
                        <button
                          onClick={() => setUploadedVideo(null)}
                          className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 transition flex items-center justify-center text-red-500 text-3xs font-bold"
                        >
                          {isFarsi ? 'حذف' : 'Remove'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* User extra comments */}
              <div>
                <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                  {isFarsi ? 'توضیحات تکمیلی برای خریدار یا ادمین (اختیاری):' : 'Additional Notes (Optional):'}
                </label>
                <textarea
                  rows={3}
                  value={userNotes}
                  onChange={(e) => setUserNotes(e.target.value)}
                  placeholder={
                    isFarsi
                      ? 'مثال: دارای اسکین‌های قدیمی سیزن ۱، تک سیو اکتیویژن...'
                      : 'e.g. Rare Season 1 skins, email change available...'
                  }
                  className="w-full rounded-xl bg-slate-950 border border-white/10 px-3.5 py-3 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              {/* Navigation buttons */}
              <div className="flex gap-4 pt-4 border-t border-white/5">
                <button
                  onClick={() => setCurrentStep(1)}
                  className="px-6 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold text-xs cursor-pointer transition"
                  style={{ minHeight: '48px' }}
                >
                  {isFarsi ? 'بازگشت' : 'Back'}
                </button>
                <button
                  onClick={() => {
                    handleFinalAppraisalSubmission();
                    setCurrentStep(3);
                  }}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-xs py-3.5 rounded-xl transition shadow-lg hover:opacity-90 flex items-center justify-center gap-1.5 cursor-pointer"
                  style={{ minHeight: '48px' }}
                >
                  <span>{isFarsi ? 'تولید گواهی رسمی و قیمت نهایی' : 'Generate Appraisal Certificate'}</span>
                  <ShieldCheck className="h-4.5 w-4.5 text-white" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* STEP 3: EXQUISITE APPRAISAL REPORT (DRAFT & RECEIPT) */}
        {currentStep === 3 && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
            {/* Hologram Appraisal Certificate */}
            <div
              id="printable-certificate"
              className="bg-gradient-to-tr from-white to-slate-50 dark:from-slate-950 dark:to-slate-900 border-2 border-amber-500/30 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6 relative overflow-hidden print:bg-white print:text-slate-900 print:border-slate-300 print:shadow-none"
            >
              {/* Certificate Hologram Stamp */}
              <div className="absolute top-6 left-6 h-16 w-16 rounded-full border border-amber-400/40 bg-amber-100/30 dark:bg-amber-950/30 backdrop-blur-md flex flex-col items-center justify-center opacity-85 pointer-events-none print:border-slate-500 animate-pulse">
                <Sparkle className="h-5 w-5 text-amber-600 dark:text-amber-400 print:text-slate-600" />
                <span className="text-[7px] text-amber-700 dark:text-amber-300 font-mono font-black mt-1">PENDING</span>
              </div>

              {/* Printable Header */}
              <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/10 print:border-slate-300 pb-5">
                <div className="text-right">
                  <h3 className="text-sm font-black text-slate-900 dark:text-white print:text-slate-900">
                    {isFarsi ? 'رسید ثبت و پیش‌نویس گواهی کارشناسی' : 'Appraisal Draft & Submission Receipt'}
                  </h3>
                  <p className="text-5xs text-slate-500 dark:text-slate-400 font-bold mt-1 font-mono">
                    OFFICIAL APPRAISAL DRAFT • ID: {successTicketId || 'PENDING'}
                  </p>
                </div>
                <div className="text-left">
                  <span className="text-2xs font-mono font-black text-indigo-600 dark:text-indigo-400">
                    IRAN ACCOUNT
                  </span>
                </div>
              </div>

              {/* Submission Status Alert Banner */}
              <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-amber-800 dark:text-amber-300 text-xs text-right space-y-1">
                <p className="font-black flex items-center gap-1.5 justify-end">
                  <span>
                    {isFarsi ? 'درخواست شما با موفقیت به کارتابل ادمین ارسال شد' : 'Submitted to Admin Appraisal Queue'}
                  </span>
                  <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping inline-block" />
                </p>
                <p className="text-3xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {isFarsi
                    ? 'تمامی مشخصات ثبت شده به کارشناسان ابلاغ شد. ادمین پس از بررسی تصاویر و ویژگی‌های اکانت، قیمت نهایی را تعیین و امضا خواهد کرد. پس از تایید ادمین، گواهی رسمی ممهور در پنل کاربری شما آماده چاپ خواهد بود.'
                    : 'The specifications are successfully delivered to analysts. The final official valuation with physical certificate stamp will be available on your Dashboard as soon as the Admin finishes review.'}
                </p>
              </div>

              {/* Grid Specifications */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-100/50 dark:bg-white/5 border border-slate-200 dark:border-white/5 p-4 rounded-2xl text-right text-3xs print:bg-slate-50 print:text-slate-900 print:border-slate-200">
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">
                    {isFarsi ? 'عنوان بازی:' : 'Game Title:'}
                  </span>
                  <span className="font-bold text-slate-950 dark:text-white print:text-slate-900">
                    {selectedGame.name}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">
                    {isFarsi ? 'رنک / تیر اکانت:' : 'Rank Tier:'}
                  </span>
                  <span className="font-bold text-slate-950 dark:text-white print:text-slate-900">{selectedRank}</span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">{isFarsi ? 'پلتفرم:' : 'Platform:'}</span>
                  <span className="font-bold text-slate-950 dark:text-white print:text-slate-900">
                    {selectedPlatform}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">
                    {isFarsi ? 'وضعیت گواهی:' : 'Certificate Status:'}
                  </span>
                  <span className="font-bold text-amber-600 dark:text-amber-400">در انتظار کارشناسی (Pending)</span>
                </div>
              </div>

              {/* Price Ranges - Stunning representation */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Min price */}
                <div className="bg-slate-100 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-white/5 text-center">
                  <span className="text-5xs text-slate-500 dark:text-slate-400 font-bold block">
                    {isFarsi ? 'حداقل ارزش تخمینی سیستم:' : 'ESTIMATED SYSTEM MIN:'}
                  </span>
                  <span className="text-sm font-bold text-slate-400 font-mono mt-1 block">
                    {formatCurrency(pricingData.min)}
                  </span>
                </div>

                {/* Avg price */}
                <div className="bg-amber-500/10 p-5 rounded-2xl border border-amber-500/30 text-center transform scale-105 print:scale-100">
                  <span className="text-5xs text-amber-600 dark:text-amber-500 font-black block tracking-widest">
                    {isFarsi ? 'حدود ارزش برآوردی اولیه (سیستم):' : 'ESTIMATED INITIAL VALUE:'}
                  </span>
                  <span className="text-md md:text-lg font-black text-slate-900 dark:text-white print:text-slate-900 font-mono mt-1 block">
                    {formatCurrency(pricingData.avg)}
                  </span>
                </div>

                {/* Max price */}
                <div className="bg-slate-100 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-white/5 text-center">
                  <span className="text-5xs text-slate-500 dark:text-slate-400 font-bold block">
                    {isFarsi ? 'حداکثر ارزش تخمینی سیستم:' : 'ESTIMATED SYSTEM MAX:'}
                  </span>
                  <span className="text-sm font-bold text-slate-400 font-mono mt-1 block">
                    {formatCurrency(pricingData.max)}
                  </span>
                </div>
              </div>

              {/* Dynamic breakdown reasons */}
              <div className="space-y-2 border-t border-slate-200 dark:border-white/10 print:border-slate-300 pt-5">
                <span className="text-3xs font-black text-slate-700 dark:text-slate-300 block">
                  {isFarsi ? 'پارامترهای فنی ارسال شده به کارشناس:' : 'Technical Parameters Submitted for Review:'}
                </span>
                <ul className="text-4xs text-slate-600 dark:text-slate-400 space-y-1 bg-slate-100/50 dark:bg-white/5 p-3 rounded-xl">
                  {pricingData.reasons.map((r, i) => (
                    <li key={i} className="flex items-center gap-1.5 text-right">
                      <span className="h-1 w-1 bg-indigo-500 rounded-full" />
                      <span>{r}</span>
                    </li>
                  ))}
                  {userNotes && (
                    <li className="flex items-center gap-1.5 text-right border-t border-slate-200 dark:border-white/5 pt-1 mt-1 font-bold">
                      <span>
                        {isFarsi ? 'توضیحات شما:' : 'Your Notes:'} {userNotes}
                      </span>
                    </li>
                  )}
                </ul>
              </div>
            </div>

            {/* Print and Save controllers */}
            <div className="flex flex-wrap gap-4 justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/10">
              <div className="text-right">
                <p className="text-3xs font-black text-white">
                  {isFarsi ? 'پیگیری کارشناسی و چاپ گواهی نهایی' : 'Track and print final certificate'}
                </p>
                <p className="text-5xs text-slate-400 mt-0.5">
                  {isFarsi
                    ? 'به محض اینکه ادمین قیمت نهایی را تایید کند، دکمه چاپ گواهی در پنل کاربری بخش "ارزیابی‌های من" فعال می‌شود.'
                    : 'As soon as the admin verifies the price, you can view and print the official stamped PDF.'}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    // Reset steps
                    setCurrentStep(0);
                    setUploadedImages([]);
                    setUploadedVideo(null);
                    setUserNotes('');
                  }}
                  className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-xs cursor-pointer transition active:scale-95 shadow-lg shadow-indigo-500/20"
                  style={{ minHeight: '44px' }}
                >
                  {isFarsi ? 'تخمین اکانت دیگر' : 'New Estimate'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

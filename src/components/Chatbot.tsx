import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Check, Calendar, Phone, ShieldCheck, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ChatbotProps {
  isFarsi: boolean;
  onAddAppointmentTicket: (payload: {
    game: string;
    platform: 'Telegram' | 'Rubika';
    platformId: string;
    phoneNumber: string;
    preferredTime: string;
    additionalNotes: string;
  }) => void;
}

interface Message {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  createdAt: string;
  options?: string[]; // Quick reply options
}

export default function Chatbot({ isFarsi, onAddAppointmentTicket }: ChatbotProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [step, setStep] = useState(0); // 0: Greet/Game, 1: Platform, 2: Platform ID, 3: Phone, 4: Pref Time, 5: Notes/Confirm

  // Temporary collected state
  const [bookingData, setBookingData] = useState({
    game: '',
    platform: 'Telegram' as 'Telegram' | 'Rubika',
    platformId: '',
    phoneNumber: '',
    preferredTime: '',
    additionalNotes: '',
  });

  const chatEndRef = useRef<HTMLDivElement>(null);
  const contactHandle = '@iranacant_bot';

  // Format Persian/English system greeting
  useEffect(() => {
    resetChat();
  }, [isFarsi]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const resetChat = () => {
    setStep(0);
    setBookingData({
      game: '',
      platform: 'Telegram',
      platformId: '',
      phoneNumber: '',
      preferredTime: '',
      additionalNotes: '',
    });
    setMessages([
      {
        id: '1',
        sender: 'bot',
        text: isFarsi
          ? 'سلام! به دستیار هوشمند نوبت‌دهی معاملات ایران اکانت خوش آمدید. من به شما کمک می‌کنم تا وقت معامله خود را با ادمین ثبت کنید. برای شروع، نام یا نوع بازی اکانت مورد معامله را بنویسید یا از گزینه‌های زیر انتخاب کنید:'
          : 'Hello! Welcome to Iran Account Trade Scheduling Bot. I will assist you in booking an official trade slot with our admins. To start, write your game name or select an option below:',
        createdAt: getFormattedTime(),
        options: isFarsi
          ? ['کالاف دیوتی موبایل', 'کلش آف کلنز', 'ای فوتبال (eFootball)', 'سایر بازی‌ها']
          : ['Call of Duty Mobile', 'Clash of Clans', 'eFootball', 'Other Games'],
      },
    ]);
  };

  const getFormattedTime = () => {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleSendMessage = (text: string) => {
    if (!text.trim()) return;

    // 1. Add User message
    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      createdAt: getFormattedTime(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');

    // Process step
    processNextStep(text);
  };

  const processNextStep = (userResponse: string) => {
    let nextBotText = '';
    let nextOptions: string[] | undefined = undefined;
    let newStep = step;

    // Ensure state updates accurately
    setTimeout(() => {
      if (step === 0) {
        // Saving game parameter
        setBookingData((prev) => ({ ...prev, game: userResponse }));
        newStep = 1;
        setStep(1);
        nextBotText = isFarsi
          ? `عالیه! بازی انتخاب شده: "${userResponse}" است.\nهماهنگی در تلگرام باشد یا روبیکا؟ ربات هر دو @iranacant_bot است و پشتیبانی هر دو @iranacant.`
          : `Great! Game selected: "${userResponse}".\nTelegram or Rubika? The bot on both is @iranacant_bot. Support on both is @iranacant.`;
        nextOptions = isFarsi ? ['تلگرام', 'روبیکا'] : ['Telegram', 'Rubika'];
      } else if (step === 1) {
        let selectedPlatform: 'Telegram' | 'Rubika' = 'Telegram';
        if (userResponse.includes('روبیکا') || userResponse.toLowerCase() === 'rubika') {
          selectedPlatform = 'Rubika';
        }
        setBookingData((prev) => ({ ...prev, platform: selectedPlatform }));
        newStep = 2;
        setStep(2);
        nextBotText = isFarsi
          ? `پلتفرم انتخابی شما: "${selectedPlatform === 'Telegram' ? 'تلگرام' : 'روبیکا'}".\nآیدی خودتان را در همین پیام‌رسان بنویسید تا بتوانیم به شما پیام بدهیم:`
          : `Platform chosen: "${selectedPlatform}".\nPlease write your handle/ID on this platform so our admin can message you:`;
      } else if (step === 2) {
        // Saving platform ID
        setBookingData((prev) => ({ ...prev, platformId: userResponse }));
        newStep = 3;
        setStep(3);
        nextBotText = isFarsi
          ? `آیدی شما ثبت شد: "${userResponse}".\nجهت هماهنگی سریع‌تر و تأیید هویت، لطفاً شماره تماس مستقیم خود را وارد کنید:`
          : `ID saved: "${userResponse}".\nFor faster coordination and verification, please enter your direct phone number:`;
      } else if (step === 3) {
        // Saving phone number
        setBookingData((prev) => ({ ...prev, phoneNumber: userResponse }));
        newStep = 4;
        setStep(4);
        nextBotText = isFarsi
          ? `شماره تماس شما ثبت شد: "${userResponse}".\nچه روز یا ساعتی را برای انجام معامله پیشنهاد می‌دهید؟ (مثال: امروز ساعت ۱۸ الی ۲۰ یا فردا صبح):`
          : `Phone number saved: "${userResponse}".\nWhat date or time slot do you propose for this trade? (e.g., today at 6 PM or tomorrow morning):`;
        nextOptions = isFarsi
          ? ['همین امروز (فوری)', 'فردا صبح', 'فردا بعد از ظهر', 'هماهنگی با ادمین']
          : ['Today (Urgent)', 'Tomorrow morning', 'Tomorrow afternoon', 'Coordinate with admin'];
      } else if (step === 4) {
        // Saving pref time
        setBookingData((prev) => ({ ...prev, preferredTime: userResponse }));
        newStep = 5;
        setStep(5);
        nextBotText = isFarsi
          ? `زمان پیشنهادی شما: "${userResponse}".\nدر صورت وجود توضیحات اضافی (قیمت حدودی معامله، مشخصات اکانت یا شرایط خاص) آن را بنویسید یا بنویسید "خیر":`
          : `Proposed slot: "${userResponse}".\nIf there are additional deal details (approximate trade value, specifications or constraints) please state them now, or write "none":`;
      } else if (step === 5) {
        // Save additional details
        const notes = userResponse;
        setBookingData((prev) => {
          const finalData = { ...prev, additionalNotes: notes };
          // Call callback to add ticket to admin panel
          onAddAppointmentTicket(finalData);
          return finalData;
        });

        newStep = 6;
        setStep(6);
        nextBotText = isFarsi
          ? ` نوبت ثبت شد.\n\nدر تلگرام و روبیکا از ربات @iranacant_bot و پشتیبانی @iranacant به شما پیام می‌دهیم. ممنون.`
          : ` The time is booked.\n\nOn Telegram and Rubika we’ll message you from the bot @iranacant_bot and support @iranacant. Thank you.`;
      }

      // Add bot reply
      if (nextBotText) {
        const botMsg: Message = {
          id: `b-${Date.now()}`,
          sender: 'bot',
          text: nextBotText,
          createdAt: getFormattedTime(),
          options: nextOptions,
        };
        setMessages((prev) => [...prev, botMsg]);
      }
    }, 450);
  };

  return (
    <div
      className={`mx-auto max-w-4xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 shadow-xl overflow-hidden ${isFarsi ? 'rtl text-right' : 'ltr text-left'}`}
    >
      {/* Bot Top Header Banner */}
      <div className="bg-gradient-to-r from-indigo-700 to-indigo-900 dark:from-slate-950 dark:to-slate-900 px-6 py-5 text-white flex justify-between items-center border-b border-indigo-900 dark:border-slate-850">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-white/10 dark:bg-indigo-500/20 border border-white/15 flex items-center justify-center relative">
            <Bot className="h-5.5 w-5.5 text-indigo-200 animate-bounce" />
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border border-indigo-800" />
          </div>
          <div>
            <h3 className="text-xs font-black tracking-tight">
              {isFarsi ? 'چت‌بات هوشمند نوبت‌دهی معاملات' : 'Trade Scheduling AI Assistant'}
            </h3>
            <p className="text-[10px] text-indigo-200/80 mt-0.5">
              {isFarsi ? 'پاسخ‌دهی خودکار و اتصال سریع به ادمین' : 'Automated slot booking connected to admin'}
            </p>
          </div>
        </div>

        <button
          onClick={resetChat}
          className="bg-white/10 hover:bg-white/15 dark:bg-slate-800 dark:hover:bg-slate-700 px-3 py-1.5 rounded-xl text-3xs font-black text-white flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
        >
          <RefreshCw className="h-3 w-3" />
          <span>{isFarsi ? 'شروع دوباره' : 'Restart Chat'}</span>
        </button>
      </div>

      {/* Main double column grid */}
      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Left/Middle Column - Chat Room (Col 7) */}
        <div className="md:col-span-8 flex flex-col h-[480px] bg-slate-50 dark:bg-slate-950/40 relative">
          {/* Scrollable bubble messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <AnimatePresence>
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-2.5 items-start max-w-[85%] ${
                    m.sender === 'user' ? (isFarsi ? 'mr-auto flex-row-reverse' : 'ml-auto flex-row-reverse') : ''
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`h-8 w-8 rounded-xl shrink-0 flex items-center justify-center border text-xs font-bold ${
                      m.sender === 'bot'
                        ? 'bg-indigo-100 border-indigo-200 text-indigo-700 dark:bg-indigo-950/30 dark:border-indigo-900 dark:text-indigo-400'
                        : 'bg-slate-200 border-slate-300 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {m.sender === 'bot' ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                  </div>

                  {/* Bubble body */}
                  <div className="space-y-2">
                    <div
                      className={`rounded-2xl p-3.5 text-xs font-medium leading-relaxed shadow-xs ${
                        m.sender === 'user'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      <p className="whitespace-pre-line">{m.text}</p>
                      <span className="text-[9px] opacity-70 block text-left mt-1.5 font-mono leading-none">
                        {m.createdAt}
                      </span>
                    </div>

                    {/* Quick options */}
                    {m.options && m.options.length > 0 && step < 6 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {m.options.map((opt) => (
                          <button
                            key={opt}
                            onClick={() => handleSendMessage(opt)}
                            className="bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 text-3xs font-bold px-3 py-1.5 rounded-xl transition cursor-pointer active:scale-95 shadow-xs"
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            <div ref={chatEndRef} />
          </div>

          {/* Form input bar */}
          <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200/60 dark:border-slate-800 flex gap-2">
            <input
              type="text"
              disabled={step >= 6}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSendMessage(inputText);
              }}
              placeholder={
                step >= 6
                  ? isFarsi
                    ? 'نوبت شما با موفقیت ثبت شد.'
                    : 'Appointment successfully booked.'
                  : isFarsi
                    ? 'پاسخ خود را اینجا بنویسید...'
                    : 'Type your answer here...'
              }
              className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-4 py-2.5 text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-65"
            />
            <button
              onClick={() => handleSendMessage(inputText)}
              disabled={step >= 6 || !inputText.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 text-white p-2.5 rounded-xl transition cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Right Column - Booking Ticket Preview (Col 4) */}
        <div className="md:col-span-4 p-5 bg-white dark:bg-slate-900 border-t md:border-t-0 md:border-r border-slate-150 dark:border-slate-800 flex flex-col justify-between">
          <div>
            <h4 className="text-3xs font-extrabold text-slate-400 uppercase tracking-widest mb-4">
              {isFarsi ? ' جزئیات نوبت درخواستی' : ' Pending Slot Parameters'}
            </h4>

            <div className="space-y-4 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-850/60 text-3xs text-slate-600 dark:text-slate-400">
              <div>
                <span className="block text-4xs text-slate-400">{isFarsi ? 'بازی اکانت:' : 'Game Account:'}</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {bookingData.game || (isFarsi ? 'هنوز انتخاب نشده' : 'Not set')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/30">
                <div>
                  <span className="block text-4xs text-slate-400">{isFarsi ? 'پلتفرم:' : 'Platform:'}</span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">{bookingData.platform}</span>
                </div>
                <div>
                  <span className="block text-4xs text-slate-400">{isFarsi ? 'آیدی هماهنگی:' : 'Our handle:'}</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">{contactHandle}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/30">
                <span className="block text-4xs text-slate-400">
                  {isFarsi ? 'آیدی اکانت پلتفرم شما:' : 'Your Platform handle ID:'}
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">
                  {bookingData.platformId
                    ? `@${bookingData.platformId.replace('@', '')}`
                    : isFarsi
                      ? 'در انتظار ورود...'
                      : 'Awaiting entry...'}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-200/30">
                <span className="block text-4xs text-slate-400">{isFarsi ? 'شماره تماس:' : 'Contact Phone:'}</span>
                <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">
                  {bookingData.phoneNumber || (isFarsi ? 'در انتظار ورود...' : 'Awaiting entry...')}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-200/30">
                <span className="block text-4xs text-slate-400">
                  {isFarsi ? 'زمان پیشنهادی معامله:' : 'Proposed Slot Time:'}
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {bookingData.preferredTime || (isFarsi ? 'در انتظار ورود...' : 'Awaiting entry...')}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            {step >= 6 ? (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center gap-2 text-3xs font-bold justify-center">
                <Check className="h-4 w-4" />
                <span>{isFarsi ? 'نوبت با موفقیت ثبت شد' : 'Booked successfully'}</span>
              </div>
            ) : (
              <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 rounded-2xl flex gap-2 items-start text-4xs leading-relaxed">
                <Calendar className="h-4.5 w-4.5 shrink-0 text-amber-500" />
                <span>
                  {isFarsi
                    ? 'لطفاً مراحل چت‌بات را تا انتها دنبال کنید تا نوبت معامله شما بلافاصله در سیستم مرکزی ثبت و پیام آن به ادمین ارسال شود.'
                    : 'Please follow the chatbot steps until the end to record your trade appointment in our central database.'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

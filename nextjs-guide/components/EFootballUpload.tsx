// components/EFootballUpload.tsx
// Specialized eFootball Valuation Component with Secure File Drag-and-Drop and Server Actions support
// Highly optimized and fully typed with TypeScript

import React, { useState, useRef } from "react";
import { Upload, FileImage, ShieldCheck, AlertCircle, RefreshCw, Star } from "lucide-react";

interface EFootballUploadProps {
  isFarsi: boolean;
  onSubmitTicket: (payload: {
    teamStrength: number;
    legendPlayers: number;
    epicPlayers: number;
    gpPoints: number;
    coins: number;
    screenshotBase64: string;
    addMessage: string;
  }) => Promise<void>;
}

export default function EFootballUpload({ isFarsi, onSubmitTicket }: EFootballUploadProps) {
  const [teamStrength, setTeamStrength] = useState<number>(3150);
  const [legendPlayers, setLegendPlayers] = useState<number>(12);
  const [epicPlayers, setEpicPlayers] = useState<number>(5);
  const [gpPoints, setGpPoints] = useState<number>(250000);
  const [coins, setCoins] = useState<number>(450);
  const [addMessage, setAddMessage] = useState<string>("");
  
  // File upload state variables
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sanitizes text inputs to prevent XSS
  const sanitizeText = (text: string): string => {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#x27;");
  };

  const handleFileChange = (file: File) => {
    setUploadError(null);
    
    // File validation rules
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    const maxSizeBytes = 4 * 1024 * 1024; // 4MB

    if (!allowedTypes.includes(file.type)) {
      setUploadError(
        isFarsi
          ? "فرمت تصویر نامعتبر است! لطفا فقط عکس با پسوند JPG, PNG یا WEBP ارسال کنید."
          : "Invalid format! Only JPG, PNG, and WEBP files are allowed."
      );
      return;
    }

    if (file.size > maxSizeBytes) {
      setUploadError(
        isFarsi
          ? "حجم فایل بسیار زیاد است! حداکثر سایز مجاز ۴ مگابایت می‌باشد."
          : "File size exceeds limit! Maximum size is 4MB."
      );
      return;
    }

    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const onDragLeave = () => {
    setIsDragActive(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleBrowseFiles = () => {
    fileInputRef.current?.click();
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setUploadError(
        isFarsi
          ? "لطفا ابتدا اسکرین‌شات ترکیب خود را آپلود کنید."
          : "Please upload your squad screenshot first."
      );
      return;
    }

    setIsSubmitting(true);
    setUploadError(null);

    try {
      // Read file as base64 to simulate server payload dispatch
      const reader = new FileReader();
      reader.readAsDataURL(selectedFile);
      reader.onloadend = async () => {
        const base64data = reader.result as string;
        
        await onSubmitTicket({
          teamStrength,
          legendPlayers,
          epicPlayers,
          gpPoints,
          coins,
          screenshotBase64: base64data,
          addMessage: sanitizeText(addMessage),
        });

        setSuccessMsg(
          isFarsi
            ? "تیکت ارزیابی و اسکرین‌شات با موفقیت ثبت شد! وضعیت: در انتظار بررسی ادمین"
            : "Valuation ticket and screenshot uploaded! Status: Pending Manual Admin Review."
        );
        
        // Reset form states
        setSelectedFile(null);
        setPreviewUrl(null);
        setAddMessage("");
        setIsSubmitting(false);
      };
    } catch (err) {
      setUploadError(
        isFarsi
          ? "خطا در برقراری ارتباط با سرور. لطفا مجددا تلاش کنید."
          : "Server communication failure. Please try again."
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`w-full ${isFarsi ? "rtl text-right" : "ltr text-left"}`}>
      <form onSubmit={handleFormSubmit} className="space-y-6">
        
        {successMsg && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <ShieldCheck className="h-4.5 w-4.5 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {uploadError && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="h-4.5 w-4.5 text-red-600" />
            <span>{uploadError}</span>
          </div>
        )}

        {/* Input Parameters Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-2xs font-bold text-slate-400 block mb-1.5">
              {isFarsi ? "قدرت تیمی (Team Strength):" : "Team Strength (e.g., 3150):"}
            </label>
            <input
              type="number"
              min="1000"
              max="4000"
              value={teamStrength}
              onChange={(e) => setTeamStrength(parseInt(e.target.value) || 0)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>

          <div>
            <label className="text-2xs font-bold text-slate-400 block mb-1.5">
              {isFarsi ? "تعداد بازیکنان اپیک (Epic Cards):" : "Epic Cards Count:"}
            </label>
            <input
              type="number"
              min="0"
              value={epicPlayers}
              onChange={(e) => setEpicPlayers(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>

          <div>
            <label className="text-2xs font-bold text-slate-400 block mb-1.5">
              {isFarsi ? "تعداد بازیکنان لجندری (Legendary):" : "Legendary Cards Count:"}
            </label>
            <input
              type="number"
              min="0"
              value={legendPlayers}
              onChange={(e) => setLegendPlayers(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-2xs font-bold text-slate-400 block mb-1.5">
                {isFarsi ? "امتیاز GP:" : "GP Points:"}
              </label>
              <input
                type="number"
                min="0"
                value={gpPoints}
                onChange={(e) => setGpPoints(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
            <div>
              <label className="text-2xs font-bold text-slate-400 block mb-1.5">
                {isFarsi ? "سکه طلایی:" : "My Coins:"}
              </label>
              <input
                type="number"
                min="0"
                value={coins}
                onChange={(e) => setCoins(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>
        </div>

        {/* File Drag and Drop Section */}
        <div>
          <label className="text-2xs font-bold text-slate-400 block mb-1.5">
            {isFarsi ? "آپلود عکس اسکرین‌شات ترکیب یا لیست بازیکنان:" : "Squad Screenshot (JPG/PNG, max 4MB):"}
          </label>
          
          <div
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition ${
              isDragActive
                ? "border-indigo-500 bg-indigo-500/5"
                : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
            }`}
            onClick={handleBrowseFiles}
          >
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileChange(e.target.files[0]);
                }
              }}
            />

            {previewUrl ? (
              <div className="space-y-4">
                <div className="relative mx-auto max-w-[240px] rounded-xl overflow-hidden border border-slate-700 shadow-md">
                  <img
                    src={previewUrl}
                    alt="Squad Preview"
                    className="w-full h-auto object-cover max-h-[160px]"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <span className="text-3xs font-semibold text-white bg-slate-900/85 px-2.5 py-1 rounded-full">
                      {isFarsi ? "تغییر تصویر" : "Change Image"}
                    </span>
                  </div>
                </div>
                <div className="flex justify-center items-center gap-1.5 text-slate-300 text-3xs font-medium">
                  <FileImage className="h-3.5 w-3.5 text-indigo-400" />
                  <span>{selectedFile?.name} ({((selectedFile?.size || 0) / (1024 * 1024)).toFixed(2)} MB)</span>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="mx-auto h-11 w-11 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400">
                  <Upload className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-200 font-bold">
                    {isFarsi ? "فایل را به اینجا بکشید یا برای انتخاب کلیک کنید" : "Drag & Drop your screenshot here, or browse"}
                  </p>
                  <p className="text-4xs text-slate-500 mt-1">
                    {isFarsi ? "فرمت‌های مجاز: JPG, PNG (حداکثر ۴ مگابایت)" : "JPG, PNG formats supported up to 4MB"}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Optional Comments */}
        <div>
          <label className="text-2xs font-bold text-slate-400 block mb-1.5">
            {isFarsi ? "توضیحات تکمیلی برای کارشناسان (اختیاری):" : "Additional Comments (Optional):"}
          </label>
          <textarea
            rows={2.5}
            value={addMessage}
            onChange={(e) => setAddMessage(e.target.value)}
            placeholder={isFarsi ? "مثلا: مسی و رونالدو حماسی در ترکیب هستند..." : "Write details about featured special coaches..."}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Submit Ticket */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-3 text-xs font-bold transition duration-200 flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              <span>{isFarsi ? "در حال ارسال فایل..." : "Uploading squad screenshot..."}</span>
            </>
          ) : (
            <>
              <ShieldCheck className="h-4.5 w-4.5" />
              <span>{isFarsi ? "ثبت درخواست ارزیابی دستی" : "Request Manual Review ($)"}</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}

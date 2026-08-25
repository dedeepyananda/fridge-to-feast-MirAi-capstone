import React, { useState } from "react";
import {
  ShieldAlert,
  Copy,
  Check,
  ExternalLink,
  ChefHat,
  X,
  Sparkles,
  ArrowRight,
  Info,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { firebaseConfig } from "../firebase";

export const UnauthorizedDomainModal: React.FC = () => {
  const {
    isDomainModalOpen,
    setIsDomainModalOpen,
    currentHostname,
    signInGuestMode,
    signIn,
  } = useAuth();

  const [copied, setCopied] = useState(false);

  if (!isDomainModalOpen) return null;

  const handleCopy = () => {
    if (navigator.clipboard && currentHostname) {
      navigator.clipboard.writeText(currentHostname);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const firebaseConsoleUrl = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/settings`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 md:p-6 bg-slate-950 border-b border-slate-800 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Authorize Domain for Google Sign-In
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Firebase security requires adding this preview domain to your authorized list.
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsDomainModalOpen(false)}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 md:p-6 space-y-4 text-xs text-slate-300">
          {/* Domain Box */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Current Preview Domain
            </label>
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl p-2.5">
              <span className="font-mono text-sky-400 text-xs flex-1 truncate select-all">
                {currentHostname || window.location.hostname}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="px-3 py-1.5 bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/30 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Steps */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 space-y-2.5">
            <div className="font-bold text-white text-xs flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-sky-400" />
              <span>3 Quick Steps to Authorize (in 30 seconds):</span>
            </div>
            <ol className="list-decimal list-inside space-y-1.5 text-slate-400 text-[11px] leading-relaxed">
              <li>
                Open the{" "}
                <a
                  href={firebaseConsoleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sky-400 underline font-semibold hover:text-sky-300 inline-flex items-center gap-0.5"
                >
                  Firebase Auth Settings Console
                  <ExternalLink className="w-2.5 h-2.5 inline ml-0.5" />
                </a>
              </li>
              <li>
                Scroll to <strong className="text-slate-200">Authorized domains</strong> and click{" "}
                <strong className="text-slate-200">Add domain</strong>.
              </li>
              <li>
                Paste <code className="text-sky-300 bg-slate-900 px-1 py-0.5 rounded text-[10px]">{currentHostname}</code> and save!
              </li>
            </ol>
          </div>

          {/* Instant Guest Mode Alternative */}
          <div className="p-3.5 bg-gradient-to-r from-emerald-950/40 to-teal-950/40 border border-emerald-800/40 rounded-xl flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="font-bold text-emerald-300 text-xs flex items-center gap-1.5">
                <ChefHat className="w-3.5 h-3.5" />
                <span>Continue Instantly with Guest / Demo Chef Mode</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Test full inventory tracking, recipe generator, and meal planning right away.
              </p>
            </div>
            <button
              type="button"
              onClick={signInGuestMode}
              className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all cursor-pointer shrink-0"
            >
              <span>Continue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setIsDomainModalOpen(false)}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 rounded-xl text-xs font-semibold transition-all cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={async () => {
              setIsDomainModalOpen(false);
              await signIn();
            }}
            className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Retry Google Sign-In</span>
          </button>
        </div>
      </div>
    </div>
  );
};

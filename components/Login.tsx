
import React, { useState } from 'react';
import { LogIn, School, AlertCircle, UserPlus, ShieldCheck } from 'lucide-react';

interface LoginProps {
  onLogin: (code: string) => Promise<boolean>;
  configError: string | null;
  onGoToRegister: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin, configError, onGoToRegister }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoggingIn || !code.trim()) return;
    
    setIsLoggingIn(true);
    const success = await onLogin(code);
    if (!success) {
      setError(true);
      setTimeout(() => setError(false), 3000);
    }
    setIsLoggingIn(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-4 font-['Pretendard']">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-100 rounded-full blur-3xl opacity-50"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8 sm:mb-10 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="inline-flex items-center justify-center p-3 bg-white rounded-2xl shadow-xl shadow-blue-100 mb-4 sm:mb-6 border border-blue-50">
            <School className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">스마트 클래스</h1>
          <p className="text-slate-500 text-sm font-medium mt-1 sm:mt-2 px-4">인증코드를 입력하여 접속하세요</p>
        </div>

        <div className="bg-white rounded-[2rem] sm:rounded-[2.5rem] shadow-2xl shadow-slate-200 p-6 sm:p-10 border border-slate-100 animate-in fade-in zoom-in duration-500">
          {configError && (
            <div className="mb-6 bg-amber-50 border border-amber-200 p-3 sm:p-4 rounded-xl sm:rounded-2xl flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-[11px] sm:text-xs text-amber-800 font-semibold leading-relaxed">{configError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3 px-1">
                <label className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest">
                  인증코드
                </label>
              </div>
              <input
                autoFocus
                type="password"
                inputMode="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="••••••"
                disabled={isLoggingIn}
                className={`w-full px-4 py-4 sm:py-5 rounded-2xl sm:rounded-3xl border-2 transition-all text-center tracking-[0.1em] text-xl sm:text-2xl font-black placeholder:tracking-normal placeholder:font-bold placeholder:text-slate-200 outline-none
                  ${error 
                    ? 'border-red-500 ring-4 ring-red-50 bg-red-50' 
                    : 'border-slate-100 ring-4 ring-transparent bg-slate-50 focus:border-blue-500 focus:ring-blue-100'
                  }`}
              />
              {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-xl flex items-center justify-center space-x-2 animate-bounce">
                  <AlertCircle className="w-4 h-4 text-red-500" />
                  <p className="text-red-600 text-[11px] sm:text-xs font-bold">올바르지 않은 코드입니다.</p>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoggingIn || !code.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 sm:py-5 px-6 rounded-2xl sm:rounded-3xl shadow-lg sm:shadow-xl shadow-blue-200 transform transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center space-x-3"
            >
              {isLoggingIn ? (
                <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  <span className="text-base sm:text-lg">입장하기</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-8 sm:mt-10 pt-6 border-t border-slate-50 flex flex-col items-center space-y-4">
            <button 
              onClick={onGoToRegister}
              className="text-xs sm:text-sm font-bold text-slate-400 hover:text-blue-600 transition-colors flex items-center space-x-1 py-2 px-4 rounded-xl hover:bg-blue-50"
            >
              <UserPlus className="w-4 h-4" />
              <span>신규 교사 등록하기</span>
            </button>
            
            <div className="flex items-center space-x-2 text-slate-300">
              <ShieldCheck className="w-4 h-4" />
              <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest">End-to-End Encrypted</span>
            </div>
          </div>
        </div>

        <div className="mt-8 sm:mt-12 text-center">
          <p className="text-slate-400 text-[10px] sm:text-xs font-medium">
            © 2026 Smart Class Account Manager by Hazel
          </p>
        </div>
      </div>
    </div>
  );
};

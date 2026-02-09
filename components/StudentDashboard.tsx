
import React, { useState } from 'react';
import { Student, AppState, Site, Account } from '../types';
import { Globe, LogOut, Key, Copy, Check, ExternalLink, User, ShieldCheck, ShieldOff, AlertCircle } from 'lucide-react';
import { Modal } from './Modal';
import { SupabaseService } from '../utils/supabase';

interface StudentDashboardProps {
  student: Student;
  data: AppState;
  onLogout: () => void;
  onUpdateStudent: (updatedStudent: Student) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ student, data, onLogout, onUpdateStudent }) => {
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);
  const [isChangingCode, setIsChangingCode] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [copyStatus, setCopyStatus] = useState<{[key: string]: boolean}>({});

  const UNIFIED_ERROR = "이 코드는 이미 사용 중이거나 중복되어 사용할 수 없습니다.";

  const handleCopy = (text: string, key: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopyStatus(prev => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setCopyStatus(prev => ({ ...prev, [key]: false }));
    }, 2000);
  };

  const handleChangeCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing) return;

    const codeToTry = newCode.trim().toUpperCase();
    if (!codeToTry) return;

    setIsProcessing(true);
    setError(null);

    const check = await SupabaseService.isEntranceCodeInUse(codeToTry, student.id);
    if (check.inUse) {
      setError(UNIFIED_ERROR);
      setIsProcessing(false);
      return;
    }

    onUpdateStudent({ ...student, entranceCode: codeToTry });
    setIsChangingCode(false);
    setNewCode('');
    setError(null);
    setIsProcessing(false);
    alert("입장 코드가 성공적으로 변경되었습니다.");
  };

  const studentAccounts = data.accounts.filter(a => a.studentId === student.id);
  const studentSites = data.sites.filter(site => studentAccounts.some(acc => acc.siteId === site.id));

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 sm:h-20">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="bg-blue-600 p-1.5 sm:p-2 rounded-lg shadow-md shadow-blue-100 shrink-0">
                <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <span className="text-base sm:text-xl font-bold text-slate-800 truncate max-w-[150px] sm:max-w-none">
                {student.name} 학생
              </span>
            </div>

            <button
              onClick={onLogout}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold text-red-600 hover:bg-red-50 transition-all border border-transparent hover:border-red-100"
            >
              <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>로그아웃</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:py-10 px-4 sm:px-6 lg:px-8">
        <div className="mb-8 bg-blue-600 rounded-[1.8rem] sm:rounded-[2.5rem] p-6 sm:p-10 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
          {/* Decorative element */}
          <div className="absolute top-[-20%] right-[-10%] w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
          
          <div className="text-center md:text-left relative z-10">
            <h2 className="text-2xl sm:text-4xl font-black mb-2 sm:mb-3">안녕하세요, {student.name}님!</h2>
            <p className="text-sm sm:text-lg opacity-90 font-medium">학습 사이트 정보를 확인하고 바로 시작해보세요.</p>
          </div>
          
          <button
            onClick={() => {
              setIsChangingCode(true);
              setError(null);
            }}
            className="w-full md:w-auto bg-white/20 hover:bg-white/30 p-4 sm:p-5 rounded-2xl backdrop-blur-md transition-all flex items-center justify-center md:justify-start space-x-3 border border-white/10 group shadow-lg active:scale-95"
          >
            <div className="bg-white/20 p-2 rounded-xl group-hover:scale-110 transition-transform shrink-0">
              <Key className="w-5 h-5" />
            </div>
            <div className="text-left">
              <p className="text-[9px] font-black uppercase tracking-widest opacity-70 mb-0.5">Security</p>
              <p className="text-sm sm:text-base font-bold">입장 코드 변경</p>
            </div>
          </button>
        </div>

        <div className="flex items-center mb-6 sm:mb-8">
          <div className="w-1 h-6 bg-blue-600 rounded-full mr-3"></div>
          <h3 className="text-lg sm:text-2xl font-bold text-slate-800">나의 학습 사이트</h3>
          <span className="ml-3 px-2 py-0.5 bg-slate-200 text-slate-600 text-[10px] sm:text-xs rounded-full font-black">{studentSites.length}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {studentSites.map(site => (
            <div
              key={site.id}
              onClick={() => setSelectedSite(site)}
              className="bg-white border border-slate-200 rounded-[1.5rem] sm:rounded-2xl p-5 sm:p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group active:bg-slate-50"
            >
              <div className="bg-slate-50 group-hover:bg-blue-600 p-3 rounded-2xl w-12 h-12 flex items-center justify-center transition-all mb-4 group-hover:shadow-lg group-hover:shadow-blue-100">
                <Globe className="w-6 h-6 text-slate-400 group-hover:text-white" />
              </div>
              <h4 className="text-base sm:text-lg font-bold text-slate-800 mb-2 truncate group-hover:text-blue-600 transition-colors">{site.name}</h4>
              <p className="text-slate-500 text-[11px] sm:text-sm mb-6 line-clamp-2 min-h-[2.5rem] leading-relaxed">
                {site.description || '선생님이 등록하신 계정을 확인하세요.'}
              </p>
              <div className="flex items-center text-blue-600 font-black text-xs sm:text-sm border-t border-slate-50 pt-4">
                <span>계정 확인하기</span>
                <ExternalLink className="w-3.5 h-3.5 sm:w-4 sm:h-4 ml-1.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </div>
          ))}

          {studentSites.length === 0 && (
            <div className="col-span-full py-20 text-center bg-white border border-dashed border-slate-200 rounded-[2rem] px-10">
              <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
                <ShieldOff className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-slate-400 font-bold text-base">아직 등록된 계정이 없습니다.</p>
              <p className="text-slate-300 text-xs mt-1">선생님이 계정을 등록하면 이곳에 나타납니다.</p>
            </div>
          )}
        </div>
      </main>

      {selectedSite && (
        <Modal
          isOpen={!!selectedSite}
          onClose={() => setSelectedSite(null)}
          title={`${selectedSite.name}`}
        >
          {(() => {
            const acc = studentAccounts.find(a => a.siteId === selectedSite.id);
            return (
              <div className="space-y-6">
                <div className="bg-slate-50 rounded-2xl p-5 sm:p-6 space-y-5 border border-slate-100">
                  <div className="flex flex-col">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">ID (아이디)</label>
                    <div className="flex items-center justify-between bg-white border border-slate-200 p-3 rounded-xl shadow-sm group">
                      <span className="font-mono text-base sm:text-lg font-black text-slate-800 truncate pr-2">{acc?.username || '(없음)'}</span>
                      <button
                        onClick={() => handleCopy(acc?.username || '', 'user')}
                        className={`p-2.5 rounded-lg transition-all shrink-0 ${copyStatus['user'] ? 'bg-green-500 text-white shadow-lg shadow-green-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                      >
                        {copyStatus['user'] ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">PW (비밀번호)</label>
                    <div className="flex items-center justify-between bg-white border border-slate-200 p-3 rounded-xl shadow-sm">
                      <span className="font-mono text-base sm:text-lg font-black text-slate-800 truncate pr-2">{acc?.password || '(없음)'}</span>
                      <button
                        onClick={() => handleCopy(acc?.password || '', 'pass')}
                        className={`p-2.5 rounded-lg transition-all shrink-0 ${copyStatus['pass'] ? 'bg-green-500 text-white shadow-lg shadow-green-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                      >
                        {copyStatus['pass'] ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                </div>

                <a
                  href={selectedSite.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-100 transition-all transform active:scale-95 text-base"
                >
                  <ExternalLink className="w-5 h-5" />
                  <span>학습 시작하러 가기</span>
                </a>
              </div>
            );
          })()}
        </Modal>
      )}

      {/* Change Code Modal */}
      <Modal isOpen={isChangingCode} onClose={() => setIsChangingCode(false)} title="입장 코드 변경">
        <form onSubmit={handleChangeCode} className="space-y-5">
          <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl mb-4">
            <p className="text-[11px] sm:text-xs text-amber-800 leading-relaxed font-bold">
              입장 코드를 변경하면 다음 로그인부터는 <span className="underline">새로운 코드</span>를 사용해야 합니다. 잊어버리지 않도록 주의하세요!
            </p>
          </div>
          
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 px-1">새로운 코드 설정</label>
            <input
              required
              type="text"
              value={newCode}
              onChange={(e) => {
                setNewCode(e.target.value.toUpperCase());
                setError(null);
              }}
              className={`w-full px-4 py-4 border-2 rounded-2xl outline-none focus:ring-4 font-mono text-center text-xl sm:text-2xl tracking-widest font-black ${error ? 'border-red-500 ring-red-50 focus:ring-red-50 bg-red-50' : 'border-slate-100 ring-blue-50 focus:border-blue-500 focus:ring-blue-100 bg-slate-50'}`}
              placeholder="영어/숫자 입력"
            />
            {error && (
              <div className="mt-3 flex items-start space-x-2 text-red-600 bg-red-50 p-3 rounded-xl border border-red-100">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="text-[11px] font-black leading-tight">{error}</span>
              </div>
            )}
          </div>

          <div className="flex space-x-2 sm:space-x-3 pt-2">
            <button
              type="button"
              onClick={() => setIsChangingCode(false)}
              className="flex-1 px-4 py-4 border-2 border-slate-100 text-slate-500 rounded-2xl font-bold hover:bg-slate-50 transition-all text-sm sm:text-base"
            >
              취소
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 disabled:opacity-50 text-sm sm:text-base"
              disabled={!!error || !newCode.trim() || isProcessing}
            >
              {isProcessing ? '처리 중' : '변경 완료'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

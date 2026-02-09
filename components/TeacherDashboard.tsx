
import React, { useState } from 'react';
import { AppState, Site, Student, Account, SupabaseConfig } from '../types';
import { SiteManagement } from './SiteManagement';
import { StudentManagement } from './StudentManagement';
import { Settings as SettingsIcon, LogOut, Globe, Users, ShieldAlert, Key, RefreshCcw, CheckCircle2, AlertCircle, FileSpreadsheet, Download } from 'lucide-react';
import { Modal } from './Modal';
import { EncryptionService } from '../utils/crypto';
import { SupabaseService } from '../utils/supabase';

interface TeacherDashboardProps {
  data: AppState;
  onUpdate: (updater: (prev: AppState) => AppState) => void;
  onLogout: () => void;
  isSupabaseConnected: boolean;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ 
  data, onUpdate, onLogout, isSupabaseConnected
}) => {
  const [activeTab, setActiveTab] = useState<'sites' | 'students' | 'settings'>('sites');
  const [newTeacherCode, setNewTeacherCode] = useState('');
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [showSaveFeedback, setShowSaveFeedback] = useState(false);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);
  const [isUpdatingCode, setIsUpdatingCode] = useState(false);

  const UNIFIED_ERROR = "이 코드는 이미 사용 중이거나 중복되어 사용할 수 없습니다.";

  const handleUpdateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const codeToTry = newTeacherCode.trim();
    if (!codeToTry || isUpdatingCode || codeToTry === data.teacherCode) return;
    
    setErrorCode(null);
    setIsUpdatingCode(true);

    try {
      const check = await SupabaseService.isTeacherIdInUse(codeToTry);
      if (check.inUse) {
        setErrorCode(UNIFIED_ERROR);
        setIsUpdatingCode(false);
        return;
      }

      if (isSupabaseConnected) {
        const success = await SupabaseService.updateTeacherCodeWithData(data.teacherCode, codeToTry);
        if (!success) {
          setErrorCode("데이터베이스 업데이트 중 오류가 발생했습니다.");
          setIsUpdatingCode(false);
          return;
        }
      }

      onUpdate(prev => ({ ...prev, teacherCode: codeToTry }));
      setNewTeacherCode('');
      setShowSaveFeedback(true);
      setTimeout(() => setShowSaveFeedback(false), 2000);
    } catch (err) {
      setErrorCode("인증코드 변경에 실패했습니다.");
    } finally {
      setIsUpdatingCode(false);
    }
  };

  const handleFullReset = async () => {
    setIsResetting(true);
    try {
      if (isSupabaseConnected && SupabaseService.getClient()) {
        await Promise.all([
          SupabaseService.deleteAllAccounts(data.teacherCode),
          SupabaseService.deleteAllStudents(data.teacherCode),
          SupabaseService.deleteAllSites(data.teacherCode)
        ]);
        await SupabaseService.deleteTeacher(data.teacherCode);
      }
      
      EncryptionService.clear();
      onUpdate(() => ({
        students: [],
        sites: [],
        accounts: [],
        teacherCode: "1234"
      }));
      
      setIsResetConfirmOpen(false);
      onLogout();
      alert("모든 데이터와 교사 정보가 정상적으로 삭제되었습니다.");
    } catch (err) {
      console.error(err);
      alert("초기화 중 오류가 발생했습니다.");
    } finally {
      setIsResetting(false);
    }
  };

  const downloadCSVBackup = () => {
    const headers = ['학생 이름', '입장 코드', '학습 사이트', '아이디', '비밀번호', '사이트 URL'];
    let csvRows = [headers.join(',')];
    data.accounts.forEach(acc => {
      const student = data.students.find(s => s.id === acc.studentId);
      const site = data.sites.find(s => s.id === acc.siteId);
      const row = [student?.name || '', student?.entranceCode || '', site?.name || '', acc.username || '', acc.password || '', site?.url || ''];
      csvRows.push(row.map(val => `"${val.toString().replace(/"/g, '""')}"`).join(','));
    });
    const blob = new Blob(['\uFEFF' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `백업_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 sm:h-20">
            <div className="flex items-center">
              <div className="bg-blue-600 p-1.5 sm:p-2 rounded-lg mr-2 sm:mr-3 shadow-md">
                <Globe className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div className="flex flex-col">
                <h1 className="text-sm sm:text-lg font-bold text-slate-800 leading-tight">교사 대시보드</h1>
                <div className="flex items-center space-x-1.5 text-[8px] sm:text-[10px] font-black uppercase tracking-wider">
                  <span className="text-green-600">Encrypted</span>
                  <span className={isSupabaseConnected ? 'text-blue-600' : 'text-slate-400'}>
                    {isSupabaseConnected ? 'Cloud' : 'Local'}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-1 sm:space-x-2">
              <nav className="flex items-center space-x-0.5 sm:space-x-1 bg-slate-100 p-1 rounded-xl">
                <button onClick={() => setActiveTab('sites')} className={`px-2 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all ${activeTab === 'sites' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>사이트</button>
                <button onClick={() => setActiveTab('students')} className={`px-2 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all ${activeTab === 'students' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>학생</button>
                <button onClick={() => setActiveTab('settings')} className={`px-2 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all ${activeTab === 'settings' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>설정</button>
              </nav>
              <button onClick={onLogout} className="p-2 sm:p-2.5 text-red-600 hover:bg-red-50 rounded-xl transition-colors shrink-0">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:py-10 px-4 sm:px-6 lg:px-8">
        {activeTab === 'sites' && <SiteManagement data={data} onUpdate={onUpdate} />}
        {activeTab === 'students' && <StudentManagement data={data} onUpdate={onUpdate} />}
        {activeTab === 'settings' && (
          <div className="max-w-2xl mx-auto space-y-6 sm:space-y-8">
            <div className="bg-white rounded-[1.5rem] sm:rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-blue-600 p-2 rounded-xl text-white shadow-md"><Key className="w-5 h-5 sm:w-6 sm:h-6" /></div>
                <div>
                  <h2 className="text-base sm:text-xl font-bold">인증코드 관리</h2>
                  <p className="text-[10px] sm:text-xs text-slate-400 font-medium">현재: <span className="text-blue-600 font-bold">{data.teacherCode}</span></p>
                </div>
              </div>
              <form onSubmit={handleUpdateCode} className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input type="text" value={newTeacherCode} onChange={(e) => setNewTeacherCode(e.target.value)} placeholder="새 코드 입력" className="flex-1 px-4 py-3 border border-slate-200 rounded-xl font-bold outline-none focus:ring-4 focus:ring-blue-50 transition-all text-sm sm:text-base" />
                  <button type="submit" disabled={isUpdatingCode} className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50 text-sm sm:text-base">
                    {isUpdatingCode ? '변경 중...' : '변경하기'}
                  </button>
                </div>
                {showSaveFeedback && <p className="text-green-600 text-[10px] sm:text-xs font-bold flex items-center bg-green-50 p-2 rounded-lg"><CheckCircle2 className="w-3 h-3 mr-1" /> 성공적으로 변경되었습니다.</p>}
                {errorCode && <p className="text-red-500 text-[10px] sm:text-xs font-bold flex items-center bg-red-50 p-3 rounded-lg"><AlertCircle className="w-3.5 h-3.5 mr-1.5 shrink-0" /> {errorCode}</p>}
                
                <div className="mt-4 bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-start space-x-3">
                  <AlertCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <p className="text-[10px] sm:text-[11px] text-slate-500 leading-relaxed font-medium">
                    인증코드를 변경하면 클라우드 데이터 소유자 정보가 자동으로 이전됩니다. 
                    다음 로그인부터는 새 코드를 사용하세요.
                  </p>
                </div>
              </form>
            </div>

            <div className="bg-white rounded-[1.5rem] sm:rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-slate-100 p-2 rounded-xl"><FileSpreadsheet className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" /></div>
                <h2 className="text-base sm:text-xl font-bold">데이터 백업</h2>
              </div>
              <div className="p-5 sm:p-6 bg-slate-50 rounded-2xl sm:rounded-3xl border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="text-xs sm:text-sm font-bold">엑셀(CSV) 백업</h4>
                  <p className="text-[10px] text-slate-500 font-medium">현재까지 등록된 학생 계정 정보를 다운로드합니다.</p>
                </div>
                <button onClick={downloadCSVBackup} className="bg-white border-2 border-slate-100 p-2.5 sm:p-3 rounded-xl shadow-sm hover:bg-slate-50 transition-all flex items-center justify-center space-x-2">
                  <Download className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                  <span className="text-[10px] sm:text-xs font-bold text-slate-600">CSV 다운로드</span>
                </button>
              </div>
            </div>

            <div className="bg-white rounded-[1.5rem] sm:rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
              <div className="flex items-center space-x-3 mb-6 text-red-600">
                <div className="bg-red-50 p-2 rounded-xl"><RefreshCcw className="w-5 h-5 sm:w-6 sm:h-6" /></div>
                <h2 className="text-base sm:text-xl font-bold">시스템 초기화</h2>
              </div>
              <button onClick={() => setIsResetConfirmOpen(true)} className="w-full bg-red-600 text-white font-bold py-3.5 sm:py-4 rounded-xl shadow-md hover:bg-red-700 transition-all active:scale-95 text-sm sm:text-base">모든 데이터 삭제 및 로그아웃</button>
            </div>
          </div>
        )}
      </main>

      <Modal isOpen={isResetConfirmOpen} onClose={() => setIsResetConfirmOpen(false)} title="초기화 확인">
        <div className="text-center">
          <div className="bg-red-50 p-4 rounded-full w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-4"><ShieldAlert className="w-7 h-7 sm:w-8 sm:h-8 text-red-600" /></div>
          <h3 className="text-base sm:text-lg font-bold">정말로 초기화하시겠습니까?</h3>
          <p className="text-slate-500 mt-2 text-[11px] sm:text-sm leading-relaxed">저장된 모든 데이터가<br/><span className="text-red-600 font-bold underline">DB에서 영구 삭제</span>되며 복구할 수 없습니다.</p>
          <div className="mt-8 flex space-x-3">
            <button onClick={() => setIsResetConfirmOpen(false)} className="flex-1 px-4 py-3 border border-slate-200 rounded-xl font-bold text-sm">취소</button>
            <button onClick={handleFullReset} className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl font-bold text-sm" disabled={isResetting}>
              {isResetting ? '삭제 중...' : '모두 삭제'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

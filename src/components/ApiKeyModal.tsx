import React, { useState, useEffect } from 'react';
import {
  Key,
  Lock,
  Download,
  Upload,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Shield,
  X,
  Radio,
  FileCode,
  Zap,
} from 'lucide-react';
import {
  encryptApiKey,
  decryptApiKey,
  downloadEncryptedKeyFile,
  EncryptedPayload,
} from '../utils/crypto';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  onSaveApiKey: (newKey: string) => void;
  onTestConnection: (testKey?: string) => Promise<{
    success: boolean;
    message: string;
    latencyMs?: number;
    responseSample?: string;
    keySource?: string;
    maskedKey?: string;
    error?: string;
  }>;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({
  isOpen,
  onClose,
  apiKey,
  onSaveApiKey,
  onTestConnection,
}) => {
  const [inputKey, setInputKey] = useState(apiKey);
  const [passphrase, setPassphrase] = useState('');
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    latencyMs?: number;
    responseSample?: string;
    keySource?: string;
    maskedKey?: string;
  } | null>(null);

  const [activeTab, setActiveTab] = useState<'manage' | 'import'>('manage');
  const [importPassphrase, setImportPassphrase] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);

  useEffect(() => {
    setInputKey(apiKey);
    setTestResult(null);
  }, [apiKey, isOpen]);

  if (!isOpen) return null;

  const handleTest = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await onTestConnection(inputKey.trim());
      setTestResult(res);
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err.message || '연결 테스트 중 오류 발생',
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleEncryptAndDownload = async () => {
    const keyToEncrypt = inputKey.trim();
    if (!keyToEncrypt) {
      alert('암호화하여 저장할 API Key를 입력해주세요.');
      return;
    }

    try {
      const customPass = passphrase.trim() || 'LUMINA_DEFAULT_SECURE_KEY_2026';
      const payload = await encryptApiKey(keyToEncrypt, customPass);

      // 1. Save encrypted payload string into localStorage
      localStorage.setItem('lumina_encrypted_api_key', JSON.stringify(payload));
      onSaveApiKey(keyToEncrypt);

      // 2. Download file to user local drive
      downloadEncryptedKeyFile(payload, `lumina_api_keys_${Date.now().toString().slice(-4)}.enc.json`);

      alert('✅ API Key가 AES-256으로 암호화되어 사용자 로컬드라이브 및 앱에 저장되었습니다!');
    } catch (err) {
      console.error('Encryption failed:', err);
      alert('암호화 저장 실패: ' + (err as Error).message);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const payload: EncryptedPayload = JSON.parse(text);

      if (!payload.ciphertext || !payload.salt || !payload.iv) {
        throw new Error('올바른 암호화 API Key 파일(.enc.json) 형식이 아닙니다.');
      }

      const pass = importPassphrase.trim() || 'LUMINA_DEFAULT_SECURE_KEY_2026';
      const decryptedKey = await decryptApiKey(payload, pass);

      setInputKey(decryptedKey);
      onSaveApiKey(decryptedKey);
      localStorage.setItem('lumina_encrypted_api_key', text);

      setImportStatus('✅ 암호화 복호화 성공! API Key가 복원되어 저장되었습니다.');
      
      // Auto run test
      const testRes = await onTestConnection(decryptedKey);
      setTestResult(testRes);
    } catch (err: any) {
      console.error('Import failed:', err);
      setImportStatus('❌ 복호화 실패: 비밀번호가 일치하지 않거나 파일이 손상되었습니다.');
    }
  };

  const handleClearKey = () => {
    if (confirm('저장된 API Key를 삭제하고 시스템 기본 환경을 사용하시겠습니까?')) {
      localStorage.removeItem('lumina_encrypted_api_key');
      setInputKey('');
      onSaveApiKey('');
      setTestResult(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-zinc-100">
        {/* Header */}
        <div className="p-5 border-b border-zinc-800/80 flex items-center justify-between bg-zinc-950/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-600/10 border border-blue-500/20 text-blue-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-1.5">
                외장 API KEY 암호화 관리
              </h2>
              <p className="text-[11px] text-zinc-400">
                사용자의 로컬 드라이브에 안전하게 암호화하여 저장합니다
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-zinc-800 bg-zinc-950/40 text-xs">
          <button
            onClick={() => setActiveTab('manage')}
            className={`flex-1 py-3 font-semibold transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'manage'
                ? 'text-blue-400 border-b-2 border-blue-500 bg-blue-500/5'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            Key 설정 및 연결 테스트
          </button>
          <button
            onClick={() => setActiveTab('import')}
            className={`flex-1 py-3 font-semibold transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'import'
                ? 'text-blue-400 border-b-2 border-blue-500 bg-blue-500/5'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            로컬 암호화 파일 불러오기
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 text-xs overflow-y-auto max-h-[75vh]">
          {activeTab === 'manage' && (
            <>
              {/* Status Badge */}
              <div className="p-3 bg-zinc-950/80 rounded-2xl border border-zinc-800/80 flex items-center justify-between">
                <span className="text-zinc-400 flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
                  현재 연동 상태
                </span>
                <span className="font-mono px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  {inputKey ? 'CUSTOM EXTERNAL KEY' : 'SYSTEM DEFAULT KEY'}
                </span>
              </div>

              {/* Input API Key */}
              <div className="space-y-1.5">
                <label className="text-zinc-300 font-semibold flex items-center justify-between">
                  <span>Gemini API Key 입력</span>
                  <span className="text-[10px] text-zinc-500 font-normal">AES-256 암호화 적용</span>
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={inputKey}
                    onChange={(e) => setInputKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 font-mono"
                  />
                  {inputKey && (
                    <button
                      onClick={() => setInputKey('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Optional Custom Master Passphrase for Encryption */}
              <div className="space-y-1.5">
                <label className="text-zinc-400 text-[11px] flex items-center gap-1">
                  <Lock className="w-3 h-3 text-blue-400" />
                  파일 보안 비밀번호 (선택 사항)
                </label>
                <input
                  type="password"
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  placeholder="미입력 시 기본 보안 키로 암호화"
                  className="w-full bg-zinc-950/80 border border-zinc-800/80 rounded-xl px-3 py-2 text-zinc-300 placeholder:text-zinc-600 text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Actions Grid */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                {/* Test Connection Button */}
                <button
                  onClick={handleTest}
                  disabled={isTesting}
                  className="py-2.5 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 rounded-xl font-bold flex items-center justify-center gap-1.5 border border-zinc-700 transition-all disabled:opacity-50"
                >
                  {isTesting ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-400" />
                  ) : (
                    <Zap className="w-3.5 h-3.5 text-yellow-400" />
                  )}
                  {isTesting ? '연결 확인 중...' : '연결 테스트'}
                </button>

                {/* Encrypt & Save to Local Drive Button */}
                <button
                  onClick={handleEncryptAndDownload}
                  className="py-2.5 px-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-blue-600/20 transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  암호화 저장 & 파일 받기
                </button>
              </div>

              {/* Connection Test Result Display */}
              {testResult && (
                <div
                  className={`p-3.5 rounded-2xl border text-left space-y-2 animate-fadeIn ${
                    testResult.success
                      ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'
                      : 'bg-rose-950/30 border-rose-500/30 text-rose-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-bold text-xs">
                      {testResult.success ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400" />
                      )}
                      <span>{testResult.message}</span>
                    </div>

                    {testResult.latencyMs !== undefined && (
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-black/40 text-zinc-300">
                        ⚡ {testResult.latencyMs} ms
                      </span>
                    )}
                  </div>

                  {testResult.maskedKey && (
                    <div className="text-[11px] opacity-80 font-mono">
                      적용 Key: {testResult.maskedKey} ({testResult.keySource})
                    </div>
                  )}

                  {testResult.responseSample && (
                    <div className="p-2 bg-black/40 rounded-lg text-[10px] font-mono text-emerald-300 border border-emerald-500/20">
                      응답 샘플: "{testResult.responseSample}"
                    </div>
                  )}
                </div>
              )}

              {/* Delete / Clear button */}
              {inputKey && (
                <div className="text-center pt-2">
                  <button
                    onClick={handleClearKey}
                    className="text-[11px] text-zinc-500 hover:text-rose-400 underline transition-colors"
                  >
                    외장 API Key 삭제 및 기본 설정 복원
                  </button>
                </div>
              )}
            </>
          )}

          {activeTab === 'import' && (
            <div className="space-y-4 text-left">
              <div className="p-4 bg-zinc-950/60 rounded-2xl border border-zinc-800 text-zinc-300 space-y-2">
                <div className="flex items-center gap-2 text-blue-400 font-bold">
                  <FileCode className="w-4 h-4" />
                  로컬 드라이브의 .enc.json 파일 읽기
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  전에 사용자 컴퓨터에 저장했던 API Key 암호화 파일(<code className="text-blue-300">.enc.json</code>)을 선택하면
                  즉시 복호화하여 앱에 적용합니다.
                </p>
              </div>

              {/* Password for decrypting */}
              <div className="space-y-1.5">
                <label className="text-zinc-300 font-semibold text-xs flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-blue-400" />
                  파일 암호 해제 비밀번호 (설정한 경우)
                </label>
                <input
                  type="password"
                  value={importPassphrase}
                  onChange={(e) => setImportPassphrase(e.target.value)}
                  placeholder="미설정 시 기본값으로 복호화 시도"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 text-xs"
                />
              </div>

              {/* File Upload Area */}
              <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-zinc-700 hover:border-blue-500 bg-zinc-950/40 rounded-2xl cursor-pointer transition-colors group">
                <Upload className="w-8 h-8 text-zinc-500 group-hover:text-blue-400 mb-2 transition-colors" />
                <span className="text-xs font-bold text-zinc-300 group-hover:text-blue-400">
                  암호화 키 파일 선택 (.enc.json)
                </span>
                <span className="text-[10px] text-zinc-500 mt-1">클릭하여 로컬 파일 탐색기 열기</span>
                <input
                  type="file"
                  accept=".json,.enc,.txt"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </label>

              {importStatus && (
                <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-xs font-medium text-center">
                  {importStatus}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-800/80 bg-zinc-950/80 flex items-center justify-between text-[11px] text-zinc-500">
          <span className="flex items-center gap-1">
            <Lock className="w-3 h-3 text-emerald-400" /> WebCrypto AES-256-GCM
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg font-bold"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};

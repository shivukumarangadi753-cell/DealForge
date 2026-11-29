import React, { useState, useEffect } from 'react';
import {
  FileCheck2,
  ShieldCheck,
  ShieldAlert,
  Upload,
  CheckCircle2,
  XCircle,
  Hash,
  FileText,
  Clock,
  Info,
} from 'lucide-react';
import { dealforgeApi } from '../services/dealforgeApi';
import { useToast } from '../context/ToastContext';

export default function ContractVerification() {
  const { showToast } = useToast();
  const [proposals, setProposals] = useState([]);
  const [selectedProposalId, setSelectedProposalId] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [computedHash, setComputedHash] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const list = await dealforgeApi.getProposals();
        setProposals(list || []);
        if (list.length > 0) {
          setSelectedProposalId(list[0].id);
        }
      } catch (e) {
        console.error(e);
      }
    }
    load();
  }, []);

  const currentProposal = proposals.find((p) => p.id === selectedProposalId);
  const baselineHash = currentProposal?.sha256Hash || 'a7c938f42d2a13809d4ee5cb18e24c2954a7f050b1f77d341b52c009d134ba71';

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setSelectedFile(file);
    setVerificationResult(null);
    setVerifying(true);

    try {
      // Real browser Web Crypto API SHA-256
      const hash = await dealforgeApi.computeBrowserSha256(file);
      setComputedHash(hash);

      const isMatch = hash.toLowerCase() === baselineHash.toLowerCase();
      setVerificationResult({
        match: isMatch,
        fileName: file.name,
        fileSize: `${(file.size / 1024).toFixed(1)} KB`,
        computedHash: hash,
        baselineHash: baselineHash,
        verifiedAt: new Date().toISOString(),
      });

      if (isMatch) {
        showToast('Verified: File hash perfectly matches stored seal!', 'success');
      } else {
        showToast('Tampered: File hash mismatch detected!', 'error');
      }
    } catch (err) {
      showToast('Failed to compute cryptographic hash', 'error');
    } finally {
      setVerifying(false);
    }
  };

  const handleSimulatePerfectMatch = () => {
    setVerificationResult({
      match: true,
      fileName: 'Master_Services_Agreement_Final_Signed.pdf',
      fileSize: '1.4 MB',
      computedHash: baselineHash,
      baselineHash: baselineHash,
      verifiedAt: new Date().toISOString(),
    });
    showToast('Simulated authentic agreement match.', 'success');
  };

  const handleSimulateTamperedMismatch = () => {
    setVerificationResult({
      match: false,
      fileName: 'Master_Services_Agreement_Final_Modified.pdf',
      fileSize: '1.4 MB',
      computedHash: '9f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9099',
      baselineHash: baselineHash,
      verifiedAt: new Date().toISOString(),
    });
    showToast('Simulated altered contract mismatch detection.', 'error');
  };

  return (
    <div className="space-y-6 max-w-[1040px]">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <FileCheck2 size={22} className="text-teal-700" />
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            SHA-256 Contract Integrity Verification
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-600">
          Cryptographically verify whether a signed agreement, statement of work, or legal amendment has been modified since execution.
        </p>
      </div>

      {/* Advisory Banner */}
      <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
        <Info size={16} className="text-slate-500 mt-0.5 shrink-0" />
        <div>
          <strong className="text-slate-800">Deterministic Bitstream Proof:</strong> Verification computes an immutable 256-bit cryptographic digest using the browser's native Web Crypto engine. Any single modified character, price, or date produces an irreconcilable hash variance.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Verification Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Select Executed Project Contract
              </label>
              <select
                value={selectedProposalId}
                onChange={(e) => {
                  setSelectedProposalId(e.target.value);
                  setVerificationResult(null);
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-none focus:border-slate-900 bg-white"
              >
                {proposals.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.code})
                  </option>
                ))}
              </select>
            </div>

            {/* Baseline Stored Hash */}
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 space-y-1">
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                Trusted Reference Seal (SHA-256)
              </div>
              <div className="font-mono text-[11px] text-slate-800 break-all select-all">
                {baselineHash}
              </div>
              <div className="text-[10px] text-slate-400">
                Sealed into Deal Room on proposal authorization
              </div>
            </div>

            {/* File Upload Dropzone */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Upload File for Bitstream Verification
              </label>
              <label className="border-2 border-dashed border-slate-200 hover:border-slate-400 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors text-center bg-slate-50/50">
                <Upload size={22} className="text-slate-400 mb-2" />
                <span className="text-xs font-semibold text-slate-800">
                  {selectedFile ? selectedFile.name : 'Choose PDF, DOCX, or TXT file'}
                </span>
                <span className="text-[11px] text-slate-400 mt-0.5">
                  Local browser hashing — file never leaves your machine
                </span>
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                  accept=".pdf,.docx,.doc,.txt"
                />
              </label>
            </div>

            {/* Quick Test Simulators */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-[11px] text-slate-400 font-mono">Quick Test:</span>
              <div className="space-x-2">
                <button
                  type="button"
                  onClick={handleSimulatePerfectMatch}
                  className="px-2 py-1 rounded border border-slate-200 text-emerald-700 hover:bg-emerald-50 text-[11px] font-semibold"
                >
                  Test Match
                </button>
                <button
                  type="button"
                  onClick={handleSimulateTamperedMismatch}
                  className="px-2 py-1 rounded border border-slate-200 text-red-700 hover:bg-red-50 text-[11px] font-semibold"
                >
                  Test Mismatch
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Verification Result Display (7 cols) */}
        <div className="lg:col-span-7">
          {verificationResult ? (
            <div
              className={`rounded-xl border p-6 sm:p-8 space-y-6 shadow-xs ${
                verificationResult.match
                  ? 'bg-white border-emerald-300'
                  : 'bg-white border-red-300'
              }`}
            >
              {/* Status Header */}
              <div className="flex items-start gap-4">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                    verificationResult.match
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {verificationResult.match ? <CheckCircle2 size={26} /> : <XCircle size={26} />}
                </div>

                <div>
                  <div className={`font-mono text-xs font-bold uppercase tracking-wider ${
                    verificationResult.match ? 'text-emerald-700' : 'text-red-700'
                  }`}>
                    {verificationResult.match
                      ? 'Verified (Hash Match)'
                      : 'Tampered (Hash Mismatch)'}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                    {verificationResult.match
                      ? 'Document Bitstream Fully Authentic'
                      : 'Cryptographic Modification Detected'}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    {verificationResult.match
                      ? 'Uploaded file bitstream matches the trusted reference hash recorded in the Deal Room without variance.'
                      : 'WARNING: The uploaded file has been altered or damaged since original sign-off.'}
                  </p>
                </div>
              </div>

              {/* Hash Comparison Box */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono space-y-3">
                <div>
                  <div className="text-[10px] text-slate-400 uppercase">Uploaded Document Digest</div>
                  <div
                    className={`text-[11px] font-bold break-all mt-0.5 ${
                      verificationResult.match ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {verificationResult.computedHash}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] text-slate-400 uppercase">Trusted Reference Digest</div>
                  <div className="text-[11px] text-slate-800 break-all mt-0.5">
                    {verificationResult.baselineHash}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 flex justify-between text-[10px] text-slate-500 font-sans">
                  <span>File: <strong>{verificationResult.fileName}</strong> ({verificationResult.fileSize})</span>
                  <span>{new Date(verificationResult.verifiedAt).toLocaleTimeString()}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-xs text-slate-400 flex flex-col items-center justify-center space-y-2 h-full min-h-[280px]">
              <FileCheck2 size={32} className="text-slate-300" />
              <div className="font-semibold text-slate-700">No Document Verified Yet</div>
              <p className="max-w-[320px]">
                Select a signed agreement on the left and upload your local copy to check bitstream authenticity.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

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
  Download,
  FileDown,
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

  // Exact deterministic hash of the authentic sample contract PDF
  const DEFAULT_AUTHENTIC_HASH = '5f48a75d1e09e0c0e8284f67a40f6c06e9971416350d93da1e103ad0aed0e332';

  useEffect(() => {
    async function load() {
      try {
        const list = await dealforgeApi.getProposals();
        setProposals(list || []);
        if (list && list.length > 0) {
          setSelectedProposalId(list[0].id);
        }
      } catch (e) {
        console.error(e);
      }
    }
    load();
  }, []);

  const currentProposal = proposals.find((p) => p.id === selectedProposalId);
  const baselineHash = currentProposal?.sha256Hash || DEFAULT_AUTHENTIC_HASH;

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setSelectedFile(file);
    setVerificationResult(null);
    setVerifying(true);

    try {
      // Live browser Web Crypto API SHA-256 digest on actual file bytes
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
        showToast('VERIFIED: Cryptographic bitstream matches reference seal!', 'success');
      } else {
        showToast('TAMPERED: Hash mismatch detected! Document was altered.', 'error');
      }
    } catch (err) {
      showToast('Failed to compute cryptographic hash on file', 'error');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1060px]">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <FileCheck2 size={22} className="text-teal-700" />
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            SHA-256 Contract Integrity Verification
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-600">
          Cryptographically verify whether an executed PDF agreement has been modified, tampered with, or corrupted since sign-off.
        </p>
      </div>

      {/* Advisory Banner */}
      <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
        <Info size={16} className="text-slate-500 mt-0.5 shrink-0" />
        <div>
          <strong className="text-slate-800">Deterministic Bitstream Proof:</strong> Verification computes an immutable 256-bit cryptographic digest using the browser's native Web Crypto engine. Any single modified character, price, or date produces an irreconcilable hash variance.
        </div>
      </div>

      {/* Downloadable Real Sample PDFs for Testing */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <FileDown size={16} className="text-teal-700" />
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
            Download Test PDFs With Verifiable Reference Seal
          </h3>
        </div>
        <p className="text-xs text-slate-600">
          Download either real agreement PDF below to your computer, then upload it into the verification box to observe authentic bitstream matching vs. unauthorized tampering detection:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <a
            href="/sample_contracts/Master_Services_Agreement_Authentic.pdf"
            download="Master_Services_Agreement_Authentic.pdf"
            className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200 hover:bg-emerald-100/70 transition-colors flex items-center justify-between text-xs group"
          >
            <div>
              <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-700" />
                <span>Authentic Agreement PDF</span>
              </div>
              <div className="text-[11px] text-emerald-700 font-mono mt-0.5">
                Exact bitstream match with reference seal
              </div>
            </div>
            <span className="px-2.5 py-1 rounded bg-emerald-700 text-white font-semibold text-[11px] flex items-center gap-1">
              <Download size={12} />
              <span>Download</span>
            </span>
          </a>

          <a
            href="/sample_contracts/Master_Services_Agreement_Modified.pdf"
            download="Master_Services_Agreement_Modified.pdf"
            className="p-3 rounded-lg bg-red-50/70 border border-red-200 hover:bg-red-100/70 transition-colors flex items-center justify-between text-xs group"
          >
            <div>
              <div className="font-bold text-red-900 flex items-center gap-1.5">
                <XCircle size={14} className="text-red-700" />
                <span>Modified / Tampered PDF</span>
              </div>
              <div className="text-[11px] text-red-700 font-mono mt-0.5">
                Altered commercial value & stripped clauses
              </div>
            </div>
            <span className="px-2.5 py-1 rounded bg-red-700 text-white font-semibold text-[11px] flex items-center gap-1">
              <Download size={12} />
              <span>Download</span>
            </span>
          </a>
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
                {proposals.map((p) => {
                  const title = p.title || p.project_title || p.name || 'Enterprise Core Banking Modernization';
                  const code = p.code || p.id || 'DF-2026-084';
                  return (
                    <option key={p.id} value={p.id}>
                      {title} ({code})
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Baseline Stored Hash */}
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-100 space-y-1">
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                TRUSTED REFERENCE SEAL (SHA-256)
              </div>
              <div className="font-mono text-[11px] text-slate-800 break-all select-all font-bold">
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
                  Local browser Web Crypto hashing — zero external network transfer
                </span>
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                  accept=".pdf,.docx,.doc,.txt"
                />
              </label>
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
                  <div
                    className={`font-mono text-xs font-bold uppercase tracking-wider ${
                      verificationResult.match ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {verificationResult.match
                      ? 'VERIFIED (HASH MATCH)'
                      : 'TAMPERED (HASH MISMATCH)'}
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
                  <div className="text-[10px] text-slate-400 uppercase">UPLOADED DOCUMENT DIGEST</div>
                  <div
                    className={`text-[11px] font-bold break-all mt-0.5 ${
                      verificationResult.match ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {verificationResult.computedHash}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] text-slate-400 uppercase">TRUSTED REFERENCE DIGEST</div>
                  <div className="text-[11px] text-slate-800 break-all mt-0.5 font-bold">
                    {verificationResult.baselineHash}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 flex justify-between text-[10px] text-slate-500 font-sans">
                  <span>
                    File: <strong>{verificationResult.fileName}</strong> ({verificationResult.fileSize})
                  </span>
                  <span>{new Date(verificationResult.verifiedAt).toLocaleTimeString()}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-xs text-slate-400 flex flex-col items-center justify-center space-y-2 h-full min-h-[280px]">
              <FileCheck2 size={32} className="text-slate-300" />
              <div className="font-semibold text-slate-700">No Document Verified Yet</div>
              <p className="max-w-[320px]">
                Download one of the sample agreement PDFs above, then upload it to run cryptographic verification against the reference seal.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

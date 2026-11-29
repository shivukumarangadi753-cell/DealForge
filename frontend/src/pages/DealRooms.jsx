import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  FolderLock,
  FileText,
  Upload,
  MessageSquare,
  Clock,
  Shield,
  Download,
  Lock,
  Eye,
  Send,
  Plus,
} from 'lucide-react';
import { dealforgeApi } from '../services/dealforgeApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function DealRooms() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeRoomId = searchParams.get('id');

  const [dealRooms, setDealRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [activeTab, setActiveTab] = useState('documents'); // 'documents' | 'comments' | 'timeline'
  const [newComment, setNewComment] = useState('');
  const [uploadFileName, setUploadFileName] = useState('');
  const [uploadDocType, setUploadDocType] = useState('contract');
  const [uploadVisibility, setUploadVisibility] = useState('both');

  const isAgency = user?.role === 'agency';

  useEffect(() => {
    async function load() {
      try {
        const rooms = await dealforgeApi.getDealRooms();
        setDealRooms(rooms || []);
        if (rooms.length > 0) {
          const toSelect = activeRoomId
            ? rooms.find((r) => r.id === activeRoomId) || rooms[0]
            : rooms[0];
          setSelectedRoom(toSelect);
        }
      } catch (e) {
        console.error(e);
      }
    }
    load();
  }, [activeRoomId]);

  const handleSelectRoom = (room) => {
    setSelectedRoom(room);
    setSearchParams({ id: room.id });
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedRoom) return;

    try {
      const updated = await dealforgeApi.addDealRoomComment(
        selectedRoom.id,
        newComment.trim(),
        user?.name || (isAgency ? 'Aarav Mehta' : 'Sarah Jenkins'),
        isAgency ? 'Agency' : 'Client'
      );
      setSelectedRoom(updated);
      setNewComment('');
      showToast('Comment posted to Deal Room discussion.', 'success');
    } catch (e) {
      showToast('Could not post comment', 'error');
    }
  };

  const handleSimulateUpload = (e) => {
    e.preventDefault();
    if (!uploadFileName.trim()) return;

    const newDoc = {
      id: `doc-${Date.now()}`,
      title: uploadFileName.trim(),
      type: uploadDocType,
      size: '1.2 MB',
      uploadedBy: user?.name || (isAgency ? 'Aarav Mehta (Apex)' : 'Sarah Jenkins (FinCorp)'),
      sha256Hash: '4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945',
      uploadedAt: new Date().toISOString(),
      visibility: uploadVisibility,
    };

    selectedRoom.documents = [newDoc, ...(selectedRoom.documents || [])];
    selectedRoom.activityTimeline = [
      {
        id: `act-${Date.now()}`,
        event: `Document "${uploadFileName}" uploaded with SHA-256 seal`,
        user: user?.name || 'User',
        time: new Date().toLocaleString(),
      },
      ...(selectedRoom.activityTimeline || []),
    ];

    setUploadFileName('');
    showToast(`Uploaded and cryptographically sealed "${newDoc.title}".`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Digital Deal Rooms
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
          Audited collaboration workspaces connecting agencies and clients across finalized agreements, sealed deliverables, and threaded sign-offs.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Workspace Selector (Left 4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono">
            Active Project Workspaces ({dealRooms.length})
          </div>

          <div className="space-y-2">
            {dealRooms.map((room) => {
              const isSelected = selectedRoom?.id === room.id;
              return (
                <div
                  key={room.id}
                  onClick={() => handleSelectRoom(room)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-white border-slate-900 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-mono font-bold text-slate-900">{room.proposalCode}</span>
                    <span className="text-[11px] font-semibold text-emerald-700">
                      {room.status === 'active' ? 'Active Contract' : 'Negotiation'}
                    </span>
                  </div>
                  <h3 className="text-xs font-bold text-slate-900 line-clamp-1 mb-1">
                    {room.name}
                  </h3>
                  <div className="text-[11px] text-slate-500 font-mono">
                    Value: ₹{Number(room.contractValueINR || 0).toLocaleString()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Workspace Content (Right 8 cols) */}
        <div className="lg:col-span-8">
          {selectedRoom ? (
            <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
              {/* Room Header */}
              <div className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="text-[11px] font-mono text-slate-400 mb-0.5">
                    WORKSPACE ID: {selectedRoom.id}
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                    {selectedRoom.name}
                  </h2>
                  <div className="text-xs text-slate-600 mt-1">
                    Client: <strong>{selectedRoom.clientName}</strong> ({selectedRoom.clientContact}) • Agency: <strong>{selectedRoom.agencyName}</strong>
                  </div>
                </div>

                <div className="text-right font-mono tabular-nums">
                  <div className="text-xs text-slate-400">Total Contract Value</div>
                  <div className="text-xl font-bold text-slate-900 mt-0.5">
                    ₹{Number(selectedRoom.contractValueINR || 0).toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setActiveTab('documents')}
                  className={`px-3 py-1.5 rounded-md transition-colors ${
                    activeTab === 'documents'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  Controlled Documents ({selectedRoom.documents?.length || 0})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('comments')}
                  className={`px-3 py-1.5 rounded-md transition-colors ${
                    activeTab === 'comments'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  Threaded Discussion ({selectedRoom.comments?.length || 0})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('timeline')}
                  className={`px-3 py-1.5 rounded-md transition-colors ${
                    activeTab === 'timeline'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  Activity Audit Trail
                </button>
              </div>

              {/* TAB 1: DOCUMENTS */}
              {activeTab === 'documents' && (
                <div className="space-y-6">
                  {/* Upload Box */}
                  <form onSubmit={handleSimulateUpload} className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
                    <div className="text-xs font-bold text-slate-900">
                      Upload & Cryptographically Seal Controlled Document
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={uploadFileName}
                        onChange={(e) => setUploadFileName(e.target.value)}
                        placeholder="Document_Title_Final.pdf"
                        className="px-3 py-1.5 text-xs rounded border border-slate-200 bg-white focus:outline-none focus:border-slate-900"
                        required
                      />
                      <select
                        value={uploadDocType}
                        onChange={(e) => setUploadDocType(e.target.value)}
                        className="px-3 py-1.5 text-xs rounded border border-slate-200 bg-white focus:outline-none focus:border-slate-900"
                      >
                        <option value="contract">Final Agreement (MSA)</option>
                        <option value="specification">Technical Architecture Spec</option>
                        <option value="internal">Agency Cost Calculation</option>
                      </select>
                      <select
                        value={uploadVisibility}
                        onChange={(e) => setUploadVisibility(e.target.value)}
                        className="px-3 py-1.5 text-xs rounded border border-slate-200 bg-white focus:outline-none focus:border-slate-900"
                      >
                        <option value="both">Visible to Both Parties</option>
                        <option value="agency_only">Agency Internal Only</option>
                      </select>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="px-3.5 py-1.5 rounded text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors flex items-center gap-1.5 shadow-xs"
                      >
                        <Upload size={13} />
                        <span>Upload & Hash Seal</span>
                      </button>
                    </div>
                  </form>

                  {/* Documents Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 font-mono uppercase text-[10px]">
                          <th className="py-2.5">File Name</th>
                          <th className="py-2.5">Type & Visibility</th>
                          <th className="py-2.5">SHA-256 Digest</th>
                          <th className="py-2.5">Uploaded By</th>
                          <th className="py-2.5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedRoom.documents?.map((doc) => {
                          const isHiddenFromClient = !isAgency && doc.visibility === 'agency_only';
                          if (isHiddenFromClient) return null;

                          return (
                            <tr key={doc.id} className="hover:bg-slate-50/70">
                              <td className="py-3 pr-3 font-semibold text-slate-900">
                                {doc.title}
                                <div className="text-[10px] text-slate-400 font-mono font-normal">{doc.size}</div>
                              </td>
                              <td className="py-3 pr-3">
                                <span className="font-mono text-[11px] text-slate-600 capitalize">
                                  {doc.type}
                                </span>
                                {doc.visibility === 'agency_only' && (
                                  <span className="block text-[10px] text-amber-700 font-semibold font-mono">
                                    [Agency Only]
                                  </span>
                                )}
                              </td>
                              <td className="py-3 pr-3 font-mono text-[10px] text-slate-400">
                                {doc.sha256Hash?.slice(0, 16)}...
                              </td>
                              <td className="py-3 pr-3 text-slate-600 text-[11px]">
                                {doc.uploadedBy}
                              </td>
                              <td className="py-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => showToast(`Downloaded "${doc.title}"`, 'info')}
                                  className="px-2 py-1 rounded border border-slate-200 text-slate-700 hover:bg-slate-100 text-[11px] font-semibold inline-flex items-center gap-1"
                                >
                                  <Download size={12} />
                                  <span>Download</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 2: THREADED COMMENTS */}
              {activeTab === 'comments' && (
                <div className="space-y-6">
                  <div className="space-y-4 max-h-[380px] overflow-y-auto pr-2">
                    {selectedRoom.comments?.map((c) => (
                      <div
                        key={c.id}
                        className={`p-4 rounded-xl border text-xs space-y-1.5 ${
                          c.role === 'Agency'
                            ? 'bg-slate-50 border-slate-200'
                            : 'bg-teal-50/40 border-teal-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">{c.author}</span>
                            <span className="font-mono text-[10px] text-slate-500 uppercase">
                              [{c.role}]
                            </span>
                          </div>
                          <span className="font-mono text-[10px] text-slate-400">
                            {new Date(c.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-slate-800 leading-relaxed font-normal">
                          {c.message}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Post Comment Input */}
                  <form onSubmit={handlePostComment} className="flex gap-2">
                    <input
                      type="text"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Type a signed message or milestone sign-off note..."
                      className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-slate-900"
                    />
                    <button
                      type="submit"
                      disabled={!newComment.trim()}
                      className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-xs"
                    >
                      <Send size={13} />
                      <span>Send</span>
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 3: TIMELINE */}
              {activeTab === 'timeline' && (
                <div className="space-y-3">
                  {selectedRoom.activityTimeline?.map((item) => (
                    <div key={item.id} className="flex items-start gap-3 text-xs p-3 rounded-lg border border-slate-100 bg-slate-50/40">
                      <div className="w-2 h-2 rounded-full bg-teal-700 mt-1.5 shrink-0" />
                      <div className="flex-1">
                        <div className="font-bold text-slate-900">{item.event}</div>
                        <div className="text-[11px] text-slate-500">Initiated by {item.user}</div>
                      </div>
                      <div className="font-mono text-[11px] text-slate-400">
                        {item.time}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-xs text-slate-400">
              Select an active Deal Room to inspect documents and activity.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

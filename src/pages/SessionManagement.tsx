import { useState, useEffect, useRef } from "react";
import { Calendar, Plus, } from "lucide-react";
import { Trash2, BookOpen, GraduationCap, Check, X } from "lucide-react";
import { useFetchSchoolById } from "../services/queries";
import type { ISchool } from "../types/TypeChecks";
import { useUpdateSchoolMutation } from "../services/mutation";


export default function SessionManagement() {



  // fetch user from local storage
  const schoolId = JSON.parse(localStorage.getItem("auth") || "{}").school._id || "";
  console.log("Fetched school ID from localStorage:", schoolId, localStorage.getItem("auth"));
  // API hooks
  const { data, isLoading } = useFetchSchoolById(schoolId);
  const { mutate: updateSchool, isPending } = useUpdateSchoolMutation(schoolId);

  const school: ISchool | undefined = data?.data?.school;

  // ── Input staging state (local only, not saved until user acts) ──
  const [sessionInput, setSessionInput] = useState("");
  const [termInput, setTermInput] = useState("");

  // ── Sessions array: optimistic local copy ──
  const [sessions, setSessions] = useState<string[]>([]);

  // ── Add session modal ──
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSession, setNewSession] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // ── One-time init from server ──
  const initialized = useRef(false);
  useEffect(() => {
    if (!isLoading && school && !initialized.current) {
      initialized.current = true;
      /* eslint-disable react-hooks/set-state-in-effect */
      setSessionInput(school.currentSession ?? "");
      setTermInput(school.currentTerm ?? "first");
      setSessions(school.sessions ?? []);
      /* eslint-enable react-hooks/set-state-in-effect */
    }
  }, [isLoading, school]);

  function handleSaveInputs() {
    updateSchool({
      currentSession: sessionInput,
      currentTerm: termInput,
    });
  }

  function handleDeleteSession(sessionToDelete: string) {
    const previous = sessions;
    const updated = sessions.filter((s) => s !== sessionToDelete);
    setSessions(updated);
    setDeleteConfirm(null);
    updateSchool(
      { sessions: updated },
      { onError: () => setSessions(previous) }
    );
  }

  function handleAddSession() {
    if (!newSession.trim()) return;
    const previous = sessions;
    const updated = [...sessions, newSession.trim()];
    setSessions(updated);
    setNewSession("");
    setShowAddModal(false);
    updateSchool(
      { sessions: updated },
      { onError: () => setSessions(previous) }
    );
  }

  const isDirty =
    sessionInput !== (school?.currentSession ?? "") ||
    termInput !== (school?.currentTerm ?? "first");


  return (
    <div className="min-h-screen bg-[#ebebee] text-white font-['Geist',_sans-serif] p-6 md:p-10">
      {/* ── Header ── */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-lg bg-amber-400/10 flex items-center justify-center">
            <GraduationCap size={16} className="text-amber-400" />
          </div>
          <p className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-medium">
            Academic Configuration
          </p>
        </div>
        <h1 className="text-3xl font-semibold text-white tracking-tight">
          Session Management
        </h1>
      </div>

      {isLoading ? (
        <LoadingSkeleton />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl">

          {/* ── Current Settings Card ── */}
          <div className="bg-[#3E3E93] border border-white/[0.06] rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2 mb-1">
              <Calendar size={15} className="text-amber-400" />
              <h2 className="text-sm font-semibold text-zinc-300 uppercase tracking-widest">
                Active Settings
              </h2>
            </div>

            {/* Session Input */}
            <div className="space-y-1.5">
              <label className="text-xs text-zinc-500 tracking-wide">
                Current Session
              </label>
              <input
                type="text"
                value={sessionInput}
                onChange={(e) => setSessionInput(e.target.value)}
                placeholder="e.g. 2024/2025"
                className="w-full bg-[#1e1e27] border border-white/[0.07] rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-amber-400/40 focus:bg-[#1e1e2f] transition-all"
              />
            </div>

            {/* Term Input */}
            <div className="space-y-1.5">
              <label className="text-xs text-zinc-500 tracking-wide">
                Current Term
              </label>
              <input
                type="text"
                value={termInput}
                onChange={(e) => setTermInput(e.target.value)}
                placeholder="e.g. First Term"
                className="w-full bg-[#1e1e27] border border-white/[0.07] rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-amber-400/40 focus:bg-[#1e1e2f] transition-all"
              />
            </div>

            {/* Save Button */}
            <button
              onClick={handleSaveInputs}
              disabled={!isDirty || isPending}
              className="w-full py-3 rounded-xl text-sm font-semibold transition-all
                bg-amber-400 text-black hover:bg-amber-300
                disabled:bg-white/5 disabled:text-zinc-600 disabled:cursor-not-allowed"
            >
              {isPending ? "Saving…" : isDirty ? "Save Changes" : "No Changes"}
            </button>
          </div>

          {/* ── Sessions List Card ── */}
          <div className="bg-[#3E3E93] border border-white/[0.06] rounded-2xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen size={15} className="text-amber-400" />
                <h2 className="text-sm font-semibold text-zinc-300 uppercase tracking-widest">
                  All Sessions
                </h2>
              </div>
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400/10 text-amber-400 text-xs font-semibold hover:bg-amber-400/20 transition-all"
              >
                <Plus size={13} />
                Add
              </button>
            </div>

            {/* List */}
            <div className="space-y-2 flex-1">
              {sessions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-zinc-600">
                  <BookOpen size={28} className="mb-2 opacity-40" />
                  <p className="text-sm">No sessions yet</p>
                </div>
              ) : (
                sessions.map((session) => (
                  <div
                    key={session}
                    className="group flex items-center justify-between px-4 py-3 bg-[#1e1e27] border border-white/[0.04] rounded-xl hover:border-white/[0.09] transition-all"
                  >
                    <span className="text-sm text-zinc-300">{session}</span>

                    {deleteConfirm === session ? (
                      // Inline confirm
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-zinc-500 mr-1">Delete?</span>
                        <button
                          onClick={() => handleDeleteSession(session)}
                          className="w-6 h-6 rounded-md bg-red-500/20 text-red-400 flex items-center justify-center hover:bg-red-500/40 transition-all"
                        >
                          <Check size={11} />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(null)}
                          className="w-6 h-6 rounded-md bg-white/5 text-zinc-400 flex items-center justify-center hover:bg-white/10 transition-all"
                        >
                          <X size={11} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirm(session)}
                        className="opacity-0 group-hover:opacity-100 w-7 h-7 rounded-lg bg-red-500/10 text-red-400 flex items-center justify-center hover:bg-red-500/25 transition-all"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>

            <p className="text-xs text-zinc-600">
              {sessions.length} session{sessions.length !== 1 ? "s" : ""} total
            </p>
          </div>
        </div>
      )}

      {/* ── Add Session Modal ── */}
      {showAddModal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="bg-[#16161d] border border-white/[0.08] rounded-2xl p-6 w-full max-w-sm shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-white mb-1">
              Add New Session
            </h3>
            <p className="text-xs text-zinc-500 mb-5">
              e.g. 2025/2026
            </p>

            <input
              type="text"
              value={newSession}
              onChange={(e) => setNewSession(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddSession()}
              placeholder="2025/2026"
              autoFocus
              className="w-full bg-[#1e1e27] border border-white/[0.07] rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-amber-400/40 transition-all mb-4"
            />

            <div className="flex gap-2">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-white/5 text-zinc-400 hover:bg-white/10 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleAddSession}
                disabled={!newSession.trim()}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-amber-400 text-black hover:bg-amber-300 disabled:bg-white/5 disabled:text-zinc-600 disabled:cursor-not-allowed transition-all"
              >
                Add Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl animate-pulse">
      {[0, 1].map((i) => (
        <div
          key={i}
          className="bg-[#16161d] border border-white/[0.06] rounded-2xl p-6 space-y-4"
        >
          <div className="h-4 w-32 bg-white/5 rounded-lg" />
          <div className="h-11 bg-white/5 rounded-xl" />
          <div className="h-11 bg-white/5 rounded-xl" />
          <div className="h-11 bg-white/5 rounded-xl" />
        </div>
      ))}
    </div>
  );
}
 

// (
//       <section className="p-4 md:p-6 h-[90vh] overflow-y-auto bg-(--bg-light)">
//         <div className="max-w-6xl mx-auto">
//           <div className="flex items-center justify-center h-64">
//             <div className="text-center">
//               <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-(--primary) mx-auto mb-4"></div>
//               <p className="text-(--text-gray)">Loading sessions...</p>
//             </div>
//           </div>
//         </div>
//       </section>
//     );
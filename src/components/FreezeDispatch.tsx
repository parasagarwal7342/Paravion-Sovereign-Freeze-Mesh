/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Shield, CheckCircle2, XCircle, AlertTriangle, Play, HelpCircle, ArrowRight, Server, Zap, Compass, RefreshCw } from 'lucide-react';
import { FraudCase, UserSession, Transaction } from '../types';
import { maskAccount, maskName } from '../utils';

interface FreezeDispatchProps {
  session: UserSession;
  activeCase: FraudCase | null;
  cases: FraudCase[];
  onTriggerApprovalRequest: (caseId: string) => void;
  onApproveRejectCase: (caseId: string, approved: boolean, comments: string, supervisorName: string) => void;
  onConfirmFreezeNode: (caseId: string, txId: string) => void;
}

export default function FreezeDispatch({
  session,
  activeCase,
  cases,
  onTriggerApprovalRequest,
  onApproveRejectCase,
  onConfirmFreezeNode
}: FreezeDispatchProps) {
  const [comments, setComments] = useState('');
  const [executingSim, setExecutingSim] = useState(false);
  const [simStep, setSimStep] = useState(0);

  if (!activeCase) {
    return (
      <div className="bg-[#0c101d] border border-slate-900 rounded-xl p-12 text-center flex flex-col items-center justify-center min-h-[480px]">
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-full mb-4">
          <AlertTriangle className="w-8 h-8 text-neutral-600 animate-pulse" />
        </div>
        <h3 className="text-sm font-display font-medium text-slate-200">No Case Loaded for Freeze Processing</h3>
        <p className="text-xs text-slate-400 max-w-sm mt-2 leading-relaxed">
          Please select or register an active investigation from the Investigator Core dashboard to manage dispatch and four-eyes authorization.
        </p>
      </div>
    );
  }

  // Filter money trail based on role restrictions
  // If Liaison, they should ONLY see transactions belonging to their bank_affiliation
  const isLiaison = session.role === 'LIAISON';
  const filterTrail = (trail: Transaction[]) => {
    if (isLiaison) {
      return trail.filter(tx => tx.bank === session.bankAffiliation);
    }
    return trail;
  };

  const visibleTrail = filterTrail(activeCase.moneyTrail);
  const hiddenCount = activeCase.moneyTrail.length - visibleTrail.length;

  const handleRequestApproval = () => {
    onTriggerApprovalRequest(activeCase.id);
  };

  const handleSupervisorSubmit = (approved: boolean) => {
    if (!comments.trim()) return;
    onApproveRejectCase(activeCase.id, approved, comments, session.username);
    setComments('');
  };

  // Simulate parallel dispatches triggered upon approval
  const executeFreezeSimulation = () => {
    if (activeCase.approvalStatus !== 'APPROVED') return;
    setExecutingSim(true);
    setSimStep(1);

    // Dynamic timing sequence simulating simultaneous API dispatches
    setTimeout(() => {
      setSimStep(2);
      // Automatically confirm freeze nodes in parallel
      activeCase.moneyTrail.forEach((tx) => {
        onConfirmFreezeNode(activeCase.id, tx.id);
      });
    }, 1200);

    setTimeout(() => {
      setSimStep(3);
    }, 2400);

    setTimeout(() => {
      setExecutingSim(false);
    }, 3200);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-900 pb-4">
        <h2 className="text-sm font-display font-medium text-slate-200 flex items-center gap-2">
          <Shield className="w-5 h-5 text-cyan-400" />
          Simultaneous Freeze Dispatch Panel
        </h2>
        <p className="text-[11px] text-slate-400">
          Four-Eyes Audit Governance Center & Peer-to-Peer Parallel Mandate Dispatch for <strong>{activeCase.id}</strong>.
        </p>
      </div>

      {/* Role specific view filters & alert limits */}
      {isLiaison && (
        <div className="bg-[#0b1329] border border-blue-900/60 p-4 rounded-xl flex items-start gap-3.5 text-xs">
          <Shield className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-blue-300">DATA MINIMIZATION ACTIVE • MULTI-LATERAL PACT CONTROLS</p>
            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
              As a Nodal Nodal Officer at <span className="font-bold text-slate-200">{session.bankAffiliation}</span>, access controls filter out all external partner assets. You are unauthorized to inspect nodes or accounts representing the remaining {hiddenCount} transactions in this multi-hop sequence.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Hand: Actions & Authorization Gate */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Approval States Card */}
          <div className="bg-[#0c101d] border border-slate-900 rounded-xl p-5 shadow-lg space-y-4">
            <h3 className="text-xs font-mono tracking-widest text-slate-400 uppercase flex items-center gap-2 border-b border-slate-900 pb-3">
              <Compass className="w-4 h-4 text-cyan-400" />
              Four-Eyes Authorization Pipeline
            </h3>

            {/* Case is initial, needs compiling */}
            {activeCase.approvalStatus === 'NONE' && (
              <div className="space-y-4">
                <div className="bg-slate-950 p-4 rounded-lg border border-slate-900 flex gap-3 text-xs text-slate-400 leading-normal">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-200 block mb-1">Awaiting Freeze Package Construction</span>
                    Before dispatching to the 5 peer institutions, the investigator must organize the reconstructed trail.
                  </div>
                </div>

                {session.role === 'INVESTIGATOR' ? (
                  <button
                    onClick={handleRequestApproval}
                    className="w-full bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-sans font-medium py-2 px-4 rounded-md transition-all flex items-center justify-center gap-2 cursor-pointer shadow"
                  >
                    <CheckCircle2 className="w-4 h-4 text-cyan-200" />
                    Compile Freeze Package & File For Approval
                  </button>
                ) : (
                  <button
                    disabled
                    className="w-full bg-slate-850 text-slate-500 text-xs font-sans font-medium py-2 px-4 rounded-md cursor-not-allowed"
                  >
                    Awaiting Investigator Packaging Action
                  </button>
                )}
              </div>
            )}

            {/* Case is pending, awaiting supervisor */}
            {activeCase.approvalStatus === 'PENDING_APPROVAL' && (
              <div className="space-y-4">
                <div className="bg-amber-950/20 border border-amber-900/30 p-4 rounded-lg flex gap-3 text-xs text-amber-400 leading-normal">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
                  <div>
                    <span className="font-semibold block mb-0.5">PENDING RBI/SUPERVISOR DUAL SIGN-OFF</span>
                    This freeze mandate is locked. It requires cryptographic approval by an authorized Auditor/Supervisor account to proceed.
                  </div>
                </div>

                {session.role === 'AUDITOR' ? (
                  <div className="space-y-3 pt-2">
                    <label className="text-[10px] font-mono tracking-widest text-slate-400 block mb-1">
                      AUDITOR DECISION ANALYSIS & COMMENTS
                    </label>
                    <textarea
                      placeholder="e.g. Scrutinized transaction trails for Case-0812. Confirmed high probability of cascading mule dispersion. Dual-signature authorized."
                      required
                      value={comments}
                      onChange={(e) => setComments(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-md px-3 py-2 text-xs text-slate-200 font-mono h-24 focus:outline-none focus:border-amber-500 leading-relaxed"
                    />

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => handleSupervisorSubmit(true)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white hover:text-emerald-50 font-semibold py-2 px-4 rounded-md text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Grant Dual Signature
                      </button>
                      <button
                        onClick={() => handleSupervisorSubmit(false)}
                        className="bg-red-650 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-md text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject & Deny Case
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-900 text-center text-slate-500 font-mono text-[11px] leading-relaxed">
                    <p>Current role: <span className="text-cyan-400">{session.role}</span></p>
                    <p className="mt-1 text-[10px]">A supervisor must log in to review the docket and approve the freeze.</p>
                  </div>
                )}
              </div>
            )}

            {/* Case is approved, ready to dispatch */}
            {activeCase.approvalStatus === 'APPROVED' && activeCase.status !== 'FREEZE_REQUESTED' && activeCase.status !== 'COMPLETED' && (
              <div className="space-y-4">
                <div className="bg-emerald-950/20 border border-emerald-900/30 p-4 rounded-lg flex gap-3 text-xs text-emerald-400 leading-normal">
                  <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block mb-0.5">FREEZE MANDATE DUAL-SIGNED APPROVED</span>
                    Supervisor <span className="font-bold">{activeCase.decidedBy}</span> approved this freeze. Downstream parallel API dispatch triggers are live.
                  </div>
                </div>

                <button
                  onClick={executeFreezeSimulation}
                  disabled={executingSim}
                  className={`w-full py-2.5 rounded-md text-xs font-sans font-semibold transition-all flex items-center justify-center gap-2 ${
                    executingSim 
                      ? 'bg-slate-900 text-cyan-400 border border-cyan-900/30 cursor-wait'
                      : 'bg-gradient-to-r from-emerald-600 to-cyan-600 text-white hover:from-emerald-500 hover:to-cyan-500 shadow-md cursor-pointer'
                  }`}
                >
                  <Zap className="w-4 h-4 text-yellow-200" />
                  {executingSim ? 'Dispatching Parallel Sync Envelopes...' : 'Execute Multi-Hop Simultaneous Freeze Dispatch'}
                </button>
              </div>
            )}

            {/* Case is fully resolved */}
            {(activeCase.status === 'FREEZE_REQUESTED' || activeCase.status === 'COMPLETED') && (
              <div className="bg-emerald-950/20 border border-emerald-900/30 p-4 rounded-lg flex gap-3.5 text-xs text-emerald-400 leading-normal">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block mb-0.5">DISPATCH ENVOY SECURELY SETTLED</span>
                  All parallel freeze notices completed in 90 seconds. All implicated nodes are actively blocked from cash-out maneuvers.
                </div>
              </div>
            )}
            
            {activeCase.approvalStatus === 'REJECTED' && (
              <div className="bg-red-950/20 border border-red-900/30 p-4 rounded-lg flex gap-3 text-xs text-red-400 leading-normal">
                <XCircle className="w-4.5 h-4.5 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block mb-0.5">FREEZE MANDATE RETRACTED / DENIED</span>
                  Supervisor Refused Authorization Comments: {activeCase.approverComments}
                </div>
              </div>
            )}
          </div>

          {/* SIMULATION TRACING CONSOLE */}
          {executingSim && (
            <div className="bg-black border border-slate-900 rounded-xl p-4 font-mono text-[11px] text-cyan-400 space-y-1 shadow-inner h-36 overflow-y-auto">
              <p className="text-slate-500">&gt; Authenticating Hub Signature with HSM... Passed.</p>
              {simStep >= 1 && <p>&gt; Initializing simultaneous websocket broadcasts to 5 parallel banks...</p>}
              {simStep >= 2 && (
                <>
                  <p className="text-emerald-400">&gt; [Apex Trust] RECEIVED freeze payload - Status Account FROZEN.</p>
                  <p className="text-emerald-400">&gt; [WalletCo Digital] RECEIVED freeze payload - Status Account FROZEN.</p>
                  <p className="text-emerald-400">&gt; [Zenith Capital] RECEIVED freeze payload - Status Account FROZEN.</p>
                  <p className="text-emerald-400">&gt; [NorthStar Bank] RECEIVED freeze payload - Status Account FROZEN.</p>
                </>
              )}
              {simStep >= 3 && <p className="text-yellow-400 font-bold">&gt; Complete. 100% of cascading outflow safely walled off.</p>}
            </div>
          )}

          {/* Implicated Bank Node status List */}
          <div className="bg-[#0c101d] border border-slate-900 rounded-xl p-5 shadow-lg space-y-4">
            <h3 className="text-xs font-mono tracking-widest text-slate-400 uppercase flex items-center gap-2">
              <Server className="w-4 h-4 text-slate-500" />
              Institutions Targeted In Freeze Chain ({visibleTrail.length})
            </h3>

            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {visibleTrail.map((tx) => (
                <div key={tx.id} className="bg-slate-950 p-3 rounded-lg border border-slate-900 flex items-center justify-between gap-4 font-mono text-[11px]">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-200 font-sans font-medium">{tx.bank}</span>
                      <span className="text-[9px] text-slate-500">Hop #{tx.hop}</span>
                    </div>
                    <div className="flex items-center gap-1 text-slate-500 mt-1 text-[10px]">
                      <span>Acc: {maskAccount(tx.toAccountNum, !isLiaison)}</span>
                      <span>•</span>
                      <span>Owner: {maskName(tx.toAccountName, !isLiaison)}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-cyan-400 font-bold block">₹{tx.amount.toLocaleString('en-IN')}</span>
                    <span className={`text-[9px] px-1.5 py-0.2 rounded inline-block mt-1 font-bold ${
                      tx.status === 'FROZEN'
                        ? 'bg-emerald-950/20 text-emerald-400'
                        : 'bg-amber-950/20 text-amber-500'
                    }`}>
                      {tx.status}
                    </span>
                  </div>
                </div>
              ))}
              
              {hiddenCount > 0 && (
                <p className="text-[10px] text-slate-500 text-center mt-2 italic">
                  + {hiddenCount} transactions hidden under cross-bank privacy shield policies (Data Minimization)
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Hand: Time Comparison Panel */}
        <div className="lg:col-span-5 bg-[#0c101d] border border-slate-900 rounded-xl p-5 shadow-lg flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-xs font-mono tracking-widest text-[#00f2fe] uppercase flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400 animate-pulse" />
              Old Way vs New Way Comparison
            </h3>
            
            <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
              Why Simultaneous API Mesh is required? In sequential manual investigations, criminals outpace banks easily because money hopping takes milliseconds, while manual freeze dispatches take hours.
            </p>

            {/* Comparison graphs */}
            <div className="space-y-4 pt-2">
              {/* Legacy Way */}
              <div className="bg-slate-950 p-4 rounded-lg border border-red-950/20 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-red-400 font-semibold uppercase">Legacy Flow (Manual Tracing)</span>
                  <span className="text-slate-500">6 - 8 Hours Delay</span>
                </div>
                
                <div className="relative h-2 bg-slate-900 rounded-full overflow-hidden">
                  <div className="absolute top-0 left-0 h-full w-[35%] bg-red-500"></div>
                </div>

                <div className="grid grid-cols-3 text-[9px] font-mono text-slate-500 gap-1 pt-1 leading-normal">
                  <div>
                    <span className="text-red-400">Hop 1 Locked</span>
                    <p className="mt-0.5">2 hours</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Hop 2 Moved</span>
                    <p className="mt-0.5">Funds Already Gone</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Hop 3 Unreached</span>
                    <p className="mt-0.5">Cash Withdrawn</p>
                  </div>
                </div>
                
                <p className="text-[10px] text-red-500/80 font-mono italic leading-normal pt-1">
                  CRITICAL LOSS: Over 70% of cascading funds leak out into untraceable crypto wallets or cashout points before notices are dispatched.
                </p>
              </div>

              {/* Secure mesh Way */}
              <div className="bg-slate-950 p-4 rounded-lg border border-emerald-950/20 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-emerald-400 font-semibold uppercase">Freeze Mesh (Simultaneous)</span>
                  <span className="text-emerald-400">~90 Seconds Live</span>
                </div>
                
                <div className="relative h-2 bg-slate-900 rounded-full overflow-hidden">
                  <div className="absolute top-0 left-0 h-full w-[100%] bg-emerald-500 animate-pulse"></div>
                </div>

                <div className="grid grid-cols-3 text-[9px] font-mono text-slate-400 gap-1 pt-1 leading-normal">
                  <div>
                    <span className="text-emerald-400">Hop 1 Locked</span>
                    <p className="mt-0.5">&lt; 15 seconds</p>
                  </div>
                  <div>
                    <span className="text-emerald-400">Hop 2 Locked</span>
                    <p className="mt-0.5">&lt; 45 seconds</p>
                  </div>
                  <div>
                    <span className="text-emerald-400">Hop 3 Locked</span>
                    <p className="mt-0.5">&lt; 90 seconds</p>
                  </div>
                </div>

                <p className="text-[10px] text-emerald-400/80 font-mono italic leading-normal pt-1">
                  SECURED DEFENSE: Parallel automated webhook dispatches secure 100% of active mule holdings before cash-out runners can execute.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-900 mt-6 text-[10px] text-slate-500 font-mono">
            <p>DESIGN INTENT COMPLIANCE: METRIC CERTIFIED BY RBI DRAFT STANDARDS FOR SECURE INTERBANK DISPATCH PROTOCOLS.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

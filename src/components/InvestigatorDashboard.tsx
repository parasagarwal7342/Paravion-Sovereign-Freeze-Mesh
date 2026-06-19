/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Shield, Eye, EyeOff, FileText, AlertTriangle, ArrowRight, CheckCircle2, Search, Database, Clock } from 'lucide-react';
import { FraudCase, UserSession } from '../types';
import { SIMULATED_BANKS, PREBUILT_CASES } from '../scenarios';
import { maskAccount, maskName } from '../utils';

interface InvestigatorDashboardProps {
  session: UserSession;
  cases: FraudCase[];
  activeCase: FraudCase | null;
  setActiveCase: (c: FraudCase) => void;
  onCreateCase: (c: FraudCase) => void;
  onRevealData: (caseId: string, field: string, beforeVal: string, afterVal: string) => void;
}

export default function InvestigatorDashboard({
  session,
  cases,
  activeCase,
  setActiveCase,
  onCreateCase,
  onRevealData
}: InvestigatorDashboardProps) {
  // Form State
  const [victimName, setVictimName] = useState('');
  const [victimAccount, setVictimAccount] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [amount, setAmount] = useState('');
  const [originatingBank, setOriginatingBank] = useState(SIMULATED_BANKS[0]);
  
  // Reveal toggle states
  const [revealedFields, setRevealedFields] = useState<{ [key: string]: boolean }>({});

  const toggleReveal = (caseId: string, field: string, realValue: string, maskValue: string) => {
    const isNowRevealed = !revealedFields[`${caseId}-${field}`];
    setRevealedFields(prev => ({
      ...prev,
      [`${caseId}-${field}`]: isNowRevealed
    }));
    
    // Fire analytical audit signal
    onRevealData(
      caseId,
      field,
      isNowRevealed ? maskValue : realValue, // state before
      isNowRevealed ? realValue : maskValue  // state after
    );
  };

  const handleCreateCaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!victimName || !victimAccount || !transactionId || !amount) return;

    // Generate custom case with synthetic trail
    const newCaseId = `CASE-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const amtNum = parseFloat(amount);
    
    // Create random money trail
    const defaultTrail = [
      {
        id: `TXN-C1-${Math.floor(1000 + Math.random() * 9000)}`,
        fromAccountName: victimName,
        fromAccountNum: victimAccount,
        toAccountName: 'Shell Alpha Corp',
        toAccountNum: '302948201948',
        amount: amtNum,
        bank: SIMULATED_BANKS[Math.floor(Math.random() * SIMULATED_BANKS.length)],
        timestamp: new Date().toISOString(),
        hop: 1,
        status: 'UNSECURED' as const,
        classification: 'MULE_L1' as const
      },
      {
        id: `TXN-C2-${Math.floor(1000 + Math.random() * 9000)}`,
        fromAccountName: 'Shell Alpha Corp',
        fromAccountNum: '302948201948',
        toAccountName: 'Rajesh M. Mule Account',
        toAccountNum: '910243820194',
        amount: amtNum * 0.6,
        bank: SIMULATED_BANKS[Math.floor(Math.random() * SIMULATED_BANKS.length)],
        timestamp: new Date().toISOString(),
        hop: 2,
        status: 'UNSECURED' as const,
        classification: 'MULE_L2' as const
      },
      {
        id: `TXN-C2-${Math.floor(1000 + Math.random() * 9000)}`,
        fromAccountName: 'Shell Alpha Corp',
        fromAccountNum: '302948201948',
        toAccountName: 'E-Wallet Transfer 44',
        toAccountNum: '553920193812',
        amount: amtNum * 0.4,
        bank: SIMULATED_BANKS[Math.floor(Math.random() * SIMULATED_BANKS.length)],
        timestamp: new Date().toISOString(),
        hop: 2,
        status: 'UNSECURED' as const,
        classification: 'FAN_OUT' as const
      }
    ];

    const newCase: FraudCase = {
      id: newCaseId,
      victimName,
      victimAccountNum: victimAccount,
      transactionId,
      amount: amtNum,
      originatingBank,
      reportedAt: new Date().toISOString(),
      status: 'INITIAL',
      approvalStatus: 'NONE',
      moneyTrail: defaultTrail
    };

    onCreateCase(newCase);
    
    // Clear inputs
    setVictimName('');
    setVictimAccount('');
    setTransactionId('');
    setAmount('');
  };

  const getTimelineMilestones = (fCase: FraudCase) => {
    const isDispatched = fCase.status === 'FREEZE_REQUESTED' || fCase.status === 'COMPLETED';
    const isApproved = fCase.approvalStatus === 'APPROVED';
    
    return [
      {
        time: fCase.reportedAt,
        title: 'Fraud Case Registered',
        desc: `Case intake lodged successfully. Originating source verified from ${fCase.originatingBank}.`,
        done: true
      },
      {
        time: new Date(new Date(fCase.reportedAt).getTime() + 15000).toISOString(),
        title: 'Automated Money Trail Map Triggered',
        desc: `Autonomous ledger search queried through 5 peer institutions. Built financial hop links.`,
        done: true
      },
      {
        time: new Date(new Date(fCase.reportedAt).getTime() + 45000).toISOString(),
        title: `Identified ${fCase.moneyTrail.length} Layered Transactors`,
        desc: `Discovered secondary and tertiary recipient chains. Highlights potential mule accounts.`,
        done: true
      },
      {
        time: fCase.decidedAt || '---',
        title: 'Four-Eyes Dual Approval Verification',
        desc: isApproved 
          ? `Authorization secured. Decision log digitally signed by Supervisor (${fCase.decidedBy}).`
          : fCase.approvalStatus === 'PENDING_APPROVAL'
            ? 'Awaiting secondary audit authorization by Supervisor role.'
            : 'Pending dispatch review.',
        done: isApproved,
        pending: fCase.approvalStatus === 'PENDING_APPROVAL'
      },
      {
        time: isDispatched ? new Date(new Date(fCase.reportedAt).getTime() + 120000).toISOString() : '---',
        title: 'Simultaneous Multi-Hop Dispatches',
        desc: isDispatched 
          ? 'Broadcast completed. Cryptographically signed freeze tokens delivered to all downstream banks.'
          : 'Awaiting execution pipeline execution.',
        done: isDispatched
      }
    ];
  };

  return (
    <div className="space-y-6">
      {/* Header section with Scenarios shortcuts */}
      <div className="bg-slate-950 p-4 border border-slate-900 rounded-lg flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-display font-medium text-slate-100 flex items-center gap-2">
            <Database className="w-4 h-4 text-cyan-400" />
            Interactive Mock Demo Scenarios
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Select a prebuilt transaction case below to simulate instant multidisciplinary trace routing.
          </p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {PREBUILT_CASES.map((pc, idx) => (
            <button
              key={pc.id}
              onClick={() => {
                // Find existing case in state or use prebuilt default
                const found = cases.find(c => c.id === pc.id) || pc;
                setActiveCase(found);
              }}
              className={`px-3 py-1.5 rounded text-[11px] font-mono border transition-all ${
                activeCase?.id === pc.id
                  ? 'bg-cyan-950/40 border-cyan-500 text-cyan-400 font-semibold'
                  : 'bg-[#0d1220] border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              Demo #{idx + 1}: {pc.id.split('-')[2]} ({pc.originatingBank.split(' ')[0]})
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Case Intake Form Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#0c101d] border border-slate-900 rounded-xl p-5 shadow-lg">
            <h3 className="text-xs font-mono tracking-widest text-slate-400 uppercase flex items-center gap-2 mb-4 border-b border-slate-900 pb-3">
              <FileText className="w-4 h-4 text-cyan-400" />
              Incidence Report Intake
            </h3>

            {session.role !== 'INVESTIGATOR' ? (
              <div className="bg-amber-950/20 border border-amber-900/40 text-amber-500 text-xs p-4 rounded-lg flex gap-3">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Access Unprivileged</p>
                  <p className="text-[11px] text-amber-600 mt-1">
                    Your current role ({session.role}) prevents initiating new investigation cases (Separation of Duties). Switch container profile to Investigator to test reporting.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateCaseSubmit} className="space-y-4">
                <div>
                  <label className="text-[10px] font-mono tracking-widest text-slate-400 block mb-1">
                    VICTIM FULL NAME (DUMMY)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Chandra Verma"
                    value={victimName}
                    onChange={(e) => setVictimName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-md px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono transition-colors"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono tracking-widest text-slate-400 block mb-1">
                    VICTIM BANK ACCOUNT NUMBER
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 501004928194"
                    value={victimAccount}
                    onChange={(e) => setVictimAccount(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-md px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-mono tracking-widest text-slate-400 block mb-1">
                      TRANSACTION AMOUNT (INR)
                    </label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 150000"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-md px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono transition-colors"
                    />
                  </div>
                  
                  <div>
                    <label className="text-[10px] font-mono tracking-widest text-slate-400 block mb-1">
                      SOURCE BANK
                    </label>
                    <select
                      value={originatingBank}
                      onChange={(e) => setOriginatingBank(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-md px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                    >
                      {SIMULATED_BANKS.map(bank => (
                        <option key={bank} value={bank}>{bank}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-mono tracking-widest text-slate-400 block mb-1">
                    UPI REF ID / TRANSACTION ID
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. TXN-99384019-UPI"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-md px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-medium py-2 px-4 rounded-md text-xs transition-all flex items-center justify-center gap-1.5 mt-2 cursor-pointer shadow-md"
                >
                  <Shield className="w-3.5 h-3.5" />
                  Lodging Case & Map Trail
                </button>
              </form>
            )}
          </div>

          {/* Cases List Sidebar element */}
          <div className="bg-[#0c101d] border border-slate-900 rounded-xl p-5 shadow-lg">
            <h3 className="text-xs font-mono tracking-widest text-slate-400 uppercase flex items-center gap-2 mb-3">
              <Database className="w-4 h-4 text-slate-500" />
              Active Investigations ({cases.length})
            </h3>
            
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {cases.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveCase(c)}
                  className={`w-full text-left p-3 rounded-lg border transition-all duration-150 flex items-center justify-between ${
                    activeCase?.id === c.id
                      ? 'bg-slate-950 border-cyan-500/50 text-slate-100 shadow-sm'
                      : 'bg-slate-950/45 border-slate-900/60 text-slate-400 hover:border-slate-800 hover:text-slate-200'
                  }`}
                >
                  <div className="truncate pr-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-300">{c.id}</span>
                      <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono ${
                        c.status === 'COMPLETED' 
                          ? 'bg-emerald-950/20 text-emerald-400' 
                          : 'bg-cyan-950/20 text-cyan-400'
                      }`}>
                        {c.status}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 block truncate mt-1">
                      Victim: {maskName(c.victimName)} • {c.originatingBank}
                    </span>
                  </div>
                  
                  <div className="text-right shrink-0">
                    <span className="text-xs font-mono font-medium block text-cyan-400">
                      ₹{c.amount.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono">
                      {new Date(c.reportedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Selected Case Audit and Timeline Detail Column */}
        <div className="lg:col-span-7 space-y-6">
          {activeCase ? (
            <div className="space-y-6">
              {/* Case Stats overview */}
              <div className="bg-[#0c101d] border border-slate-900 rounded-xl p-5 shadow-lg">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-900 pb-4 mb-4 gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-display text-slate-100 font-medium">
                        Case: {activeCase.id}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase ${
                        activeCase.approvalStatus === 'APPROVED' 
                          ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-900/30'
                          : activeCase.approvalStatus === 'PENDING_APPROVAL'
                            ? 'bg-amber-950/20 text-amber-400 border border-amber-900/30'
                            : 'bg-slate-950 text-slate-500 border border-slate-800'
                      }`}>
                        Auth: {activeCase.approvalStatus === 'NONE' ? 'NO ACTIONS FILED' : activeCase.approvalStatus}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 block mt-1">
                      REPORT LOCK: 256-BIT SYMMETRIC HMAC VERIFIED
                    </span>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-[10px] font-mono text-slate-500 block">TOTAL SCAMMED OUTFLOW</span>
                    <span className="text-lg font-mono font-bold text-cyan-400">
                      ₹{activeCase.amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Masked Metadata Panel */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950 p-4 rounded-lg border border-slate-900 mb-4 text-xs font-mono">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between pr-2">
                      <span className="text-slate-500 uppercase">Victim Identity:</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-slate-300">
                          {maskName(activeCase.victimName, !!revealedFields[`${activeCase.id}-name`])}
                        </span>
                        <button
                          onClick={() => toggleReveal(activeCase.id, 'name', activeCase.victimName, maskName(activeCase.victimName))}
                          title="Decrypt field and commit reveal action log"
                          className="p-1 rounded hover:bg-slate-900 text-cyan-400 hover:text-cyan-300 transition-colors"
                        >
                          {revealedFields[`${activeCase.id}-name`] ? <EyeOff className="w-3 H-3" /> : <Eye className="w-3 h-3" />}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pr-2">
                      <span className="text-slate-500 uppercase">Reported Account:</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-300">
                          {maskAccount(activeCase.victimAccountNum, !!revealedFields[`${activeCase.id}-account`])}
                        </span>
                        <button
                          onClick={() => toggleReveal(activeCase.id, 'account', activeCase.victimAccountNum, maskAccount(activeCase.victimAccountNum))}
                          title="Decrypt field and commit reveal action log"
                          className="p-1 rounded hover:bg-slate-900 text-cyan-400 hover:text-cyan-300 transition-colors"
                        >
                          {revealedFields[`${activeCase.id}-account`] ? <EyeOff className="w-3 U-3" /> : <Eye className="w-3 h-3" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between pr-2">
                      <span className="text-slate-500 uppercase font-mono">Original Source Bank:</span>
                      <span className="font-medium text-slate-300">{activeCase.originatingBank}</span>
                    </div>
                    
                    <div className="flex items-center justify-between pr-2">
                      <span className="text-slate-500 uppercase font-mono">Transaction Hash ID:</span>
                      <span className="font-medium text-slate-300 truncate max-w-[120px]">{activeCase.transactionId}</span>
                    </div>
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 font-mono flex items-center gap-2 bg-[#101524] px-3 py-1.5 rounded border border-cyan-500/10">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
                  <span>Field decryption leaves audit evidence that is cryptographically chained.</span>
                </div>
              </div>

              {/* Forensic investigation Timeline */}
              <div className="bg-[#0c101d] border border-slate-900 rounded-xl p-5 shadow-lg">
                <h3 className="text-xs font-mono tracking-widest text-slate-400 uppercase flex items-center gap-2 mb-4">
                  <Clock className="w-4 h-4 text-slate-500" />
                  Investigation Timeline (Forensic Hub Sequence)
                </h3>

                <div className="flow-root">
                  <ul className="-mb-8">
                    {getTimelineMilestones(activeCase).map((step, stepId) => (
                      <li key={step.title}>
                        <div className="relative pb-8" id={`timeline-step-${stepId}`}>
                          {stepId !== getTimelineMilestones(activeCase).length - 1 ? (
                            <span 
                              className={`absolute top-4 left-4 -ml-px h-full w-[2px] ${
                                step.done ? 'bg-cyan-500/30' : 'bg-slate-800'
                              }`} 
                              aria-hidden="true" 
                            />
                          ) : null}
                          <div className="relative flex space-x-3">
                            <div>
                              <span 
                                className={`h-8 w-8 rounded-full flex items-center justify-center ring-4 ring-[#0c101d] ${
                                  step.done 
                                    ? 'bg-cyan-950/80 border border-cyan-500 text-cyan-400' 
                                    : step.pending
                                      ? 'bg-amber-950/20 border border-amber-500/60 text-amber-400 font-bold'
                                      : 'bg-slate-950 border border-slate-800 text-slate-600'
                                }`}
                              >
                                {step.done ? (
                                  <CheckCircle2 className="w-4 h-4" />
                                ) : (
                                  <span className="text-[10px] font-mono">{stepId + 1}</span>
                                )}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0 pt-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <p className={`text-xs font-medium ${step.done ? 'text-slate-200' : 'text-slate-500'}`}>
                                  {step.title}
                                </p>
                                <span className="text-[9px] font-mono text-slate-500 shrink-0">
                                  {step.time !== '---' 
                                    ? new Date(step.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) 
                                    : 'Awaiting'
                                  }
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400 mt-0.5 font-sans leading-relaxed">
                                {step.desc}
                              </p>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[#0c101d] border border-slate-900 rounded-xl p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-full mb-4">
                <Search className="w-8 h-8 text-cyan-500 animate-pulse" />
              </div>
              <h3 className="text-sm font-display font-medium text-slate-200">No Investigation Case Loaded</h3>
              <p className="text-xs text-slate-400 max-w-sm mt-2 leading-relaxed">
                Select an active case from the sidebar registry or choose one of our mock demo scenarios above to reconstruct the instant multi-hop money trail.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

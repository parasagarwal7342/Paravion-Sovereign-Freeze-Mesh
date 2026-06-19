/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { UserSession, FraudCase, AuditLogEntry, Transaction } from './types';
import { PREBUILT_CASES, SIMULATED_BANKS } from './scenarios';
import { createAuditLog } from './utils';

// Import our modular components
import RoleLogin from './components/RoleLogin';
import Header from './components/Header';
import InvestigatorDashboard from './components/InvestigatorDashboard';
import NetworkGraph from './components/NetworkGraph';
import FreezeDispatch from './components/FreezeDispatch';
import AuditLog from './components/AuditLog';

export default function App() {
  const [session, setSession] = useState<UserSession | null>(null);
  const [cases, setCases] = useState<FraudCase[]>([]);
  const [activeCase, setActiveCase] = useState<FraudCase | null>(null);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [activeTab, setActiveTab] = useState<string>('investigate');

  // Initialize System and load default cases/logs
  useEffect(() => {
    setCases(PREBUILT_CASES);
    setActiveCase(PREBUILT_CASES[0]);

    // Create initial boot logs representing system hardening
    const log1 = createAuditLog(
      'SYSTEM_KERNEL',
      'AUDITOR',
      'KERNEL_BOOT',
      'Booting Paravion Sovereign Security Core Engine v4.2.14-stable',
      'OFFLINE',
      'ONLINE_ENCLAVE',
      null
    );

    const log2 = createAuditLog(
      'SYSTEM_KMS',
      'AUDITOR',
      'HSM_ATTESTATION',
      'Hardware Security Module (HSM-v4) connected & attested via 256-bit ECDSA token',
      'UNATTESTED',
      'ATTESTED_ACTIVE',
      log1
    );

    const log3 = createAuditLog(
      'GATEWAY_CONTROLLER',
      'AUDITOR',
      'MTLS_ESTABLISHMENT',
      'Established isolated Mutual TLS 1.3 tunnels to 5 peer banking enclaves with hardware verification',
      '0_TUNNELS_CONNECTED',
      '5_TUNNELS_CONNECTED',
      log2
    );

    const log4 = createAuditLog(
      'LEDGER_MANAGER',
      'AUDITOR',
      'MOCK_DATABASE_MOUNT',
      'Pre-loaded 3 synthetic fraud investigation trail scenarios from encrypted static cache',
      'NULL_CASES',
      '3_CASES_READY',
      log3
    );

    setLogs([log4, log3, log2, log1]); // Stack in reverse timeline (newest first)
  }, []);

  // Helper code to inject new logs on the stack
  const appendLog = (
    actor: string,
    role: 'INVESTIGATOR' | 'LIAISON' | 'AUDITOR',
    action: string,
    details: string,
    beforeState: string,
    afterState: string,
    targetId?: string
  ) => {
    setLogs((prevLogs) => {
      const topLog = prevLogs[0] || null;
      const nextLog = createAuditLog(
        actor,
        role,
        action,
        details,
        beforeState,
        afterState,
        topLog,
        targetId
      );
      return [nextLog, ...prevLogs];
    });
  };

  // Auth Callout Action Handlers
  const handleLogin = (newSession: UserSession) => {
    setSession(newSession);
    
    // Log auth connection
    const details = `User session established dynamically. Bound actor to role: ${newSession.role}${
      newSession.bankAffiliation ? ` [Nodal Institution: ${newSession.bankAffiliation}]` : ''
    }`;
    appendLog(
      newSession.username,
      newSession.role,
      'AUTHENTICATE_SESSION',
      details,
      'ANONYMOUS_GATE',
      'SECURE_JWT_CONNECTED'
    );

    // If Bank Liaison, set their active case to the first case that has transaction belonging to their bank 
    // to keep user experience extremely streamlined
    if (newSession.role === 'LIAISON') {
      const parentCase = cases.find(c => 
        c.moneyTrail.some(tx => tx.bank === newSession.bankAffiliation)
      );
      if (parentCase) {
        setActiveCase(parentCase);
      }
      setActiveTab('dispatch'); // Directly show filtered Dispatch panels
    } else {
      setActiveTab('investigate');
    }
  };

  const handleLogout = () => {
    if (!session) return;
    
    appendLog(
      session.username,
      session.role,
      'DESTROY_SESSION',
      'Surgically cleared session credentials keys and credentials from memory buffers',
      'SECURE_JWT_CONNECTED',
      'ANONYMOUS_GATE'
    );
    setSession(null);
  };

  // Case reporting callback
  const handleCreateCase = (newCase: FraudCase) => {
    setCases((prev) => [newCase, ...prev]);
    setActiveCase(newCase);
    
    appendLog(
      session?.username || 'ANONYMOUS',
      session?.role || 'INVESTIGATOR',
      'CASE_REGISTRATION',
      `Registered transaction incident Case Ref: ${newCase.id} | Amount: ₹${newCase.amount.toLocaleString('en-IN')} | Source: ${newCase.originatingBank}`,
      'NO_CASE_RECORD',
      `CASE_INITIALISED`,
      newCase.id
    );

    // Switch view automatically to Money Trail
    setActiveTab('trail');
  };

  // Log reveal actions of sensitive information
  const handleRevealData = (caseId: string, field: string, beforeVal: string, afterVal: string) => {
    if (!session) return;
    appendLog(
      session.username,
      session.role,
      'FIELD_DECRYPTION_REVEAL',
      `Authorized decrypted query showing restricted customer profile details: '${field}' on ${caseId}`,
      beforeVal,
      afterVal,
      caseId
    );
  };

  // Initiate Supervisor authorization approval step
  const handleTriggerApprovalRequest = (caseId: string) => {
    if (!session) return;
    
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId ? { ...c, approvalStatus: 'PENDING_APPROVAL' as const } : c
      )
    );
    
    setCases((prev) => {
      const updated = prev.find((c) => c.id === caseId);
      if (updated) {
        setActiveCase(updated);
      }
      return prev;
    });

    appendLog(
      session.username,
      session.role,
      'COMPILE_FREEZE_PACKAGE',
      `Compiled interbank multi-hop freeze warrant package for warrant authorization.`,
      'status: DRAFT',
      'status: PENDING_SUPERVISOR_SIGN_OFF',
      caseId
    );
  };

  // Supervisor approved or rejected candidate docket
  const handleApproveRejectCase = (
    caseId: string,
    approved: boolean,
    comments: string,
    supervisorName: string
  ) => {
    if (!session) return;

    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              approvalStatus: (approved ? 'APPROVED' : 'REJECTED') as any,
              approverComments: comments,
              decidedBy: supervisorName,
              decidedAt: new Date().toISOString()
            }
          : c
      )
    );

    setCases((prev) => {
      const updated = prev.find((c) => c.id === caseId);
      if (updated) {
        setActiveCase(updated);
      }
      return prev;
    });

    appendLog(
      supervisorName,
      'AUDITOR',
      approved ? 'MANDATE_DUAL_SIGNATURE_GRANT' : 'MANDATE_AUTHORIZE_REJECTED',
      `Audit verdict: ${approved ? 'GRANTED' : 'DENIED'} for freeze dispatch. Comments: ${comments}`,
      'status: PENDING_SUPERVISOR_SIGN_OFF',
      approved ? 'status: AUTHORIZED_BY_SUPERVISOR' : 'status: RETRACTED_BY_SUPERVISOR',
      caseId
    );
  };

  // Simulate complete/acknowledge node freeze received
  const handleConfirmFreezeNode = (caseId: string, txId: string) => {
    setCases((prev) => {
      const updatedCases = prev.map((c) => {
        if (c.id !== caseId) return c;
        
        const updatedTrail = c.moneyTrail.map((tx) =>
          tx.id === txId ? { ...tx, status: 'FROZEN' as const } : tx
        );

        // Check if all nodes are now successfully frozen
        const allFrozen = updatedTrail.every((tx) => tx.status === 'FROZEN');
        const nextStatus = allFrozen ? ('COMPLETED' as const) : ('FREEZE_REQUESTED' as const);

        return {
          ...c,
          status: nextStatus,
          moneyTrail: updatedTrail
        };
      });

      const activeMatch = updatedCases.find((c) => c.id === caseId);
      if (activeMatch) {
        setActiveCase(activeMatch);
      }

      return updatedCases;
    });

    // Extract transaction detail for log
    const matchCase = cases.find((c) => c.id === caseId);
    const targetTx = matchCase?.moneyTrail.find((tx) => tx.id === txId);
    
    if (targetTx) {
      appendLog(
        session?.username || 'SYSTEM_DAEMON',
        session?.role || 'LIAISON',
        'NODE_FREEZE_DISPATCH_SUCCESS',
        `Dispatched secure parallel API mandate to ${targetTx.bank}. Hold tokens verified. Account successfully FROZEN.`,
        'status: UNSECURED',
        'status: FROZEN_SECURED',
        caseId
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#03060e] text-slate-100 font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      
      {/* Dynamic Authentication gate selection */}
      {!session ? (
        <RoleLogin onLogin={handleLogin} />
      ) : (
        <div className="flex flex-col min-h-screen">
          {/* Main header HUD */}
          <Header
            session={session}
            onLogout={handleLogout}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />

          {/* Dynamic dashboard space */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
              >
                {activeTab === 'investigate' && (
                  <InvestigatorDashboard
                    session={session}
                    cases={cases}
                    activeCase={activeCase}
                    setActiveCase={setActiveCase}
                    onCreateCase={handleCreateCase}
                    onRevealData={handleRevealData}
                  />
                )}

                {activeTab === 'trail' && (
                  <NetworkGraph activeCase={activeCase} />
                )}

                {activeTab === 'dispatch' && (
                  <FreezeDispatch
                    session={session}
                    activeCase={activeCase}
                    cases={cases}
                    onTriggerApprovalRequest={handleTriggerApprovalRequest}
                    onApproveRejectCase={handleApproveRejectCase}
                    onConfirmFreezeNode={handleConfirmFreezeNode}
                  />
                )}

                {activeTab === 'audit' && (
                  <AuditLog logs={logs} />
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          {/* Clean Command Desk Footer */}
          <footer className="border-t border-slate-900 bg-[#070b13] py-4 text-center mt-auto font-mono text-[10px] text-slate-600">
            <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
              <p>© 2026 PARAVION TECHNOLOGIES. ALL RIGHTS RESERVED.</p>
              <div className="flex items-center gap-3">
                <span>SECURED BY PARAVION CRYPTO SHIELD v4</span>
                <span>•</span>
                <a>RBI G.S.R. 754 ATTRIBUTED</a>
              </div>
            </div>
          </footer>
        </div>
      )}
    </div>
  );
}

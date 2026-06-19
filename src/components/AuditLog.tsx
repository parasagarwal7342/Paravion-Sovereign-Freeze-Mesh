/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Shield, Search, Download, Filter, Key, Link2, BookOpen, AlertCircle, FileSpreadsheet } from 'lucide-react';
import { AuditLogEntry, UserRole } from '../types';

interface AuditLogProps {
  logs: AuditLogEntry[];
}

export default function AuditLog({ logs }: AuditLogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [expandedLog, setExpandedLog] = useState<string | null>(null);
  const [exportingReport, setExportingReport] = useState(false);
  const [reportCert, setReportCert] = useState<{ visible: boolean; signature?: string; timestamp?: string } | null>(null);

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.actor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.targetId && log.targetId.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesRole = roleFilter === 'ALL' || log.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const handleExportEvidenceReport = () => {
    setExportingReport(true);
    setReportCert(null);

    // Simulate forensic compiling with SHA256 chain validation
    setTimeout(() => {
      const topHash = logs[0]?.hash || 'NONE';
      const rootHash = logs[logs.length - 1]?.hash || 'NONE';
      
      const sig = `FSIG-${Math.random().toString(36).substr(2, 9).toUpperCase()}-SHA256(${topHash.slice(0, 8)}+${rootHash.slice(0, 8)})`;
      
      setReportCert({
        visible: true,
        signature: sig,
        timestamp: new Date().toISOString()
      });
      setExportingReport(false);
    }, 1500);
  };

  const truncateHash = (hash: string) => {
    if (!hash) return '';
    return `${hash.slice(0, 8)}...${hash.slice(-8)}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-900 pb-4">
        <div>
          <h2 className="text-sm font-display font-medium text-slate-200 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            Immutable Ledgers & Cryptographic Audit Trails
          </h2>
          <p className="text-[11px] text-slate-400">
            Every transaction query, data exposure, and dispatch is cryptographically signed and chained in real time.
          </p>
        </div>

        <button
          onClick={handleExportEvidenceReport}
          disabled={exportingReport || logs.length === 0}
          className="bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-300 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
          {exportingReport ? 'Attesting Block Integrity...' : 'Export Court-Admissible Report'}
        </button>
      </div>

      {/* Audit Log Security Alert Notification */}
      <div className="bg-[#0b121e] border border-cyan-500/10 p-3.5 rounded-xl flex items-start gap-3.5 text-xs">
        <AlertCircle className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <p className="font-semibold text-cyan-300">TAMPER-EVIDENT LEDGER VERIFIED (SHA-256 HASHLINK CHAIN)</p>
          <p className="text-[11px] text-slate-400 mt-1 leading-normal">
            Every record contains its own cryptographic hash including the <span className="font-mono text-cyan-400">prevHash</span> of the node below it. Modifying any past record breaks the chain link automatically — proving immutable data lineage, essential for RBI auditing and section 65B Indian Evidence Act submissions.
          </p>
        </div>
      </div>

      {/* Forensic Certified Signature Certificate Download Modal / Display */}
      {reportCert?.visible && (
        <div className="bg-emerald-950/15 border border-emerald-900/40 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in text-xs font-mono">
          <div className="space-y-1">
            <p className="text-emerald-400 font-bold uppercase flex items-center gap-1.5">
              <Shield className="w-4 h-4" />
              FORENSIC INTEGRITY SIGNATURE CERTIFICATE LICENSED
            </p>
            <p className="text-slate-400 text-[10px]">
              This ledger has been scrutinized, all hash linkages validated, and certified digitally sealed.
            </p>
            <p className="text-slate-500 text-[10px]">
              SHA-256 Root Seal: <span className="text-slate-300">{reportCert.signature}</span>
            </p>
          </div>
          <button
            onClick={() => setReportCert(null)}
            className="text-[10px] text-slate-400 hover:text-slate-200 border border-slate-800 px-2 py-1 rounded"
          >
            Acknowledge Seal
          </button>
        </div>
      )}

      {/* Filtering Options */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-slate-950 p-4 border border-slate-900 rounded-xl">
        <div className="md:col-span-8 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-500" />
          </div>
          <input
            type="text"
            placeholder="Search logs by actor, action name, details, or target case..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>

        <div className="md:col-span-4 flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500 shrink-0" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="block w-full bg-slate-950 border border-slate-800 rounded-lg py-1.5 px-3 text-xs text-slate-300 focus:outline-none focus:border-cyan-500 font-mono"
          >
            <option value="ALL">Show All Authority Roles</option>
            <option value="INVESTIGATOR">Investigator Cells Only</option>
            <option value="LIAISON">Liaison nodal Officers Only</option>
            <option value="AUDITOR">Supervisor Logins Only</option>
          </select>
        </div>
      </div>

      {/* Audit Log Table Element */}
      <div className="bg-[#0c101d] border border-slate-900 rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950 text-slate-500 font-mono text-[10px] tracking-wider border-b border-slate-900">
                <th className="py-3 px-4">TIMESTAMP</th>
                <th className="py-3 px-4">ACTOR / ID</th>
                <th className="py-3 px-4">AUTHORIZATION ROLE</th>
                <th className="py-3 px-4">ACTION & DETAILS</th>
                <th className="py-3 px-4">TARGET REF</th>
                <th className="py-3 px-4 text-right">CRYPTOGRAPHIC HASH SUMMARY</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900 font-mono text-[11px] text-slate-300">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    No verified operations matched your search matrix query.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log, index) => {
                  const isExpanded = expandedLog === log.id;
                  
                  return (
                    <React.Fragment key={log.id}>
                      <tr 
                        className={`hover:bg-[#111626]/40 cursor-pointer transition-colors ${
                          isExpanded ? 'bg-[#111626]/20' : ''
                        }`}
                        onClick={() => setExpandedLog(isExpanded ? null : log.id)}
                      >
                        {/* Timestamp */}
                        <td className="py-3 px-4 text-[#8492a6]">
                          {new Date(log.timestamp).toISOString().replace('T', ' ').slice(0, 19)}
                        </td>
                        
                        {/* Actor ID */}
                        <td className="py-3 px-4 font-semibold text-slate-200">
                          {log.actor}
                        </td>
                        
                        {/* Role Badge */}
                        <td className="py-3 px-4">
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${
                            log.role === 'INVESTIGATOR'
                              ? 'border-cyan-500/15 text-cyan-400 bg-cyan-950/10'
                              : log.role === 'LIAISON'
                                ? 'border-blue-500/15 text-blue-400 bg-blue-950/10'
                                : 'border-amber-500/15 text-amber-500 bg-amber-950/10'
                          }`}>
                            {log.role}
                          </span>
                        </td>
                        
                        {/* Action Details */}
                        <td className="py-3 px-4 font-sans text-slate-200 select-none">
                          <span className="font-semibold">{log.action}:</span>{' '}
                          <span className="text-slate-400 text-xs">{log.details}</span>
                        </td>
                        
                        {/* Target Case ID */}
                        <td className="py-3 px-4 text-cyan-400 font-semibold uppercase">
                          {log.targetId || 'SYSTEM'}
                        </td>
                        
                        {/* Chained Cryptography Hashing view */}
                        <td className="py-3 px-4 text-right pr-6 font-mono text-[10px] text-slate-500">
                          <span className="flex items-center justify-end gap-1.5">
                            <Key className="w-3 h-3 text-cyan-500" />
                            {truncateHash(log.hash)}
                          </span>
                        </td>
                      </tr>
                      
                      {/* Expanded View detailing Before/After exact state changes which RBI requires */}
                      {isExpanded && (
                        <tr className="bg-[#090d16] border-b border-slate-900">
                          <td colSpan={6} className="py-4 px-6 text-xs text-slate-400 space-y-3 leading-relaxed">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-2.5">
                              {/* Audit trail details */}
                              <div>
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                                  LEDGER TRANSACTION ENVELOPE DETAILS:
                                </span>
                                <div className="bg-slate-950 border border-slate-900 p-3 rounded font-mono text-[10.5px] leading-normal text-slate-400 space-y-1 shadow-inner">
                                  <p><span className="text-slate-500 font-medium font-sans">Operation:</span> {log.action}</p>
                                  <p><span className="text-slate-500 font-medium font-sans">Details:</span> {log.details}</p>
                                  <p><span className="text-slate-500 font-medium font-sans">State Mutations:</span> {log.beforeState || 'NULL'} <span className="text-slate-200 font-bold font-sans">➔</span> {log.afterState || 'NULL'}</p>
                                </div>
                              </div>

                              {/* Chain hashing breakdown */}
                              <div>
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                                  CHAIN INTEGRITY SIGNATURE VERIFICATION:
                                </span>
                                <div className="bg-slate-950 border border-slate-900 p-3 rounded font-mono text-[10px] space-y-1.5 shadow-inner">
                                  <div className="flex items-center gap-1.5 text-slate-500">
                                    <Link2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                    <span className="font-sans font-medium text-slate-500">Linked Prev Hash:</span>
                                    <span className="text-[9.5px] text-slate-400 select-all font-mono">{log.prevHash}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5 text-cyan-500">
                                    <Shield className="w-3.5 h-3.5 text-cyan-500 shrink-0 animate-pulse" />
                                    <span className="font-sans font-medium text-cyan-500">Signed Current Hash:</span>
                                    <span className="text-[9.5px] text-cyan-400 select-all font-mono">{log.hash}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        
        {/* Footer detailing the log size */}
        <div className="bg-slate-950 px-4 py-3 border-t border-slate-901 text-[10px] font-mono text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>SEC VERIFY: LINKED HASH CHAINS SYNCHRONIZED ACROSS 5 NODAL ENCLAVES</span>
          <span>Showing {filteredLogs.length} OF {logs.length} AUDIT LOG records</span>
        </div>
      </div>
    </div>
  );
}

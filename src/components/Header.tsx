/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Shield, LogOut, Clock, Layers, AlertCircle, RefreshCw } from 'lucide-react';
import { UserSession } from '../types';

interface HeaderProps {
  session: UserSession;
  onLogout: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Header({ session, onLogout, activeTab, setActiveTab }: HeaderProps) {
  const [timeLeft, setTimeLeft] = useState(session.expiresInSeconds);

  useEffect(() => {
    setTimeLeft(session.expiresInSeconds);
  }, [session]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 1 ? prev - 1 : session.expiresInSeconds)); // Loop to keep demo running smoothly
    }, 1000);
    return () => clearInterval(timer);
  }, [session.expiresInSeconds]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const getRoleBadgeColor = () => {
    switch (session.role) {
      case 'INVESTIGATOR':
        return 'border-cyan-500/30 text-cyan-400 bg-cyan-950/20';
      case 'LIAISON':
        return 'border-blue-500/30 text-blue-400 bg-blue-950/20';
      case 'AUDITOR':
        return 'border-amber-500/30 text-amber-400 bg-amber-950/20';
      default:
        return 'border-slate-800 text-slate-400 bg-slate-950';
    }
  };

  const getRoleLabel = () => {
    switch (session.role) {
      case 'INVESTIGATOR':
        return 'CYBER CELL INVESTIGATOR';
      case 'LIAISON':
        return `NODAL LIAISON • ${session.bankAffiliation || 'BANK'}`;
      case 'AUDITOR':
        return 'SUPERVISOR / RBI AUDITOR';
      default:
        return 'SECURE ACCESS';
    }
  };

  return (
    <header className="border-b border-slate-900 bg-[#070b13] sticky top-0 z-50">
      {/* Top persistent disclaimer bar */}
      <div className="bg-[#111827] border-b border-amber-950/40 text-amber-500 text-[11px] font-mono py-1 px-4 text-center flex items-center justify-center gap-2">
        <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
        <span>
          <strong>Demonstration Prototype</strong> — Simulated Data Only • Not Connected to Live Banking Systems • All security controls are interactive design proofs.
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Company and System Title */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-950/80 px-3 py-1.5 rounded-lg border border-slate-800">
            <div className="relative flex items-center justify-center">
              <Shield className="w-5 h-5 text-cyan-400" />
              <span className="absolute w-2 h-2 rounded-full bg-emerald-500 -top-0.5 -right-0.5 animate-pulse"></span>
            </div>
            <div className="text-left">
              <span className="text-[10px] font-mono tracking-widest text-slate-500 block leading-tight font-bold">
                PARAVION TECHNOLOGIES
              </span>
              <span className="text-xs font-display font-medium text-slate-200 block leading-tight tracking-tight">
                Sovereign Freeze Mesh
              </span>
            </div>
          </div>
          
          <div className="hidden lg:flex items-center gap-2 bg-[#101726] border border-cyan-500/15 py-1 px-2.5 rounded-md font-mono text-[9px] text-cyan-400 uppercase tracking-widest">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping"></span>
            <span>Active Enclave G.S.R. 754</span>
          </div>
        </div>

        {/* Tab switcher appropriate for standard controls (Investigator vs general) */}
        <nav className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-900 overflow-x-auto max-w-full">
          <button
            onClick={() => setActiveTab('investigate')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium font-sans tracking-tight transition-all duration-150 shrink-0 ${
              activeTab === 'investigate'
                ? 'bg-slate-900 border border-slate-800 text-cyan-400 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Investigator Core
          </button>
          
          <button
            onClick={() => setActiveTab('trail')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium font-sans tracking-tight transition-all duration-150 shrink-0 ${
              activeTab === 'trail'
                ? 'bg-slate-900 border border-slate-800 text-cyan-400 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Money Trail Visualizer
          </button>
          
          <button
            onClick={() => setActiveTab('dispatch')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium font-sans tracking-tight transition-all duration-150 shrink-0 ${
              activeTab === 'dispatch'
                ? 'bg-slate-900 border border-slate-800 text-cyan-400 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Freeze Dispatch Panel
          </button>
          
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium font-sans tracking-tight transition-all duration-150 shrink-0 ${
              activeTab === 'audit'
                ? 'bg-slate-900 border border-slate-800 text-cyan-400 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Immutable Audit Log
          </button>
        </nav>

        {/* User HUD / Token countdown */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col text-right">
            <span className="text-[9px] font-mono text-slate-500 tracking-wider">SECURE CONTEXT</span>
            <span className="text-xs text-slate-200 font-medium font-mono">{session.username}</span>
          </div>

          <div className={`px-2.5 py-1 rounded-md border text-[10px] font-mono flex items-center gap-1.5 uppercase ${getRoleBadgeColor()}`}>
            <span className="text-[9px]">●</span>
            <span>{getRoleLabel()}</span>
          </div>

          <div className="flex items-center gap-2 bg-[#090d16] border border-slate-800 px-2.5 py-1 rounded-md">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <div className="flex flex-col leading-none">
              <span className="text-[7px] font-mono text-slate-500">TOKEN EXPR</span>
              <span className="text-[10px] font-mono text-cyan-400 font-semibold">{formatTime(timeLeft)}</span>
            </div>
          </div>

          <button
            onClick={onLogout}
            title="Surgically clear session credentials keys from memories"
            className="p-1.5 rounded-md border border-slate-800 bg-[#0d1220] hover:border-red-900 hover:bg-neutral-950 text-slate-400 hover:text-red-400 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}

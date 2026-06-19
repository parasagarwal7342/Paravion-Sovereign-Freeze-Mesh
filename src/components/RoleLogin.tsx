/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Shield, Key, Eye, EyeOff, Building, Users, Activity } from 'lucide-react';
import { UserRole, UserSession } from '../types';
import { SIMULATED_BANKS } from '../scenarios';

interface RoleLoginProps {
  onLogin: (session: UserSession) => void;
}

export default function RoleLogin({ onLogin }: RoleLoginProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>('INVESTIGATOR');
  const [username, setUsername] = useState('inv_rahul_cyber');
  const [password, setPassword] = useState('•••••••••••••');
  const [bankAffiliation, setBankAffiliation] = useState(SIMULATED_BANKS[0]);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRoleChange = (role: UserRole) => {
    setSelectedRole(role);
    if (role === 'INVESTIGATOR') {
      setUsername('inv_rahul_cyber');
    } else if (role === 'LIAISON') {
      setUsername('liaison_officer_apex');
    } else {
      setUsername('sup_auditor_rbi');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      // Create a simulated secure JSON Web Token
      const mockToken = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(
        JSON.stringify({
          sub: username,
          role: selectedRole,
          bank: selectedRole === 'LIAISON' ? bankAffiliation : 'NEUTRAL_HUB',
          iat: Date.now()
        })
      ).slice(0, 48)}.${Math.random().toString(36).substring(2, 12)}`;

      onLogin({
        role: selectedRole,
        username,
        bankAffiliation: selectedRole === 'LIAISON' ? bankAffiliation : undefined,
        sessionToken: mockToken,
        expiresInSeconds: 300 // 5 minutes short-lived token
      });
      setIsSubmitting(false);
    }, 800);
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4">
      <div className="w-full max-w-lg bg-[#0d1220] border border-slate-800 rounded-xl overflow-hidden shadow-2xl relative">
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-cyan-500 via-blue-500 to-emerald-500"></div>
        
        <div className="p-8">
          <div className="flex justify-center mb-6">
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-full flex items-center justify-center">
              <Shield className="w-8 h-8 text-cyan-400" />
            </div>
          </div>
          
          <div className="text-center mb-8">
            <h1 className="text-xl font-display font-medium text-slate-100 tracking-tight">
              Sovereign Freeze Mesh
            </h1>
            <p className="text-xs text-slate-400 mt-2">
              PARAVION TECHNOLOGIES • SECURE GATEWAY PORTAL
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label id="role-label" className="text-[11px] font-mono tracking-widest text-slate-400 uppercase block mb-3">
                Select Domain Authority
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  id="role-btn-investigator"
                  onClick={() => handleRoleChange('INVESTIGATOR')}
                  className={`py-3 px-2 rounded-lg border text-xs font-medium flex flex-col items-center justify-center transition-all ${
                    selectedRole === 'INVESTIGATOR'
                      ? 'bg-cyan-950/40 border-cyan-500 text-cyan-400'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <Users className="w-4 h-4 mb-2" />
                  <span>Investigator</span>
                  <span className="text-[9px] text-slate-500 mt-1">Cyber Cell</span>
                </button>
                
                <button
                  type="button"
                  id="role-btn-liaison"
                  onClick={() => handleRoleChange('LIAISON')}
                  className={`py-3 px-2 rounded-lg border text-xs font-medium flex flex-col items-center justify-center transition-all ${
                    selectedRole === 'LIAISON'
                      ? 'bg-cyan-950/40 border-cyan-500 text-cyan-400'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <Building className="w-4 h-4 mb-2" />
                  <span>Bank Liaison</span>
                  <span className="text-[9px] text-slate-500 mt-1">Nodal Officer</span>
                </button>
                
                <button
                  type="button"
                  id="role-btn-auditor"
                  onClick={() => handleRoleChange('AUDITOR')}
                  className={`py-3 px-2 rounded-lg border text-xs font-medium flex flex-col items-center justify-center transition-all ${
                    selectedRole === 'AUDITOR'
                      ? 'bg-cyan-950/40 border-cyan-500 text-cyan-400'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <Shield className="w-4 h-4 mb-2" />
                  <span>Supervisor</span>
                  <span className="text-[9px] text-slate-500 mt-1">RBI/Auditor</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-[11px] font-mono tracking-widest text-slate-400 uppercase block mb-1">
                  Credentials ID
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Key className="h-4 w-4 text-slate-500" />
                  </div>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-mono transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-mono tracking-widest text-slate-400 uppercase block mb-1">
                  Secure Passkey
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Shield className="h-4 w-4 text-slate-500" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-10 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-cyan-500 font-mono transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {selectedRole === 'LIAISON' && (
                <div className="animate-fade-in">
                  <label className="text-[11px] font-mono tracking-widest text-slate-400 uppercase block mb-1">
                    Affiliated Institution
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Building className="h-4 w-4 text-slate-500" />
                    </div>
                    <select
                      value={bankAffiliation}
                      onChange={(e) => setBankAffiliation(e.target.value)}
                      className="block w-full pl-10 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-cyan-500 transition-all font-mono"
                    >
                      {SIMULATED_BANKS.map((bank) => (
                        <option key={bank} value={bank}>
                          {bank}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-2.5 rounded-lg text-sm font-sans font-medium transition-all flex items-center justify-center gap-2 ${
                isSubmitting
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white hover:from-cyan-500 hover:to-blue-500 hover:shadow-cyan-950/20 shadow-lg'
              }`}
            >
              <Activity className="w-4 h-4 animate-pulse text-cyan-200" />
              {isSubmitting ? 'Verifying Credentials...' : 'Authenticate & Bind Session'}
            </button>
          </form>

          <div className="mt-8 border-t border-slate-900 pt-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-[10px] text-slate-500 justify-center">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Hardware Security Module (HSM-v4) - Connected & Attested</span>
            </div>
            <p className="text-[9px] text-slate-600 text-center leading-relaxed font-mono">
              SECURE ENCLAVE ACTIVE • COMPLIANT WITH RBI G.S.R. 754 & DPDP ACT 2023
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

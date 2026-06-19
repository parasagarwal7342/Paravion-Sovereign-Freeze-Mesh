/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Shield, Lock, AlertTriangle, HelpCircle, User, CheckCircle2, RefreshCw, Layers } from 'lucide-react';
import { FraudCase, Transaction } from '../types';
import { maskAccount, maskName, mockEncrypt } from '../utils';

interface NetworkGraphProps {
  activeCase: FraudCase | null;
}

export default function NetworkGraph({ activeCase }: NetworkGraphProps) {
  const [selectedNode, setSelectedNode] = useState<Transaction | null>(null);
  const [hoveredEncryption, setHoveredEncryption] = useState<string | null>(null);

  if (!activeCase) {
    return (
      <div className="bg-[#0c101d] border border-slate-900 rounded-xl p-12 text-center flex flex-col items-center justify-center min-h-[480px]">
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-full mb-4">
          <AlertTriangle className="w-8 h-8 text-neutral-600 animate-pulse" />
        </div>
        <h3 className="text-sm font-display font-medium text-slate-200 font-bold">No Trail Graph Active</h3>
        <p className="text-xs text-slate-400 max-w-sm mt-2 leading-relaxed">
          Please select or register an active investigation case from the "Investigator Core" dashboard to reconstruct its forensic node graph.
        </p>
      </div>
    );
  }

  // Build simulated grid coordinates for SVG representation
  // Grid width: 800, height: 400
  // Hop 0 (Victim): x=60, y=200
  // Hop 1 (L1 Mule): x=240, y=200
  // Hop 2 (L2 Mules): x=480. We can have up to 2 items spaced vertically (y=100, y=300)
  // Hop 3 (L3 Mules/ATMs): x=700. Spaced vertically (y=70, y=200, y=330)
  
  const getCoordinatesForHopAndIndex = (hop: number, idx: number, siblingsCount: number) => {
    const xBase = 60 + hop * 215;
    let y = 200;
    
    if (siblingsCount > 1) {
      const step = 280 / (siblingsCount - 1);
      y = 60 + idx * step;
    }
    
    return { x: xBase, y };
  };

  // Group transactions by hop level so we can assign clean layout coordinates
  const hopsMap = new Map<number, Transaction[]>();
  activeCase.moneyTrail.forEach(tx => {
    if (!hopsMap.has(tx.hop)) {
      hopsMap.set(tx.hop, []);
    }
    hopsMap.get(tx.hop)!.push(tx);
  });

  // Assign coordinate details to each transaction node
  const nodes: (Transaction & { x: number; y: number })[] = [];
  
  // Victim Node (virtual)
  const firstTx = activeCase.moneyTrail[0];
  const victimNode = {
    id: 'NODE-VICTIM',
    fromAccountName: activeCase.victimName,
    fromAccountNum: activeCase.victimAccountNum,
    toAccountName: activeCase.victimName,
    toAccountNum: activeCase.victimAccountNum,
    amount: activeCase.amount,
    bank: activeCase.originatingBank,
    timestamp: activeCase.reportedAt,
    hop: 0,
    status: 'FROZEN' as const, // Victim is baseline secure
    classification: 'VICTIM' as const,
    x: 60,
    y: 200
  };

  nodes.push(victimNode);

  // Parse actual hops
  Array.from(hopsMap.keys()).sort((a,b)=>a-b).forEach(hopLevel => {
    const txs = hopsMap.get(hopLevel)!;
    txs.forEach((tx, idx) => {
      const coords = getCoordinatesForHopAndIndex(hopLevel, idx, txs.length);
      nodes.push({ ...tx, ...coords });
    });
  });

  // Build linkages (links) between source accounts and target accounts
  // Every link moves from a higher hop node to a lower hop node
  const links: { sourceX: number; sourceY: number; targetX: number; targetY: number; amount: number; txId: string }[] = [];
  
  nodes.forEach(node => {
    if (node.hop === 0) return;
    
    // Find parent node that sent funds to this node's fromAccountNum
    // For Hop 1, the parent is the Victim Node
    if (node.hop === 1) {
      links.push({
        sourceX: victimNode.x,
        sourceY: victimNode.y,
        targetX: node.x,
        targetY: node.y,
        amount: node.amount,
        txId: node.id
      });
    } else {
      // Find a node in previous hop whose recipient matches this node's author account
      const parent = nodes.find(n => n.hop === node.hop - 1 && n.toAccountNum === node.fromAccountNum);
      if (parent) {
        links.push({
          sourceX: parent.x,
          sourceY: parent.y,
          targetX: node.x,
          targetY: node.y,
          amount: node.amount,
          txId: node.id
        });
      } else {
        // Fallback to average coordinate links if complex routing fails to resolve explicitly
        const previousHopNodes = nodes.filter(n => n.hop === node.hop - 1);
        const nearestNode = previousHopNodes[0] || victimNode;
        links.push({
          sourceX: nearestNode.x,
          sourceY: nearestNode.y,
          targetX: node.x,
          targetY: node.y,
          amount: node.amount,
          txId: node.id
        });
      }
    }
  });

  const getNodeColor = (nodeClass: string, isFrozen: boolean) => {
    if (isFrozen) return 'stroke-emerald-400 fill-emerald-950/20';
    switch (nodeClass) {
      case 'VICTIM':
        return 'stroke-cyan-500 fill-cyan-950/20';
      case 'MULE_L1':
        return 'stroke-amber-500 fill-amber-950/20';
      case 'MULE_L2':
      case 'MULE_L3':
        return 'stroke-orange-500 fill-orange-950/20';
      case 'FAN_OUT':
        return 'stroke-amber-600 fill-amber-950/25';
      case 'WITHDRAWAL_ATTEMPT':
        return 'stroke-red-500 fill-red-950/20';
      default:
        return 'stroke-slate-500 fill-slate-900';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b border-slate-900 pb-4">
        <div>
          <h2 className="text-sm font-display font-medium text-slate-100 flex items-center gap-2">
            <Layers className="w-5 h-5 text-cyan-400" />
            Cross-Institution Money Flow Graph
          </h2>
          <p className="text-[11px] text-slate-500">
            Real-time trail mapper tracing transaction flow of {activeCase.id}. Click nodes to audit account ledger envelopes.
          </p>
        </div>

        <div className="flex items-center gap-4 text-[10px] font-mono text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full border border-cyan-500 bg-cyan-950/20"></span>
            <span>Victim</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full border border-amber-500 bg-amber-950/20"></span>
            <span>Unsecured</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full border border-emerald-500 bg-emerald-950/20 animate-pulse"></span>
            <span>Secured/Frozen</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full border border-red-500 bg-red-950/20"></span>
            <span>Cash Out/Leak</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Interactive SVG Tree Area */}
        <div className="xl:col-span-8 bg-[#090d16] border border-slate-900 rounded-xl overflow-hidden relative p-4 flex flex-col justify-between">
          
          {/* Security details labels */}
          <div className="absolute top-4 left-4 bg-slate-950/80 border border-slate-900/60 p-2.5 rounded text-[9px] font-mono space-y-1 z-10 text-slate-400 leading-snug">
            <p className="text-cyan-400 font-bold">NODE SECURITY MATRIX</p>
            <p>● Transport layer: Mutual TLS 1.3 Pinning</p>
            <p>● Storage Envl: AES-256 Envelope KMS Key</p>
            <p>● Masking: G.S.R. 754 Dynamic Decryption</p>
          </div>

          <div className="w-full h-[400px] bg-[#070b13] border border-slate-950 rounded-lg relative overflow-x-auto">
            <svg 
              viewBox="0 0 800 400" 
              className="w-full h-full min-w-[700px] select-none"
            >
              {/* Draw animated transaction flows path */}
              <defs>
                <linearGradient id="cyan-to-amber" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
                <linearGradient id="amber-to-emerald" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
                
                {/* SVG path particle flows */}
                <marker id="arrow" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155" />
                </marker>
              </defs>

              {/* Linking transaction channels */}
              {links.map((link, idx) => {
                const isTargetFrozen = nodes.find(n => n.x === link.targetX && n.y === link.targetY)?.status === 'FROZEN';
                return (
                  <g key={`${link.txId}-${idx}`}>
                    {/* Background link track */}
                    <path
                      d={`M ${link.sourceX} ${link.sourceY} L ${link.targetX} ${link.targetY}`}
                      fill="none"
                      stroke={isTargetFrozen ? '#065f46' : '#1e293b'}
                      strokeWidth="2.5"
                      markerEnd="url(#arrow)"
                    />
                    {/* Animated speed flows */}
                    <path
                      d={`M ${link.sourceX} ${link.sourceY} L ${link.targetX} ${link.targetY}`}
                      fill="none"
                      stroke={isTargetFrozen ? '#10b981' : '#f59e0b'}
                      strokeWidth="1.5"
                      strokeDasharray="8, 20"
                      className="animate-[dash_8s_linear_infinite]"
                      style={{
                        animation: 'dash 15s linear infinite'
                      }}
                    />
                    
                    {/* Text labels floating above link paths */}
                    <text
                      x={(link.sourceX + link.targetX) / 2}
                      y={(link.sourceY + link.targetY) / 2 - 8}
                      fill="#64748b"
                      fontSize="9"
                      fontFamily="monospace"
                      textAnchor="middle"
                    >
                      ₹{(link.amount).toLocaleString('en-IN')}
                    </text>
                  </g>
                );
              })}

              {/* Draw Nodes */}
              {nodes.map((node) => {
                const isSelected = selectedNode?.id === node.id || (node.hop === 0 && selectedNode?.id === 'NODE-VICTIM');
                const isNodeSecured = node.status === 'FROZEN';
                
                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    className="cursor-pointer group"
                    onClick={() => {
                      // Adjust virtual victim select state alignment
                      setSelectedNode(node.id === 'NODE-VICTIM' ? (victimNode as any) : node);
                    }}
                  >
                    {/* Glow backdrop for selected */}
                    {isSelected && (
                      <circle
                        r="25"
                        className="fill-none stroke-cyan-400 stroke-[1.5] animate-ping"
                        style={{ animationDuration: '3s' }}
                      />
                    )}
                    
                    {/* Node Core circle */}
                    <circle
                      r="18"
                      className={`stroke-2 transition-all duration-200 ${getNodeColor(node.classification, isNodeSecured)} ${
                        isSelected ? 'stroke-[3.5]' : 'group-hover:stroke-cyan-500'
                      }`}
                    />

                    {/* Lock Indicator for Mutual TLS / Encrypted */}
                    <foreignObject
                      x="-8"
                      y="-8"
                      width="16"
                      height="16"
                      className="pointer-events-none"
                    >
                      <div className="w-full h-full flex items-center justify-center text-slate-300">
                        {isNodeSecured ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        ) : node.classification === 'VICTIM' ? (
                          <User className="w-3.5 h-3.5 text-cyan-400" />
                        ) : node.classification === 'WITHDRAWAL_ATTEMPT' ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                        ) : (
                          <Lock className="w-3 h-3 text-slate-400" />
                        )}
                      </div>
                    </foreignObject>

                    {/* Bank & Account info labels beneath circles */}
                    <text
                      y="32"
                      fill="#e2e8f0"
                      fontSize="9"
                      fontFamily="Arial, sans-serif"
                      fontWeight="medium"
                      textAnchor="middle"
                      className="pointer-events-none"
                    >
                      {node.bank.split(' ')[0]}
                    </text>

                    <text
                      y="42"
                      fill="#64748b"
                      fontSize="8"
                      fontFamily="monospace"
                      textAnchor="middle"
                      className="pointer-events-none"
                    >
                      {maskAccount(node.toAccountNum)}
                    </text>

                    {/* Hover labels overlaying coordinates */}
                    {node.classification === 'FAN_OUT' && (
                      <g transform="translate(0, -28)">
                        <rect x="-35" y="-10" width="70" height="15" rx="3" className="fill-amber-950/90 stroke stroke-amber-500/30" />
                        <text y="1" fill="#f59e0b" fontSize="7" fontFamily="sans-serif" fontWeight="bold" textAnchor="middle">
                          FAN OUT ALERT
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
          
          <div className="mt-3 flex items-center justify-between gap-4 text-[10px] text-slate-500 border-t border-slate-900/60 pt-3">
            <span className="font-mono">RENDER LAYOUT: STATIC MULTI-HOP LAYER TREE</span>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
              <span>Mutual TLS Attested Pipeline</span>
            </div>
          </div>
        </div>

        {/* Selected Node Inspector Detail Column */}
        <div className="xl:col-span-4 space-y-6">
          <div className="bg-[#0c101d] border border-slate-900 rounded-xl p-5 shadow-lg min-h-[400px]">
            <h3 className="text-xs font-mono tracking-widest text-slate-400 uppercase flex items-center gap-2 mb-4 border-b border-slate-900 pb-3">
              <Shield className="w-4 h-4 text-cyan-400" />
              Node Audit Inspector
            </h3>

            {selectedNode ? (
              <div className="space-y-4 animate-fade-in font-mono text-xs">
                {/* Node details */}
                <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                    <span className="text-[10px] text-slate-500 font-bold uppercase">CLASSIFICATION</span>
                    <span className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase ${
                      selectedNode.classification === 'VICTIM'
                        ? 'bg-cyan-950/40 text-cyan-400'
                        : selectedNode.classification === 'WITHDRAWAL_ATTEMPT'
                          ? 'bg-red-950/40 text-red-400'
                          : 'bg-amber-950/40 text-amber-400'
                    }`}>
                      {selectedNode.classification.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[10px] text-slate-500">OWNER FULL NAME</p>
                    <p className="text-slate-200 text-xs font-sans font-medium">{maskName(selectedNode.toAccountName)}</p>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[10px] text-slate-500">HOLDING INSTITUTION</p>
                    <p className="text-slate-200 text-xs">{selectedNode.bank}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-[10px] text-slate-500">ACCOUNT NUMBER</p>
                      <p className="text-slate-200 text-xs mt-0.5">{maskAccount(selectedNode.toAccountNum)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500">FLOW HOP LEVEL</p>
                      <p className="text-cyan-400 text-xs font-bold mt-0.5">Hop #{selectedNode.hop}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-[10px] text-slate-500">FUNDS ROUTED</p>
                      <p className="text-slate-200 text-xs font-bold mt-0.5">₹{selectedNode.amount.toLocaleString('en-IN')}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500">TXN DISPATCH TIME</p>
                      <p className="text-slate-200 text-[10px] mt-0.5">
                        {new Date(selectedNode.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Cryptographic Proof Details */}
                <div className="space-y-3 pt-2">
                  <span className="text-[10px] text-slate-500 uppercase block tracking-wider">CRYPTOGRAPHIC AT-REST ENVELOPE</span>
                  
                  <div className="bg-[#0d1525] border border-cyan-500/10 p-3.5 rounded-lg space-y-2.5 text-[11px] text-slate-400 leading-normal">
                    <div className="flex items-center gap-1.5 text-cyan-400 font-semibold mb-1">
                      <Lock className="w-3.5 h-3.5" />
                      <span>FPE Secured Envelope</span>
                    </div>
                    <p>In transit, this hop payload is transmitted via isolated Mutual TLS tunnel with server-side hardware attestation.</p>
                    <div className="pt-1.5 border-t border-slate-900 text-[10px] text-slate-500">
                      <p><span className="text-slate-400 font-bold">Cipher text:</span> {mockEncrypt(selectedNode.toAccountNum)}</p>
                      <p className="mt-1"><span className="text-slate-400 font-bold">Enclave HSM:</span> Paravion-KMS-v28</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-8 text-center min-h-[300px]">
                <HelpCircle className="w-8 h-8 text-slate-600 mb-3 animate-pulse" />
                <p className="text-xs text-slate-400 leading-relaxed max-w-[200px]">
                  Click on any node on the left map trail to audit transaction ledger envelopes or reveal peer identities.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

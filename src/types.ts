/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'INVESTIGATOR' | 'LIAISON' | 'AUDITOR';

export interface UserSession {
  role: UserRole;
  username: string;
  bankAffiliation?: string; // Only for Bank Liaison Officers
  sessionToken: string;
  expiresInSeconds: number;
}

export type TransactionStatus = 'UNSECURED' | 'PENDING_FREEZE' | 'FROZEN' | 'DISPATCHED';

export interface Transaction {
  id: string;
  fromAccountName: string;
  fromAccountNum: string;
  toAccountName: string;
  toAccountNum: string;
  amount: number;
  bank: string;
  timestamp: string;
  hop: number;
  status: TransactionStatus;
  classification: 'VICTIM' | 'MULE_L1' | 'MULE_L2' | 'MULE_L3' | 'FAN_OUT' | 'WITHDRAWAL_ATTEMPT';
}

export type CodeStatus = 'INITIAL' | 'TRAIL_RECONSTRUCTED' | 'FREEZE_REQUESTED' | 'COMPLETED';

export interface FraudCase {
  id: string;
  victimName: string;
  victimAccountNum: string;
  transactionId: string;
  amount: number;
  originatingBank: string;
  reportedAt: string;
  status: CodeStatus;
  approvalStatus: 'NONE' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  approverComments?: string;
  decidedBy?: string;
  decidedAt?: string;
  moneyTrail: Transaction[];
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: UserRole;
  action: string;
  details: string;
  targetId?: string;
  beforeState: string;
  afterState: string;
  hash: string;
  prevHash: string;
}

export interface EncryptionStats {
  algorithm: string;
  keyStrength: string;
  hsmModule: string;
  kmsStatus: string;
}

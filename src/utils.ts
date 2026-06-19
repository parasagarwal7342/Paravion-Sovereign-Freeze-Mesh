/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AuditLogEntry } from './types';

// Masking numbers (e.g. "9876543210" -> "XXXX-XX-210" or account numbers)
export function maskAccount(account: string, revealed: boolean = false): string {
  if (revealed) return account;
  if (!account) return 'XXXX-XXXX-XXXX';
  if (account.length <= 4) return 'XXXX';
  return `XXXX-XXXX-${account.slice(-4)}`;
}

export function maskName(name: string, revealed: boolean = false): string {
  if (revealed) return name;
  if (!name) return '***';
  const parts = name.split(' ');
  return parts.map(part => {
    if (part.length <= 2) return part[0] + '*';
    return part[0] + '*'.repeat(part.length - 2) + part[part.length - 1];
  }).join(' ');
}

export function maskPhone(phone: string, revealed: boolean = false): string {
  if (revealed) return phone;
  if (!phone) return 'XXXX-XX-XXXX';
  if (phone.length <= 4) return 'XXXX-XX-XXXX';
  return `+91 XXX-XX-${phone.slice(-4)}`;
}

// Pseudo-cryptographic hashing to show audit log chaining in a clean manner
export function generateHash(content: string): string {
  let hash = 0;
  for (let i = 0; i < content.length; i++) {
    const char = content.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32bit integer
  }
  
  // Make it looks like a hex SHA-256 hash (64 chars)
  const absHash = Math.abs(hash).toString(16).padStart(8, '0');
  const salt = 'f3b2c8a14d5e6830';
  let md = '';
  for (let i = 0; i < 4; i++) {
    md += (absHash + salt).split('').sort(() => i).join('').slice(0, 16);
  }
  return md.slice(0, 64);
}

export function createAuditLog(
  actor: string,
  role: 'INVESTIGATOR' | 'LIAISON' | 'AUDITOR',
  action: string,
  details: string,
  beforeState: string,
  afterState: string,
  prevLog: AuditLogEntry | null,
  targetId?: string
): AuditLogEntry {
  const id = `LOG-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  const timestamp = new Date().toISOString();
  const prevHash = prevLog ? prevLog.hash : '0000000000000000000000000000000000000000000000000000000000000000';
  
  // Hash incorporates previous log's signature, enabling chain verification
  const contentToHash = `${timestamp}|${actor}|${role}|${action}|${details}|${beforeState}|${afterState}|${prevHash}`;
  const hash = generateHash(contentToHash);
  
  return {
    id,
    timestamp,
    actor,
    role,
    action,
    details,
    targetId,
    beforeState,
    afterState,
    hash,
    prevHash
  };
}

// Convert data into mock ciphertext representation to illustrate envelope encryption at rest.
export function mockEncrypt(text: string): string {
  return btoa(text).slice(0, 16) + '...[AES-256-GCM]';
}

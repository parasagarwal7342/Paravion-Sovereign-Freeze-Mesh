/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FraudCase } from './types';

export const SIMULATED_BANKS = [
  'NorthStar Bank',
  'Apex Trust',
  'WalletCo Digital',
  'Zenith Capital',
  'Beacon Mutual'
];

export const PREBUILT_CASES: FraudCase[] = [
  {
    id: 'CASE-2026-0812',
    victimName: 'Sanjay Kumar Sharma',
    victimAccountNum: '910045829302',
    transactionId: 'TXN-77382910-UPI',
    amount: 1250000,
    originatingBank: 'Beacon Mutual',
    reportedAt: '2026-06-19T06:14:00Z',
    status: 'INITIAL',
    approvalStatus: 'NONE',
    moneyTrail: [
      {
        id: 'TXN-M1-001',
        fromAccountName: 'Sanjay Kumar Sharma',
        fromAccountNum: '910045829302',
        toAccountName: 'Ramesh Trading Corporation',
        toAccountNum: '410029314820',
        amount: 1250000,
        bank: 'NorthStar Bank',
        timestamp: '2026-06-19T05:30:00Z',
        hop: 1,
        status: 'UNSECURED',
        classification: 'MULE_L1'
      },
      {
        id: 'TXN-M2-002',
        fromAccountName: 'Ramesh Trading Corporation',
        fromAccountNum: '410029314820',
        toAccountName: 'Super Craft Enterprises',
        toAccountNum: '201948301942',
        amount: 600000,
        bank: 'Apex Trust',
        timestamp: '2026-06-19T05:35:00Z',
        hop: 2,
        status: 'UNSECURED',
        classification: 'MULE_L2'
      },
      {
        id: 'TXN-M2-003',
        fromAccountName: 'Ramesh Trading Corporation',
        fromAccountNum: '410029314820',
        toAccountName: 'Aditya & Sons Trading',
        toAccountNum: '302918471920',
        amount: 650000,
        bank: 'WalletCo Digital',
        timestamp: '2026-06-19T05:36:00Z',
        hop: 2,
        status: 'UNSECURED',
        classification: 'FAN_OUT'
      },
      {
        id: 'TXN-M3-004',
        fromAccountName: 'Super Craft Enterprises',
        fromAccountNum: '201948301942',
        toAccountName: 'Mohit Kumar Sen',
        toAccountNum: '100492819401',
        amount: 400000,
        bank: 'Zenith Capital',
        timestamp: '2026-06-19T05:42:00Z',
        hop: 3,
        status: 'UNSECURED',
        classification: 'MULE_L3'
      },
      {
        id: 'TXN-M3-005',
        fromAccountName: 'Super Craft Enterprises',
        fromAccountNum: '201948301942',
        toAccountName: 'ATM Cash Out Hand 9',
        toAccountNum: '883901928312',
        amount: 200000,
        bank: 'Apex Trust',
        timestamp: '2026-06-19T05:55:00Z',
        hop: 3,
        status: 'UNSECURED',
        classification: 'WITHDRAWAL_ATTEMPT'
      },
      {
        id: 'TXN-M3-006',
        fromAccountName: 'Aditya & Sons Trading',
        fromAccountNum: '302918471920',
        toAccountName: 'Rajesh Crypto Broker',
        toAccountNum: '910248201948',
        amount: 650000,
        bank: 'WalletCo Digital',
        timestamp: '2026-06-19T05:45:00Z',
        hop: 3,
        status: 'UNSECURED',
        classification: 'FAN_OUT'
      }
    ]
  },
  {
    id: 'CASE-2026-0813',
    victimName: 'Ananya Deshmukh',
    victimAccountNum: '103948502931',
    transactionId: 'TXN-88491024-IMPS',
    amount: 420000,
    originatingBank: 'Zenith Capital',
    reportedAt: '2026-06-19T07:22:00Z',
    status: 'INITIAL',
    approvalStatus: 'NONE',
    moneyTrail: [
      {
        id: 'TXN-M1-101',
        fromAccountName: 'Ananya Deshmukh',
        fromAccountNum: '103948502931',
        toAccountName: 'Karan Agrawal Enterprise',
        toAccountNum: '592019483019',
        amount: 420000,
        bank: 'Beacon Mutual',
        timestamp: '2026-06-19T07:05:00Z',
        hop: 1,
        status: 'UNSECURED',
        classification: 'MULE_L1'
      },
      {
        id: 'TXN-M2-102',
        fromAccountName: 'Karan Agrawal Enterprise',
        fromAccountNum: '592019483019',
        toAccountName: 'Suresh Hardware Mart',
        toAccountNum: '339485029182',
        amount: 300000,
        bank: 'WalletCo Digital',
        timestamp: '2026-06-19T07:11:00Z',
        hop: 2,
        status: 'UNSECURED',
        classification: 'MULE_L2'
      },
      {
        id: 'TXN-M2-103',
        fromAccountName: 'Karan Agrawal Enterprise',
        fromAccountNum: '592019483019',
        toAccountName: 'Crypto Wallet Gateway 5',
        toAccountNum: '772910492831',
        amount: 120000,
        bank: 'WalletCo Digital',
        timestamp: '2026-06-19T07:18:00Z',
        hop: 2,
        status: 'UNSECURED',
        classification: 'WITHDRAWAL_ATTEMPT'
      }
    ]
  },
  {
    id: 'CASE-2026-0814',
    victimName: 'Meenakshi Iyer',
    victimAccountNum: '553820193850',
    transactionId: 'TXN-99485012-NEFT',
    amount: 4500000,
    originatingBank: 'Apex Trust',
    reportedAt: '2026-06-19T08:50:00Z',
    status: 'INITIAL',
    approvalStatus: 'NONE',
    moneyTrail: [
      {
        id: 'TXN-M1-201',
        fromAccountName: 'Meenakshi Iyer',
        fromAccountNum: '553820193850',
        toAccountName: 'Global Exporters India',
        toAccountNum: '109283109283',
        amount: 4500000,
        bank: 'NorthStar Bank',
        timestamp: '2026-06-19T08:15:00Z',
        hop: 1,
        status: 'UNSECURED',
        classification: 'MULE_L1'
      },
      {
        id: 'TXN-M2-202',
        fromAccountName: 'Global Exporters India',
        fromAccountNum: '109283109283',
        toAccountName: 'Shree Balaji Infra Dev',
        toAccountNum: '883920192831',
        amount: 2500000,
        bank: 'WalletCo Digital',
        timestamp: '2026-06-19T08:22:00Z',
        hop: 2,
        status: 'UNSECURED',
        classification: 'FAN_OUT'
      },
      {
        id: 'TXN-M2-203',
        fromAccountName: 'Global Exporters India',
        fromAccountNum: '109283109283',
        toAccountName: 'Pradeep bullion Traders',
        toAccountNum: '448201938210',
        amount: 2000000,
        bank: 'Zenith Capital',
        timestamp: '2026-06-19T08:25:00Z',
        hop: 2,
        status: 'UNSECURED',
        classification: 'MULE_L2'
      },
      {
        id: 'TXN-M3-204',
        fromAccountName: 'Shree Balaji Infra Dev',
        fromAccountNum: '883920192831',
        toAccountName: 'Rohan Gold Merchants',
        toAccountNum: '194019482012',
        amount: 2500000,
        bank: 'Apex Trust',
        timestamp: '2026-06-19T08:35:00Z',
        hop: 3,
        status: 'UNSECURED',
        classification: 'WITHDRAWAL_ATTEMPT'
      }
    ]
  }
];

import test from 'node:test';
import assert from 'node:assert/strict';
import { TOKEN_STATUS } from './constants.js';
import {
  generateNextTokenNumber,
  getTokenQueueMetrics,
  sortWaitingQueue,
} from './queueUtils.js';

test('sortWaitingQueue keeps IN_CONSULTATION, CALLED, Priority WAITING, and Standard WAITING in stable order', () => {
  const sample = [
    { id: 't1', tokenNumber: 'GM-102', status: TOKEN_STATUS.WAITING, isPriority: false, sequenceOrder: 2, createdAt: '2026-12-05T09:05:00Z' },
    { id: 't2', tokenNumber: 'GM-103', status: TOKEN_STATUS.WAITING, isPriority: true, sequenceOrder: 3, createdAt: '2026-12-05T09:10:00Z' },
    { id: 't3', tokenNumber: 'GM-101', status: TOKEN_STATUS.IN_CONSULTATION, isPriority: false, sequenceOrder: 1, createdAt: '2026-12-05T09:00:00Z' },
    { id: 't4', tokenNumber: 'GM-104', status: TOKEN_STATUS.WAITING, isPriority: true, sequenceOrder: 4, createdAt: '2026-12-05T09:15:00Z' },
  ];

  const sorted = sortWaitingQueue(sample);
  assert.deepEqual(
    sorted.map((t) => t.tokenNumber),
    ['GM-101', 'GM-103', 'GM-104', 'GM-102']
  );
});

test('getTokenQueueMetrics computes queue position, patientsAhead, and estimated wait time accurately', () => {
  const today = '2026-12-05';
  const docId = 'doc-1';
  const tokens = [
    {
      id: 't1',
      tokenNumber: 'GM-101',
      doctorId: docId,
      sessionDate: today,
      status: TOKEN_STATUS.IN_CONSULTATION,
      isPriority: false,
      sequenceOrder: 1,
      consultationStartTime: new Date(Date.now() - 5 * 60000).toISOString(),
    },
    {
      id: 't2',
      tokenNumber: 'GM-102',
      doctorId: docId,
      sessionDate: today,
      status: TOKEN_STATUS.WAITING,
      isPriority: false,
      sequenceOrder: 2,
    },
    {
      id: 't3',
      tokenNumber: 'GM-103',
      doctorId: docId,
      sessionDate: today,
      status: TOKEN_STATUS.WAITING,
      isPriority: false,
      sequenceOrder: 3,
    },
  ];

  const metrics = getTokenQueueMetrics(tokens, tokens[2], 10);
  assert.equal(metrics.position, 2);
  assert.equal(metrics.patientsAhead, 2); // GM-101 (in consultation) + GM-102 (waiting)
  assert.equal(metrics.currentlyServing.tokenNumber, 'GM-101');
  assert.ok(metrics.estimatedWaitMinutes >= 12 && metrics.estimatedWaitMinutes <= 20);
});

test('generateNextTokenNumber increments sequentially per doctor queue and session date', () => {
  const today = '2026-12-05';
  const tokens = [
    { doctorId: 'doc-3', sessionDate: today, tokenNumber: 'CD-101' },
    { doctorId: 'doc-3', sessionDate: today, tokenNumber: 'CD-103' },
    { doctorId: 'doc-1', sessionDate: today, tokenNumber: 'GM-110' },
  ];

  const nextCd = generateNextTokenNumber(tokens, 'CD', 'doc-3', today);
  assert.equal(nextCd, 'CD-104');

  const nextOr = generateNextTokenNumber(tokens, 'OR', 'doc-5', today);
  assert.equal(nextOr, 'OR-101');
});

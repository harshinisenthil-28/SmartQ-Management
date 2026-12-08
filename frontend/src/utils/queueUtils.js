import { DEFAULT_CONSULTATION_MINUTES, TOKEN_STATUS } from './constants.js';

export const ACTIVE_WAITING_STATUSES = [TOKEN_STATUS.WAITING, TOKEN_STATUS.CALLED];

export function sortWaitingQueue(tokens) {
  // Stable priority-first ordering: priority WAITING/CALLED ahead of standard WAITING/CALLED,
  // while CALLED tokens stay at the very front of waiting order.
  const statusWeight = (status) => {
    if (status === TOKEN_STATUS.IN_CONSULTATION) return 0;
    if (status === TOKEN_STATUS.CALLED) return 1;
    if (status === TOKEN_STATUS.WAITING) return 2;
    return 3;
  };

  return [...tokens].sort((a, b) => {
    const wa = statusWeight(a.status);
    const wb = statusWeight(b.status);
    if (wa !== wb) return wa - wb;

    if (a.isPriority !== b.isPriority) {
      return a.isPriority ? -1 : 1;
    }

    const seqA = a.sequenceOrder ?? 0;
    const seqB = b.sequenceOrder ?? 0;
    if (seqA !== seqB) return seqA - seqB;

    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });
}

export function getDoctorQueue(tokens, doctorId, sessionDate = null) {
  const filtered = tokens.filter(
    (t) => t.doctorId === doctorId && (!sessionDate || t.sessionDate === sessionDate)
  );
  return sortWaitingQueue(filtered);
}

export function getCurrentConsultationToken(tokens, doctorId, sessionDate = null) {
  const docTokens = getDoctorQueue(tokens, doctorId, sessionDate);
  return (
    docTokens.find((t) => t.status === TOKEN_STATUS.IN_CONSULTATION) ||
    docTokens.find((t) => t.status === TOKEN_STATUS.CALLED) ||
    null
  );
}

export function getWaitingTokensForDoctor(tokens, doctorId, sessionDate = null) {
  return getDoctorQueue(tokens, doctorId, sessionDate).filter(
    (t) => t.status === TOKEN_STATUS.WAITING
  );
}

export function getNextEligibleToken(tokens, doctorId, sessionDate = null) {
  const docTokens = getDoctorQueue(tokens, doctorId, sessionDate);
  return (
    docTokens.find((t) => t.status === TOKEN_STATUS.CALLED) ||
    docTokens.find((t) => t.status === TOKEN_STATUS.WAITING) ||
    null
  );
}

export function getTokenQueueMetrics(tokens, token, avgMinutes = DEFAULT_CONSULTATION_MINUTES) {
  if (!token) {
    return {
      position: null,
      patientsAhead: 0,
      estimatedWaitMinutes: 0,
      currentlyServing: null,
      nextUp: null,
      waitingCount: 0,
    };
  }

  const docQueue = getDoctorQueue(tokens, token.doctorId, token.sessionDate);
  const inConsultation = docQueue.find((t) => t.status === TOKEN_STATUS.IN_CONSULTATION) || null;
  const calledToken = docQueue.find((t) => t.status === TOKEN_STATUS.CALLED) || null;
  const currentlyServing = inConsultation || calledToken || null;
  const waitingList = docQueue.filter((t) => t.status === TOKEN_STATUS.WAITING);
  const nextUp = calledToken || waitingList[0] || null;

  // Remaining time of current consultation
  let remainingCurrent = 0;
  if (inConsultation) {
    if (inConsultation.consultationStartTime) {
      const elapsed = Math.floor(
        (Date.now() - new Date(inConsultation.consultationStartTime).getTime()) / 60000
      );
      remainingCurrent = Math.max(2, Math.min(avgMinutes, avgMinutes - Math.max(0, elapsed)));
    } else {
      remainingCurrent = Math.round(avgMinutes * 0.5);
    }
  } else if (calledToken && calledToken.id !== token.id) {
    remainingCurrent = avgMinutes;
  }

  if (token.status === TOKEN_STATUS.IN_CONSULTATION) {
    return {
      position: 0,
      patientsAhead: 0,
      estimatedWaitMinutes: 0,
      currentlyServing,
      nextUp,
      waitingCount: waitingList.length,
    };
  }

  if (token.status === TOKEN_STATUS.CALLED) {
    return {
      position: 1,
      patientsAhead: inConsultation ? 1 : 0,
      estimatedWaitMinutes: inConsultation ? remainingCurrent : 0,
      currentlyServing,
      nextUp,
      waitingCount: waitingList.length,
    };
  }

  if (token.status !== TOKEN_STATUS.WAITING) {
    return {
      position: null,
      patientsAhead: 0,
      estimatedWaitMinutes: 0,
      currentlyServing,
      nextUp,
      waitingCount: waitingList.length,
    };
  }

  const indexInWaiting = waitingList.findIndex((t) => t.id === token.id);
  const calledAhead = calledToken ? 1 : 0;
  const waitingAhead = indexInWaiting >= 0 ? indexInWaiting : 0;
  const patientsAhead = waitingAhead + calledAhead + (inConsultation ? 1 : 0);
  const position = waitingAhead + calledAhead + 1;
  const estimatedWaitMinutes = remainingCurrent + (waitingAhead + calledAhead) * avgMinutes;

  return {
    position,
    patientsAhead,
    estimatedWaitMinutes,
    currentlyServing,
    nextUp,
    waitingCount: waitingList.length,
  };
}

export function generateNextTokenNumber(tokens, departmentPrefix, doctorId, sessionDate) {
  // Unique per doctor queue & sessionDate, sequentially incremented
  const doctorSessionTokens = tokens.filter(
    (t) => t.doctorId === doctorId && t.sessionDate === sessionDate
  );

  let maxNum = 100;
  doctorSessionTokens.forEach((t) => {
    const match = String(t.tokenNumber || '').match(/(\d+)$/);
    if (match) {
      const parsed = parseInt(match[1], 10);
      if (parsed > maxNum) maxNum = parsed;
    }
  });

  const nextNum = String(maxNum + 1).padStart(3, '0');
  return `${departmentPrefix}-${nextNum}`;
}

export function formatStatusLabel(status) {
  if (!status) return 'Unknown';
  return status.replace(/_/g, ' ');
}

export function getStatusBadgeClass(status) {
  const normalized = String(status || '').toUpperCase();
  switch (normalized) {
    case 'WAITING':
      return 'badge-waiting';
    case 'CALLED':
      return 'badge-called';
    case 'IN_CONSULTATION':
    case 'AVAILABLE':
    case 'ACTIVE':
    case 'CONFIRMED':
    case 'COMPLETED':
    case 'CHECKED_IN':
      return 'badge-in-consultation';
    case 'CANCELLED':
    case 'NO_SHOW':
    case 'INACTIVE':
    case 'UNAVAILABLE':
      return 'badge-cancelled';
    case 'SKIPPED':
    case 'PAUSED':
    case 'ON_BREAK':
      return 'badge-skipped';
    default:
      return 'badge-skipped';
  }
}

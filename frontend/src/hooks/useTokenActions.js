import { useCallback } from 'react';
import { useNotification } from '../context/NotificationContext';
import { formatDateTime } from '../utils/dateUtils';

export function useTokenActions() {
  const { showToast } = useNotification();

  const downloadToken = useCallback(
    (token, metrics = null) => {
      if (!token) return;
      const lines = [
        '============================================',
        '       SMARTQ CARE HOSPITAL - OPD TOKEN     ',
        '============================================',
        `Token Number   : ${token.tokenNumber}`,
        `Patient Name   : ${token.patientName}`,
        `Department     : ${token.departmentName}`,
        `Doctor         : ${token.doctorName}`,
        `Visit Type     : ${token.visitType || 'OPD'}`,
        `Status         : ${token.status}`,
        metrics?.position
          ? `Queue Position : #${metrics.position}`
          : null,
        metrics?.estimatedWaitMinutes !== undefined
          ? `Est. Wait Time : ~${metrics.estimatedWaitMinutes} Minutes (Estimate)`
          : null,
        token.isPriority
          ? `Priority       : YES (${token.priorityReason})`
          : null,
        `Issued At      : ${formatDateTime(token.createdAt)}`,
        '============================================',
        'Note: Waiting times are estimates based on  ',
        'current OPD consultation duration (10 mins).',
      ]
        .filter(Boolean)
        .join('\n');

      const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Token-${token.tokenNumber}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showToast({
        type: 'success',
        title: 'Token Downloaded',
        message: `Saved Token-${token.tokenNumber}.txt`,
      });
    },
    [showToast]
  );

  const printToken = useCallback(() => {
    window.print();
  }, []);

  return { downloadToken, printToken };
}

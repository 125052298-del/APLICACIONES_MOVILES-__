import React, { useState } from 'react';
import { Platform, Share } from 'react-native';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import ReportesScreen from '../screens/ReportesScreen';
import RoleGuard from '../components/RoleGuard';
import { useAuth } from '../contexts/AuthContext';
import { getAdminReport } from '../services/database';
import { ADMIN_ROLE } from '../utils/roles';

function toDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function defaultRange() {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - 29);
  return { fromDate: toDateInput(start), toDate: toDateInput(end) };
}

export default function ReportsRoute() {
  return (
    <RoleGuard allowedRoles={[ADMIN_ROLE]}>
      <ReportsContent />
    </RoleGuard>
  );
}

function ReportsContent() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { user } = useAuth();
  const [initialRange] = useState(defaultRange);
  const [module, setModule] = useState('Intercambios');
  const [fromDate, setFromDate] = useState(initialRange.fromDate);
  const [toDate, setToDate] = useState(initialRange.toDate);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function loadReport() {
    setLoading(true);
    setFeedback(null);
    try {
      setRows(await getAdminReport(db, user.id, module, fromDate, toDate));
    } catch (error) {
      setRows([]);
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  }

  function changeModule(nextModule) {
    setModule(nextModule);
    setRows([]);
    setFeedback(null);
  }

  function changeFromDate(value) {
    setFromDate(value);
    setRows([]);
    setFeedback(null);
  }

  function changeToDate(value) {
    setToDate(value);
    setRows([]);
    setFeedback(null);
  }

  async function exportReport() {
    if (!rows.length) return;
    const columns = Object.keys(rows[0]);
    const escapeCell = (value) => {
      const text = String(value ?? '');
      const safeText = /^[=+\-@]/.test(text) ? `'${text}` : text;
      return `"${safeText.replace(/"/g, '""')}"`;
    };
    const csv = [
      columns.map(escapeCell).join(','),
      ...rows.map((row) => columns.map((column) => escapeCell(row[column])).join(',')),
    ].join('\r\n');
    try {
      if (Platform.OS === 'web') {
        const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
        const url = globalThis.URL.createObjectURL(blob);
        const link = globalThis.document.createElement('a');
        link.href = url;
        link.download = `reporte-${module.toLowerCase().replace(/\s+/g, '-')}-${fromDate}-${toDate}.csv`;
        link.click();
        setTimeout(() => globalThis.URL.revokeObjectURL(url), 1000);
      } else {
        await Share.share({ title: 'Reporte CSV', message: csv });
      }
      setFeedback({ type: 'success', text: 'El reporte CSV está listo para guardar o compartir.' });
    } catch (error) {
      setFeedback({ type: 'error', text: `No se pudo exportar el reporte: ${error.message}` });
    }
  }

  return (
    <ReportesScreen
      module={module}
      fromDate={fromDate}
      toDate={toDate}
      rows={rows}
      loading={loading}
      feedback={feedback}
      onChangeModule={changeModule}
      onChangeFromDate={changeFromDate}
      onChangeToDate={changeToDate}
      onLoad={loadReport}
      onExport={exportReport}
      onBack={() => router.replace('/admin')}
    />
  );
}

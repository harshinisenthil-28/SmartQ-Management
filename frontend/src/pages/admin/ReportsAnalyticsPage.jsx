import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2, Clock, UserX, XCircle } from 'lucide-react';
import StatCard from '../../components/dashboard/StatCard';
import DataTable from '../../components/common/DataTable';
import { useHospital } from '../../context/HospitalContext';
import { CHART_COLORS, TOKEN_STATUS } from '../../utils/constants';
import { calculateDurationMinutes } from '../../utils/dateUtils';

export default function ReportsAnalyticsPage() {
  const {
    departments,
    doctors,
    tokens,
    historicalAnalytics,
    settings,
  } = useHospital();

  const summary = useMemo(() => {
    const completed = tokens.filter((t) => t.status === TOKEN_STATUS.COMPLETED);
    const cancelled = tokens.filter((t) => t.status === TOKEN_STATUS.CANCELLED).length;
    const noShow = tokens.filter((t) => t.status === TOKEN_STATUS.NO_SHOW).length;

    const durations = completed
      .map((t) => calculateDurationMinutes(t.consultationStartTime, t.consultationEndTime))
      .filter((d) => d !== null);
    const avgWait = durations.length
      ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)
      : settings.defaultConsultationMinutes;

    return {
      completedCount: completed.length,
      cancelled,
      noShow,
      avgWait,
    };
  }, [tokens, settings.defaultConsultationMinutes]);

  const deptVisits = useMemo(() => {
    return departments.map((dept) => {
      const deptToks = tokens.filter((t) => t.departmentId === dept.id);
      return {
        department: dept.name,
        total: deptToks.length,
        completed: deptToks.filter((t) => t.status === TOKEN_STATUS.COMPLETED).length,
        waiting: deptToks.filter((t) => t.status === TOKEN_STATUS.WAITING).length,
      };
    });
  }, [departments, tokens]);

  const doctorConsultations = useMemo(() => {
    return doctors.map((doc) => {
      const docToks = tokens.filter((t) => t.doctorId === doc.id);
      return {
        id: doc.id,
        doctorName: doc.name,
        departmentName: doc.departmentName,
        totalTokens: docToks.length,
        completed: docToks.filter((t) => t.status === TOKEN_STATUS.COMPLETED).length,
        waiting: docToks.filter((t) => t.status === TOKEN_STATUS.WAITING).length,
        cancelledOrNoShow: docToks.filter((t) =>
          [TOKEN_STATUS.CANCELLED, TOKEN_STATUS.NO_SHOW].includes(t.status)
        ).length,
      };
    });
  }, [doctors, tokens]);

  const docColumns = [
    { key: 'doctorName', header: 'Doctor', sortable: true },
    { key: 'departmentName', header: 'Department', sortable: true },
    { key: 'totalTokens', header: 'Total Tokens', sortable: true },
    { key: 'completed', header: 'Completed', sortable: true },
    { key: 'waiting', header: 'Waiting', sortable: true },
    { key: 'cancelledOrNoShow', header: 'Cancelled / No-Show', sortable: true },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">Reports & Analytics</h2>
          <p className="page-description">
            Comprehensive OPD registrations, department visits, doctor throughput, and token outcomes.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Completed Consultations"
          value={summary.completedCount}
          subtitle="Today's session"
          icon={CheckCircle2}
          accent="gold"
        />
        <StatCard
          title="Avg. Consultation Time"
          value={`${summary.avgWait} mins`}
          subtitle="Per patient session"
          icon={Clock}
        />
        <StatCard
          title="Cancelled Tokens"
          value={summary.cancelled}
          subtitle="Patient or desk cancelled"
          icon={XCircle}
          accent="gold"
        />
        <StatCard
          title="No-Show Statistics"
          value={summary.noShow}
          subtitle="Missed called turns"
          icon={UserX}
        />
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Monthly Patient Registrations</h3>
              <p className="card-subtitle">6-month hospital registration and consultation volume</p>
            </div>
          </div>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <AreaChart data={historicalAnalytics.monthlyRegistrations}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8DDC8" />
                <XAxis dataKey="month" stroke="#34445A" fontSize={12} />
                <YAxis stroke="#34445A" fontSize={12} />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="patients"
                  name="Registered Patients"
                  stroke={CHART_COLORS.navy}
                  fill="#142B4A33"
                />
                <Area
                  type="monotone"
                  dataKey="consultations"
                  name="Consultations"
                  stroke={CHART_COLORS.gold}
                  fill="#B99A7044"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Department-Wise Patient Visits</h3>
              <p className="card-subtitle">Total vs completed tokens by department</p>
            </div>
          </div>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={deptVisits} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8DDC8" />
                <XAxis
                  dataKey="department"
                  stroke="#34445A"
                  fontSize={10}
                  interval={0}
                  tickFormatter={(v) => {
                    const shortMap = {
                      'General Medicine': 'Gen. Med',
                      Cardiology: 'Cardio',
                      Orthopedics: 'Ortho',
                      Dermatology: 'Derm',
                      Pediatrics: 'Peds',
                    };
                    return shortMap[v] || v;
                  }}
                />
                <YAxis stroke="#34445A" fontSize={12} allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" name="Total Visits" fill={CHART_COLORS.navy} radius={[4, 4, 0, 0]} />
                <Bar dataKey="completed" name="Completed" fill={CHART_COLORS.gold} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Doctor-Wise Consultation Summary</h3>
            <p className="card-subtitle">Live token performance per consulting doctor</p>
          </div>
        </div>
        <DataTable columns={docColumns} data={doctorConsultations} pageSize={10} />
      </div>
    </div>
  );
}

import { useMemo } from 'react';
import {
  Activity,
  Building2,
  Calendar,
  Clock,
  Stethoscope,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import StatCard from '../../components/dashboard/StatCard';
import { useHospital } from '../../context/HospitalContext';
import { CHART_COLORS, TOKEN_STATUS } from '../../utils/constants';
import { getTodayISO } from '../../utils/dateUtils';

const PIE_COLORS = [
  CHART_COLORS.navy,
  CHART_COLORS.gold,
  CHART_COLORS.slate,
  CHART_COLORS.info,
  CHART_COLORS.beige,
  '#6E8299',
];

export default function AdminDashboard() {
  const {
    patients,
    doctors,
    departments,
    appointments,
    tokens,
    historicalAnalytics,
    settings,
  } = useHospital();
  const today = getTodayISO();

  const metrics = useMemo(() => {
    const todayApts = appointments.filter((a) => a.date === today).length;
    const activeTokens = tokens.filter(
      (t) =>
        t.sessionDate === today &&
        [TOKEN_STATUS.WAITING, TOKEN_STATUS.CALLED, TOKEN_STATUS.IN_CONSULTATION].includes(
          t.status
        )
    );
    const activeQueues = new Set(activeTokens.map((t) => t.doctorId)).size;
    const waitingCount = activeTokens.filter((t) => t.status === TOKEN_STATUS.WAITING).length;
    const avgWait = activeQueues
      ? Math.round((waitingCount / activeQueues) * settings.defaultConsultationMinutes)
      : 0;

    return {
      totalPatients: patients.length,
      totalDoctors: doctors.filter((d) => d.isActive).length,
      totalDepartments: departments.filter((d) => d.isActive).length,
      todayApts,
      activeQueues,
      avgWait,
    };
  }, [patients.length, doctors, departments, appointments, tokens, today, settings.defaultConsultationMinutes]);

  const deptDistribution = useMemo(() => {
    return departments
      .filter((d) => d.isActive)
      .map((dept) => ({
        name: dept.name,
        visits: tokens.filter((t) => t.departmentId === dept.id).length,
      }));
  }, [departments, tokens]);

  const appointmentStats = useMemo(() => {
    const counts = { CONFIRMED: 0, CHECKED_IN: 0, COMPLETED: 0, CANCELLED: 0 };
    appointments.forEach((a) => {
      if (counts[a.status] !== undefined) counts[a.status] += 1;
    });
    return Object.entries(counts).map(([status, count]) => ({
      status: status.replace('_', ' '),
      count,
    }));
  }, [appointments]);

  const queuePerformance = useMemo(() => {
    return doctors.slice(0, 6).map((doc) => {
      const docToks = tokens.filter((t) => t.doctorId === doc.id);
      return {
        doctor: doc.name.replace('Dr. ', ''),
        waiting: docToks.filter((t) => t.status === TOKEN_STATUS.WAITING).length,
        completed: docToks.filter((t) => t.status === TOKEN_STATUS.COMPLETED).length,
      };
    });
  }, [doctors, tokens]);

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">Hospital Admin Dashboard</h2>
          <p className="page-description">
            Real-time overview of hospital departments, doctors, queues, and OPD analytics.
          </p>
        </div>
      </div>

      {/* 6 Summary Cards */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        <StatCard title="Total Patients" value={metrics.totalPatients} icon={Users} accent="gold" />
        <StatCard title="Total Doctors" value={metrics.totalDoctors} icon={Stethoscope} />
        <StatCard title="Departments" value={metrics.totalDepartments} icon={Building2} accent="gold" />
        <StatCard title="Today's Appointments" value={metrics.todayApts} icon={Calendar} />
        <StatCard title="Active Queues" value={metrics.activeQueues} icon={Activity} accent="gold" />
        <StatCard
          title="Avg. Waiting Time"
          value={`${metrics.avgWait} mins`}
          subtitle="Estimated across active queues"
          icon={Clock}
        />
      </div>

      {/* Charts Grid 1 */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Daily Patient Registrations & Completed Consultations</h3>
              <p className="card-subtitle">7-day OPD registration vs completion trend</p>
            </div>
          </div>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={historicalAnalytics.dailyRegistrations}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8DDC8" />
                <XAxis dataKey="day" stroke="#34445A" fontSize={12} />
                <YAxis stroke="#34445A" fontSize={12} />
                <Tooltip />
                <Legend />
                <Bar dataKey="registrations" name="Registrations" fill={CHART_COLORS.navy} radius={[4, 4, 0, 0]} />
                <Bar dataKey="completed" name="Completed" fill={CHART_COLORS.gold} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Department-Wise Patient Distribution</h3>
              <p className="card-subtitle">Share of active & completed OPD tokens</p>
            </div>
          </div>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={deptDistribution}
                  dataKey="visits"
                  nameKey="name"
                  cx="50%"
                  cy="44%"
                  outerRadius={78}
                  paddingAngle={2}
                >
                  {deptDistribution.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={42} wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Grid 2 */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Appointment Statistics</h3>
              <p className="card-subtitle">Breakdown by current booking status</p>
            </div>
          </div>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer>
              <BarChart data={appointmentStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8DDC8" />
                <XAxis dataKey="status" stroke="#34445A" fontSize={11} interval={0} />
                <YAxis stroke="#34445A" fontSize={12} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" name="Appointments" fill={CHART_COLORS.slate} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Queue Performance by Doctor</h3>
              <p className="card-subtitle">Waiting vs completed consultations</p>
            </div>
          </div>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer>
              <LineChart data={queuePerformance} margin={{ top: 8, right: 24, left: 0, bottom: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8DDC8" />
                <XAxis
                  dataKey="doctor"
                  stroke="#34445A"
                  fontSize={10}
                  interval={0}
                  padding={{ left: 10, right: 14 }}
                  tickFormatter={(v) => v.split(' ')[0]}
                />
                <YAxis stroke="#34445A" fontSize={12} allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="waiting" name="Waiting" stroke={CHART_COLORS.gold} strokeWidth={2.5} />
                <Line type="monotone" dataKey="completed" name="Completed" stroke={CHART_COLORS.navy} strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

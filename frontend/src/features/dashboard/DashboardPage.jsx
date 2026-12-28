import { ArcElement, CategoryScale, Chart, Legend, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js';
import { Doughnut, Line, Pie } from 'react-chartjs-2';
import { citasApi, empresasApi, pacientesApi } from '../../shared/api/resources';
import ErrorAlert from '../../shared/components/ErrorAlert';
import { useResource } from '../../shared/hooks/useResource';
import { todayInBogota } from '../../shared/utils/dates';
import { buildDashboardStats, CHART_COLORS } from './dashboardStats';
import StatCard from './StatCard';

Chart.register(ArcElement, CategoryScale, Legend, LinearScale, LineElement, PointElement, Tooltip);

async function loadDashboard() {
  const [empresas, pacientes, citas] = await Promise.all([empresasApi.list(), pacientesApi.list(), citasApi.list()]);
  return buildDashboardStats({ empresas, pacientes, citas }, todayInBogota());
}

const pieData = ({ labels, values }) => ({ labels, datasets: [{ data: values, backgroundColor: CHART_COLORS }] });

const pieOptions = (duration) => ({
  animation: { animateRotate: true, animateScale: true, duration },
  plugins: { legend: { position: 'bottom' } },
});

const lineOptions = {
  maintainAspectRatio: false,
  plugins: { legend: { position: 'top' } },
  scales: { y: { beginAtZero: true } },
};

function ChartBox({ title, delay, children }) {
  return (
    <div className="col-12 col-md-6 col-xl-4">
      <div className={`chart-box chart-left chart-delay-${delay}`}>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data: stats, error } = useResource(loadDashboard);

  if (!stats) {
    return (
      <section className="dashboard-page">
        <ErrorAlert error={error} />
      </section>
    );
  }

  const { totals, byExam, byEps, byAge, byHour } = stats;
  const hourData = {
    labels: byHour.labels,
    datasets: byHour.datasets.map((dataset, index) => {
      const color = CHART_COLORS[index % CHART_COLORS.length];
      return { label: dataset.label, data: dataset.values, borderColor: color, backgroundColor: color, tension: 0.4 };
    }),
  };

  return (
    <section className="dashboard-page">
      <div className="row g-3">
        <StatCard label="Pacientes" value={totals.pacientes} icon="bi-person" variant="icon-pacientes" delay={1} />
        <StatCard label="Citas" value={totals.citas} icon="bi-clock-history" variant="icon-citas" delay={2} />
        <StatCard label="Empresas" value={totals.empresas} icon="bi-building" variant="icon-empresas" delay={3} />
        <StatCard label="Citas Hoy" value={totals.citasHoy} icon="bi-calendar-check" variant="icon-hoy" delay={4} />
      </div>

      <div className="row mt-4">
        <ChartBox title="Citas por Tipo de Examen" delay={1}>
          <Pie data={pieData(byExam)} options={pieOptions(1500)} aria-label="Citas por tipo de examen" role="img" />
        </ChartBox>
        <ChartBox title="Pacientes por EPS" delay={2}>
          <Doughnut data={pieData(byEps)} options={pieOptions(1750)} aria-label="Pacientes por EPS" role="img" />
        </ChartBox>
        <ChartBox title="Pacientes por Edad" delay={3}>
          <Pie data={pieData(byAge)} options={pieOptions(2000)} aria-label="Pacientes por edad" role="img" />
        </ChartBox>
      </div>

      <div className="chart-box chart-bottom">
        <h2>Horas con Más Citas por Tipo de Examen</h2>
        <div className="timeline">
          <Line data={hourData} options={lineOptions} aria-label="Citas por hora y tipo de examen" role="img" />
        </div>
      </div>
    </section>
  );
}

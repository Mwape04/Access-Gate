import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line, Pie } from 'react-chartjs-2';

// Register required components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const ChartsSection = ({ logs }) => {
  // Safeguard
  if (!logs || logs.length === 0) {
    return (
      <div style={styles.container}>
        <p style={styles.emptyText}>No logs available to display charts.</p>
      </div>
    );
  }

  // Helper: Format time to hour (for last 24h chart)
  const getHour = (date) => {
    return new Date(date).getHours();
  };

  // Last 24 hours: group by hour
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const connectionsByHour = hours.map(hour => {
    return logs.filter(log => getHour(log.createdAt) === hour).length;
  });

  // Success vs Failed
  const successful = logs.filter(log => log.status === 'success').length;
  const failed = logs.filter(log => log.status === 'failed').length;

  // Top Networks
  const networkCounts = logs.reduce((acc, log) => {
    acc[log.network] = (acc[log.network] || 0) + 1;
    return acc;
  }, {});

  const topNetworks = Object.keys(networkCounts)
    .sort((a, b) => networkCounts[b] - networkCounts[a])
    .slice(0, 5);

  const topNetworkData = topNetworks.map(net => networkCounts[net]);

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>📊 Analytics</h2>

      {/* Grid Layout for Charts */}
      <div style={styles.grid}>
        {/* Line Chart */}
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Connections (Last 24h)</h3>
          <div style={styles.chartWrapper}>
            <Line
              data={{
                labels: hours.map(h => `${h}:00`),
                datasets: [
                  {
                    label: 'Attempts',
                    data: connectionsByHour,
                    borderColor: '#17a2b8',
                    backgroundColor: 'rgba(23, 162, 184, 0.1)',
                    tension: 0.3,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false, // ← This lets us control height
                plugins: { legend: { position: 'top' } },
                scales: {
                  x: { ticks: { autoSkip: true, maxTicksLimit: 6 } },
                  y: { beginAtZero: true }
                }
              }}
            />
          </div>
        </div>

        {/* Pie Chart */}
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Success vs Failed</h3>
          <div style={styles.chartWrapper}>
            <Pie
              data={{
                labels: ['Success', 'Failed'],
                datasets: [
                  {
                    data: [successful, failed],
                    backgroundColor: ['#28a745', '#dc3545'],
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
              }}
            />
          </div>
        </div>

        {/* Bar Chart */}
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Top Networks</h3>
          <div style={styles.chartWrapper}>
            <Bar
              data={{
                labels: topNetworks,
                datasets: [
                  {
                    label: 'Attempts',
                    data: topNetworkData,
                    backgroundColor: 'rgba(108, 117, 125, 0.6)',
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  x: { ticks: { autoSkip: true } },
                  y: { beginAtZero: true }
                }
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// ✅ Improved Styles (Smaller, Responsive)
const styles = {
  container: {
    marginTop: '2rem',
    padding: '1.5rem',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  heading: {
    textAlign: 'center',
    color: '#333',
    marginBottom: '1.5rem',
    fontSize: '1.5rem',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '1.5rem',
  },
  chartCard: {
    backgroundColor: '#f9f9f9',
    padding: '1rem',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  chartTitle: {
    margin: '0 0 0.5rem 0',
    fontSize: '1rem',
    color: '#333',
    textAlign: 'center',
  },
  chartWrapper: {
    height: '200px', // ← Controls chart size
    position: 'relative',
  },
};

export default ChartsSection;
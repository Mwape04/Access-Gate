import React from 'react';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';

// Register required components
ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const ChartsSection = ({ logs }) => {
  // Prepare data
  const networks = {};
  const statuses = { success: 0, failed: 0 };

  logs.forEach(log => {
    networks[log.network] = (networks[log.network] || 0) + 1;
    if (log.status === 'success') statuses.success++;
    else statuses.failed++;
  });

  const barData = {
    labels: Object.keys(networks),
    datasets: [
      {
        label: 'Connections per Network',
        data: Object.values(networks),
        backgroundColor: 'rgba(53, 162, 235, 0.6)',
        borderColor: 'rgba(53, 162, 235, 1)',
        borderWidth: 1,
      },
    ],
  };

  const pieData = {
    labels: ['Success', 'Failed'],
    datasets: [
      {
        data: [statuses.success, statuses.failed],
        backgroundColor: ['rgba(75, 192, 192, 0.6)', 'rgba(255, 99, 132, 0.6)'],
        borderColor: ['rgba(75, 192, 192, 1)', 'rgba(255, 99, 132, 1)'],
        borderWidth: 1,
      },
    ],
  };

  // Chart options (with better responsiveness)
  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false, // Allows height control
    plugins: {
      legend: {
        position: 'top',
      },
      tooltip: {
        enabled: true,
      },
    },
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>📊 Analytics</h2>

      {/* Bar Chart */}
      <div style={styles.chart}>
        <h3 style={styles.chartTitle}>Connections by Network</h3>
        <div style={styles.chartWrapper}>
          <Bar data={barData} options={commonOptions} />
        </div>
      </div>

      {/* Pie Chart */}
      <div style={styles.chart}>
        <h3 style={styles.chartTitle}>Status Distribution</h3>
        <div style={styles.chartWrapper}>
          <Pie data={pieData} options={commonOptions} />
        </div>
      </div>
    </div>
  );
};

// ✅ Styles: Controlled height, clean spacing
const styles = {
  container: {
    marginTop: '2rem',
    padding: '1.5rem',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
  },
  title: {
    textAlign: 'center',
    marginBottom: '1.5rem',
    color: '#333',
    fontSize: '1.5rem',
  },
  chartTitle: {
    margin: '0 0 0.5rem 0',
    fontSize: '1.1rem',
    color: '#333',
  },
  chart: {
    marginBottom: '2rem',
    height: '200px', // ✅ Perfect height — not too big, not too small
  },
  chartWrapper: {
    width: '100%',
    height: '160px', // ✅ Inner wrapper for chart content
    display: 'flex',
    alignItems: 'center',
  },
};

export default ChartsSection;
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

  // Bright color palette
  const barData = {
    labels: Object.keys(networks),
    datasets: [
      {
        label: 'Connections per Network',
        data: Object.values(networks),
        backgroundColor: [
          'rgba(75, 192, 192, 0.8)',   // Teal
          'rgba(255, 159, 64, 0.8)',   // Orange
          'rgba(153, 102, 255, 0.8)',  // Purple
          'rgba(255, 99, 132, 0.8)',   // Pink/Red
          'rgba(54, 162, 235, 0.8)',   // Blue
          'rgba(255, 205, 86, 0.8)'    // Yellow
        ],
        borderColor: 'white',
        borderWidth: 2,
      },
    ],
  };

  const pieData = {
    labels: ['Successful', 'Failed'],
    datasets: [
      {
        data: [statuses.success, statuses.failed],
        backgroundColor: [
          'rgba(75, 192, 192, 0.9)',
          'rgba(255, 99, 132, 0.9)'
        ],
        borderColor: 'white',
        borderWidth: 2,
      },
    ],
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>📊 Analytics</h2>

      {/* Bar Chart */}
      <div style={styles.chart}>
        <h3 style={styles.chartTitle}>Connections by Network</h3>
        <div style={styles.chartWrapper}>
          <Bar
            data={barData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: 'top',
                  labels: { color: '#2b2d42', font: { weight: 'bold' } }
                },
                tooltip: {
                  backgroundColor: 'rgba(0,0,0,0.8)',
                  titleColor: 'white',
                  bodyColor: 'white'
                }
              },
              scales: {
                x: { ticks: { color: '#2b2d42' }, grid: { display: false } },
                y: { ticks: { color: '#2b2d42' }, beginAtZero: true }
              }
            }}
          />
        </div>
      </div>

      {/* Pie Chart */}
      <div style={styles.chart}>
        <h3 style={styles.chartTitle}>Status Distribution</h3>
        <div style={styles.chartWrapper}>
          <Pie
            data={pieData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: 'top',
                  labels: { color: '#2b2d42', font: { weight: 'bold' } }
                },
                tooltip: {
                  backgroundColor: 'rgba(0,0,0,0.8)',
                  titleColor: 'white',
                  bodyColor: 'white'
                }
              }
            }}
          />
        </div>
      </div>
    </div>
  );
};

// ✅ Fully Responsive Styles
const styles = {
  container: {
    marginTop: '2rem',
    padding: '1.5rem',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  title: {
    textAlign: 'center',
    marginBottom: '1.5rem',
    color: '#2b2d42',
    fontSize: '1.5rem',
    fontWeight: '600',
  },
  chartTitle: {
    margin: '0 0 0.5rem 0',
    fontSize: '1.1rem',
    color: '#2b2d42',
    fontWeight: '500',
  },
  chart: {
    marginBottom: '2rem',
    width: '100%',
    height: '250px', // Total container height
  },
  chartWrapper: {
    width: '100%',
    height: 'calc(100% - 30px)', // Leave space for title
    display: 'flex',
    alignItems: 'center',
  },
};

export default ChartsSection;
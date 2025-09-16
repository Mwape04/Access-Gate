import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  addNetwork,
  deleteNetwork,
  fetchConnectionLogs,
  fetchNetworks,
} from './api';
import ChartsSection from './components/ChartsSection';

const AdminDashboard = ({ wifiNetworks, setWifiNetworks }) => {
  const navigate = useNavigate();
  const [connectionLogs, setConnectionLogs] = useState([]);
  const [newWifi, setNewWifi] = useState({
    name: "",
    password: "",
    departmentDomain: ""
  });
  const [stats, setStats] = useState({
    totalConnections: 0,
    successful: 0,
    failed: 0,
  });
  const [isLoading, setIsLoading] = useState({
    add: false,
    delete: false,
    logs: false,
  });
  const [notification, setNotification] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Recalculate stats
  useEffect(() => {
    const successful = connectionLogs.filter(log => log.status === 'success').length;
    const failed = connectionLogs.filter(log => log.status === 'failed').length;
    setStats({ totalConnections: connectionLogs.length, successful, failed });
  }, [connectionLogs]);

  // Fetch networks
  useEffect(() => {
    const loadNetworks = async () => {
      try {
        const networks = await fetchNetworks();
        setWifiNetworks(networks);
      } catch (error) {
        setNotification({ type: 'error', message: 'Failed to load networks' });
        setTimeout(() => setNotification(null), 5000);
      }
    };
    loadNetworks();
  }, [setWifiNetworks]);

  // Auto-refresh logs every 3 seconds
  useEffect(() => {
    const loadLogs = async () => {
      if (isLoading.logs) return;
      setIsLoading(prev => ({ ...prev, logs: true }));
      try {
        const logs = await fetchConnectionLogs();
        console.log("✅ Admin: Fetched logs:", logs);
        setConnectionLogs([...logs]);
      } catch (error) {
        console.error("❌ Admin: Failed to load logs", error);
        setNotification({ type: 'error', message: 'Failed to load logs' });
        setTimeout(() => setNotification(null), 5000);
      } finally {
        setIsLoading(prev => ({ ...prev, logs: false }));
      }
    };

    loadLogs();
    const interval = setInterval(loadLogs, 3000);
    return () => clearInterval(interval); // eslint-disable-next-line
  }, []);

  // Add Wi-Fi network
  const handleAddWifi = async (e) => {
    e.preventDefault();
    const { name, password, departmentDomain } = newWifi;
    if (!name || !password || !departmentDomain) {
      setNotification({ type: 'error', message: 'All fields required' });
      setTimeout(() => setNotification(null), 5000);
      return;
    }

    setIsLoading(prev => ({ ...prev, add: true }));
    try {
      const addedNetwork = await addNetwork({
        name: name.trim(),
        password: password.trim(),
        departmentDomain: departmentDomain.trim().toLowerCase()
      });
      setWifiNetworks([...wifiNetworks, addedNetwork]);
      setNewWifi({ name: "", password: "", departmentDomain: "" });
      
      setNotification({ type: 'success', message: 'Network added successfully!' });
      setTimeout(() => setNotification(null), 5000);
    } catch (error) {
      setNotification({ type: 'error', message: 'Failed to add network' });
      setTimeout(() => setNotification(null), 5000);
    } finally {
      setIsLoading(prev => ({ ...prev, add: false }));
    }
  };

  // Delete Wi-Fi network
  const handleDeleteWifi = async (id) => {
    setIsLoading(prev => ({ ...prev, delete: true }));
    try {
      await deleteNetwork(id);
      setWifiNetworks(wifiNetworks.filter(wifi => wifi._id !== id));
      
      setNotification({ type: 'success', message: 'Network deleted successfully!' });
      setTimeout(() => setNotification(null), 5000);
    } catch (error) {
      setNotification({ type: 'error', message: 'Failed to delete network' });
      setTimeout(() => setNotification(null), 5000);
    } finally {
      setIsLoading(prev => ({ ...prev, delete: false }));
    }
  };

  // Test connection
  const handleTestConnection = async (networkId) => {
    const network = wifiNetworks.find(n => n._id === networkId);
    if (!network || !network.departmentDomain) return;

    try {
      const testEmail = `test@${network.departmentDomain}`;
      await fetch('http://localhost:5000/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ network: network.name, userEmail: testEmail })
      });

      const updatedLogs = await fetchConnectionLogs();
      setConnectionLogs([...updatedLogs]);
    } catch (error) {
      console.error("Failed to test connection:", error);
    }
  };

  // Logout
  const handleLogout = () => navigate("/");

  // Notification Component (Auto-dismiss after 5s)
  const NotificationComponent = () => {
    if (!notification) return null;
    return (
      <div style={{
        position: 'fixed',
        top: 20,
        right: 20,
        padding: '10px 20px',
        backgroundColor: notification.type === 'success' ? '#4CAF50' : '#F44336',
        color: 'white',
        borderRadius: '4px',
        zIndex: 1000,
        boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
        animation: 'fadeInOut 5.5s forwards'
      }}>
        {notification.message}
      </div>
    );
  };

  // Inject fade-in-out animation
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fadeInOut {
        0% { opacity: 0; transform: translateY(-10px); }
        10% { opacity: 1; transform: translateY(0); }
        90% { opacity: 1; }
        100% { opacity: 0; transform: translateY(-10px); }
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  // Filter logs based on search term
  const filteredLogs = searchTerm
    ? connectionLogs.filter(log =>
        log.userEmail.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : connectionLogs;

  return (
    <>
      {/* Inject CSS Animation */}
      <style jsx>{`
        @keyframes fadeInOut {
          0% { opacity: 0; transform: translateY(-10px); }
          10% { opacity: 1; transform: translateY(0); }
          90% { opacity: 1; }
          100% { opacity: 0; transform: translateY(-10px); }
        }
      `}</style>

      {/* Notifications */}
      <NotificationComponent />

      <div style={styles.container}>
        <div style={styles.header}>
          <h1>Wi-Fi Access Control Dashboard</h1>
          <button onClick={handleLogout} style={styles.logoutButton}>
            Logout
          </button>
        </div>

        <div style={styles.content}>
          {/* Statistics */}
          <div style={styles.statsContainer}>
            <div style={styles.statCard}>
              <h3>Total Connections</h3>
              <p style={styles.statNumber}>{stats.totalConnections}</p>
            </div>
            <div style={{ ...styles.statCard, backgroundColor: '#e6f7ee' }}>
              <h3>Successful</h3>
              <p style={{ ...styles.statNumber, color: '#28a745' }}>{stats.successful}</p>
            </div>
            <div style={{ ...styles.statCard, backgroundColor: '#fce8e8' }}>
              <h3>Failed</h3>
              <p style={{ ...styles.statNumber, color: '#dc3545' }}>{stats.failed}</p>
            </div>
          </div>

          {/* Wi-Fi Networks */}
          <div style={styles.section}>
            <h2>Wi-Fi Networks</h2>
            <form onSubmit={handleAddWifi} style={styles.form}>
              <input
                type="text"
                placeholder="Network name"
                value={newWifi.name}
                onChange={(e) => setNewWifi({ ...newWifi, name: e.target.value })}
                style={styles.input}
                required
                disabled={isLoading.add}
              />
              <input
                type="password"
                placeholder="Password"
                value={newWifi.password}
                onChange={(e) => setNewWifi({ ...newWifi, password: e.target.value })}
                style={styles.input}
                required
                disabled={isLoading.add}
              />
              <input
                type="text"
                placeholder="Department domain (e.g. cs.unza.zm)"
                value={newWifi.departmentDomain}
                onChange={(e) => setNewWifi({ ...newWifi, departmentDomain: e.target.value })}
                style={styles.input}
                required
                disabled={isLoading.add}
              />
              <button
                type="submit"
                style={styles.addButton}
                disabled={isLoading.add}
              >
                {isLoading.add ? 'Adding...' : 'Add Network'}
              </button>
            </form>

            <ul style={styles.list}>
              {wifiNetworks.map((wifi) => (
                <li key={wifi._id} style={styles.listItem}>
                  <div>
                    <strong>{wifi.name}</strong>
                    <span style={styles.passwordHint}>
                      Password: {wifi.password.replace(/./g, '•')}
                    </span>
                    <br />
                    <small style={{ color: '#666' }}>
                      Department: <strong>{wifi.departmentDomain || 'Not set'}</strong>
                    </small>
                  </div>
                  <div>
                    <button
                      onClick={() => handleTestConnection(wifi._id)}
                      style={{ ...styles.testButton, marginRight: '10px' }}
                    >
                      Test Connection
                    </button>
                    <button
                      onClick={() => handleDeleteWifi(wifi._id)}
                      style={styles.deleteButton}
                      disabled={isLoading.delete}
                    >
                      {isLoading.delete ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Access Policy */}
          <div style={styles.section}>
            <h2>🔐 Access Policy</h2>
            <p>
              Users can connect to a Wi-Fi network if their email matches the department domain.
            </p>
            <ul style={styles.list}>
              <li style={styles.listItem}>✅ <strong>@cs.unza.zm</strong> → CS Wi-Fi</li>
              <li style={styles.listItem}>✅ <strong>@eng.unza.zm</strong> → Engineering Wi-Fi</li>
              <li style={styles.listItem}>✅ <strong>@hss.unza.zm</strong> → Humanities Wi-Fi</li>
              <li style={styles.listItem}>❌ <strong>@gmail.com</strong> → Blocked</li>
            </ul>
          </div>

          {/* Connection Logs */}
          <div style={styles.section}>
            <h2>Connection Logs</h2>

            {/* Search Bar */}
            <input
              type="text"
              placeholder="🔍 Search by email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                padding: '0.75rem',
                fontSize: '1rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                width: '100%',
                marginBottom: '1rem'
              }}
            />

            <div style={styles.logsContainer}>
              {isLoading.logs ? (
                <p>🔄 Loading logs...</p>
              ) : filteredLogs.length > 0 ? (
                <table style={styles.logsTable}>
                  <thead>
                    <tr>
                      <th>Wi-Fi</th>
                      <th>Email</th>
                      <th>Time</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLogs.map((log, index) => {
                      const now = Date.now();
                      const logTime = new Date(log.createdAt).getTime();
                      const diffInMinutes = Math.floor((now - logTime) / 60000);
                      let timeAgo;
                      if (diffInMinutes < 1) timeAgo = 'Just now';
                      else if (diffInMinutes === 1) timeAgo = '1 min ago';
                      else timeAgo = `${diffInMinutes} mins ago`;

                      return (
                        <tr key={index}>
                          <td>{log.network}</td>
                          <td>{log.userEmail}</td>
                          <td>
                            <div>{new Date(log.createdAt).toLocaleString()}</div>
                            <small style={{ color: '#666' }}>{timeAgo}</small>
                          </td>
                          <td>
                            <span style={{
                              color: log.status === 'success' ? 'green' : 'red',
                              fontWeight: 'bold'
                            }}>
                              {log.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : (
                <p>No matching logs found</p>
              )}
            </div>

            {/* CSV Export */}
            <button
              onClick={() => {
                const headers = ['Wi-Fi', 'Email', 'Time', 'Status'];
                const csvContent = [
                  headers.join(','),
                  ...connectionLogs.map(log => {
                    const time = new Date(log.createdAt).toLocaleString();
                    return [
                      `"${log.network}"`,
                      `"${log.userEmail}"`,
                      `"${time}"`,
                      `"${log.status}"`
                    ].join(',');
                  })
                ].join('\n');

                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.setAttribute('download', `access-logs-${new Date().toISOString().split('T')[0]}.csv`);
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
              }}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                marginTop: '1rem',
                fontSize: '0.9rem'
              }}
            >
              📥 Export Logs as CSV
            </button>

            {/* Clear All Logs */}
            <button
              onClick={async () => {
                if (window.confirm("Are you sure you want to clear all logs?")) {
                  try {
                    const res = await fetch('http://localhost:5000/api/logs/clear', { method: 'DELETE' });
                    const data = await res.json();
                    setNotification({ type: 'success', message: data.message });
                    setTimeout(() => setNotification(null), 5000);
                    setConnectionLogs([]); // Clear UI
                  } catch (err) {
                    setNotification({ type: 'error', message: 'Failed to clear logs' });
                    setTimeout(() => setNotification(null), 5000);
                  }
                }
              }}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                marginTop: '1rem'
              }}
            >
              Clear All Logs
            </button>
          </div>

          {/* Charts */}
          <ChartsSection logs={filteredLogs} />
        </div>
      </div>
    </>
  );
};

// Styles
const styles = {
  container: { minHeight: "100vh", backgroundColor: "#f8f9fa", fontFamily: "Arial, sans-serif" },
  header: { backgroundColor: "#343a40", color: "white", padding: "1rem 2rem", display: "flex", justifyContent: "space-between", alignItems: "center" },
  logoutButton: { padding: "0.5rem 1rem", backgroundColor: "#dc3545", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" },
  content: { padding: "2rem", maxWidth: "1200px", margin: "0 auto" },
  statsContainer: { display: "flex", gap: "1rem", marginBottom: "2rem" },
  statCard: { flex: 1, backgroundColor: "#f1f1f1", padding: "1.5rem", borderRadius: "8px", textAlign: "center", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" },
  statNumber: { fontSize: "2rem", fontWeight: "bold", margin: "0.5rem 0 0" },
  section: { backgroundColor: "white", padding: "1.5rem", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,0.1)", marginBottom: "2rem" },
  form: { display: "flex", gap: "1rem", marginBottom: "1rem" },
  input: { flex: 1, padding: "0.75rem", border: "1px solid #ddd", borderRadius: "4px", fontSize: "1rem" },
  addButton: { padding: "0.75rem 1.5rem", backgroundColor: "#28a745", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" },
  testButton: { padding: "0.5rem 1rem", backgroundColor: "#17a2b8", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" },
  list: { listStyle: "none", padding: 0, margin: 0 },
  listItem: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem", borderBottom: "1px solid #eee" },
  passwordHint: { color: "#666", fontSize: "0.9rem", marginLeft: "1rem" },
  deleteButton: { padding: "0.5rem 1rem", backgroundColor: "#dc3545", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" },
  logsContainer: { overflowX: "auto" },
  logsTable: { width: "100%", borderCollapse: "collapse" },
};

export default AdminDashboard;
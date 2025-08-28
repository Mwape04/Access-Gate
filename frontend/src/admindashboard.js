import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  addNetwork,
  deleteNetwork,
  fetchConnectionLogs,
  logConnectionAttempt,
  fetchNetworks,
  getAuthorizedUsers,
  addAuthorizedUser,
  deleteAuthorizedUser,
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
  const [authorizedUsers, setAuthorizedUsers] = useState([]);
  const [newUserEmail, setNewUserEmail] = useState("");
  const [isLoading, setIsLoading] = useState({
    add: false,
    delete: false,
    logs: false,
  });
  const [notification, setNotification] = useState(null);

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
      }
    };
    loadNetworks();
  }, [setWifiNetworks]);

  // Auto-refresh logs
  useEffect(() => {
    const loadLogs = async () => {
      if (isLoading.logs) return;
      setIsLoading(prev => ({ ...prev, logs: true }));
      try {
        const logs = await fetchConnectionLogs();
        setConnectionLogs(logs);
      } catch (error) {
        setNotification({ type: 'error', message: 'Failed to load logs' });
      } finally {
        setIsLoading(prev => ({ ...prev, logs: false }));
      }
    };

    loadLogs();
    const interval = setInterval(loadLogs, 3000);
    return () => clearInterval(interval);
  }, []);

  // Fetch authorized users
  useEffect(() => {
    const loadAuthorizedUsers = async () => {
      try {
        const users = await getAuthorizedUsers();
        setAuthorizedUsers(users);
      } catch (error) {
        setNotification({ type: 'error', message: 'Failed to load authorized users' });
      }
    };
    loadAuthorizedUsers();
  }, []);

  // Add Wi-Fi network
  const handleAddWifi = async (e) => {
    e.preventDefault();
    const { name, password, departmentDomain } = newWifi;
    if (!name || !password || !departmentDomain) {
      setNotification({ type: 'error', message: 'All fields required' });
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
    } catch (error) {
      setNotification({ type: 'error', message: 'Failed to add network' });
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
    } catch (error) {
      setNotification({ type: 'error', message: 'Failed to delete network' });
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
      setConnectionLogs(updatedLogs);
    } catch (error) {
      console.error("Failed to test connection:", error);
    }
  };

  // Add authorized user
  const handleAddUser = async (e) => {
    e.preventDefault();
    if (newUserEmail && !authorizedUsers.some(user => user.email === newUserEmail)) {
      setIsLoading(prev => ({ ...prev, add: true }));
      try {
        const addedUser = await addAuthorizedUser({ email: newUserEmail });
        setAuthorizedUsers([...authorizedUsers, addedUser]);
        setNewUserEmail("");
        setNotification({ type: 'success', message: 'User added successfully!' });
      } catch (error) {
        setNotification({ type: 'error', message: 'Failed to add user' });
      } finally {
        setIsLoading(prev => ({ ...prev, add: false }));
      }
    }
  };

  // Remove authorized user
  const handleDeleteUser = async (id) => {
    setIsLoading(prev => ({ ...prev, delete: true }));
    try {
      await deleteAuthorizedUser(id);
      setAuthorizedUsers(prev => prev.filter(user => user._id !== id));
      setNotification({ type: 'success', message: 'User removed successfully!' });
    } catch (error) {
      setNotification({ type: 'error', message: 'Failed to remove user' });
    } finally {
      setIsLoading(prev => ({ ...prev, delete: false }));
    }
  };

  // Logout
  const handleLogout = () => navigate("/");

  // Notification Component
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
      }}>
        {notification.message}
      </div>
    );
  };

  return (
    <div style={styles.container}>
      <NotificationComponent />
      <div style={styles.header}>
        <h1>Wi-Fi Access Control Dashboard</h1>
        <button onClick={handleLogout} style={styles.logoutButton}>Logout</button>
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

        {/* Authorized Users */}
        <div style={styles.section}>
          <h2>🔐 Authorized Users</h2>
          <p>Only these emails can access the Wi-Fi:</p>
          <form onSubmit={handleAddUser} style={styles.form}>
            <input
              type="email"
              placeholder="Add authorized email"
              value={newUserEmail}
              onChange={(e) => setNewUserEmail(e.target.value)}
              style={styles.input}
              required
            />
            <button
              type="submit"
              style={styles.addButton}
              disabled={isLoading.add}
            >
              {isLoading.add ? 'Adding...' : 'Add User'}
            </button>
          </form>

          <ul style={styles.list}>
            {authorizedUsers.map((user) => (
              <li key={user._id} style={styles.listItem}>
                <span>{user.email}</span>
                <button
                  onClick={() => handleDeleteUser(user._id)}
                  style={styles.deleteButton}
                  disabled={isLoading.delete}
                >
                  {isLoading.delete ? 'Removing...' : 'Remove'}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Connection Logs */}
        <div style={styles.section}>
          <h2>Connection Logs</h2>
          <div style={styles.logsContainer}>
            {isLoading.logs ? (
              <p>🔄 Loading logs...</p>
            ) : connectionLogs.length > 0 ? (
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
                  {connectionLogs.map((log, index) => (
                    <tr key={index}>
                      <td>{log.network}</td>
                      <td>{log.userEmail}</td>
                      <td>{new Date(log.createdAt).toLocaleString()}</td>
                      <td>
                        <span style={{
                          color: log.status === 'success' ? 'green' : 'red',
                          fontWeight: 'bold'
                        }}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>No connection logs available</p>
            )}
          </div>

          {/* ✅ Clear All Logs Button */}
          <button
            onClick={async () => {
              if (window.confirm("Are you sure you want to clear all logs?")) {
                try {
                  const res = await fetch('http://localhost:5000/api/logs/clear', {
                    method: 'DELETE'
                  });
                  const data = await res.json();
                  setNotification({ type: 'success', message: data.message });
                  setConnectionLogs([]); // Clear UI
                } catch (err) {
                  setNotification({ type: 'error', message: 'Failed to clear logs' });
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
        <ChartsSection logs={connectionLogs} />
      </div>
    </div>
  );
};

// Styles (unchanged)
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
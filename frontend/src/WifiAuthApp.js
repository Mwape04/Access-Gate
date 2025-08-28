import React, { useState } from "react";
import { fetchConnectionLogs } from './api'; // We keep this for refresh

const WifiAuthApp = ({ wifiNetworks, handleAdminAccess, setConnectionLogs }) => {
  const [step, setStep] = useState("wifiList");
  const [selectedWifi, setSelectedWifi] = useState(null);
  const [passwordInput, setPasswordInput] = useState("");
  const [emailInput, setEmailInput] = useState("");

  // Handle connecting to a Wi-Fi network
  const handleConnect = (wifi) => {
    if (!wifi.departmentDomain) {
      alert(`❌ This network is misconfigured. Contact admin.`);
      return;
    }
    setSelectedWifi(wifi);
    setStep("password");
  };

  // Step 1: Enter Wi-Fi password
  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    
    if (!selectedWifi) {
      alert("No network selected.");
      return;
    }

    if (passwordInput === selectedWifi.password) {
      setStep("email");
    } else {
      alert("❌ Incorrect password. Please try again.");
    }
    setPasswordInput("");
  };

  // Step 2: Enter email and verify with backend
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    const email = emailInput.trim();

    if (!email) {
      alert("Please enter your email.");
      return;
    }

    const domain = email.split('@')[1]?.toLowerCase();
    const expectedDomain = selectedWifi.departmentDomain;

    if (!domain || domain !== expectedDomain) {
      alert(`❌ Access denied: You must use a @${expectedDomain} email to connect.`);
      setEmailInput("");
      return;
    }

    try {
      // ✅ Send to backend
      const response = await fetch('http://localhost:5000/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          network: selectedWifi.name,
          userEmail: email
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(`✅ Welcome! Connected to ${selectedWifi.name}`);
        setStep("result");
      } else {
        alert(`❌ ${data.message || 'Access denied'}`);
      }

      // ✅ Refresh logs — this ensures admin sees the new log
      const logs = await fetchConnectionLogs();
      if (typeof setConnectionLogs === 'function') {
        setConnectionLogs(logs); // Update admin dashboard
      }

    } catch (err) {
      console.error("Connection error:", err);
      alert('❌ Connection failed. Please try again.');
    }

    setEmailInput("");
  };

  const handleTryAgain = () => {
    setStep("wifiList");
    setSelectedWifi(null);
  };

  return (
    <div style={styles.container}>
      {step === "wifiList" && (
        <div style={styles.card}>
          <h2>📶 Available Wi-Fi Networks</h2>
          <ul style={styles.list}>
            {wifiNetworks.map((wifi) => (
              <li key={wifi._id} style={styles.item}>
                <div>
                  <strong>{wifi.name}</strong>
                  <br />
                  <small style={{ color: '#666' }}>
                    Domain: <strong>{wifi.departmentDomain || 'Not set'}</strong>
                  </small>
                </div>
                <button 
                  onClick={() => handleConnect(wifi)} 
                  style={styles.button}
                >
                  Connect
                </button>
              </li>
            ))}
          </ul>
          <button 
            onClick={handleAdminAccess}
            style={{ ...styles.button, backgroundColor: "#6c757d", marginTop: "1rem" }}
          >
            Admin Access
          </button>
        </div>
      )}

      {step === "password" && selectedWifi && (
        <div style={styles.card}>
          <h2>🔒 Enter Password for: {selectedWifi.name}</h2>
          <form onSubmit={handlePasswordSubmit} style={styles.form}>
            <input
              type="password"
              placeholder="Enter network password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              required
              style={styles.input}
            />
            <button type="submit" style={styles.button}>
              Next
            </button>
          </form>
        </div>
      )}

      {step === "email" && selectedWifi && (
        <div style={styles.card}>
          <h2>📧 Verify Your Email</h2>
          <p>This network requires a <strong>@{selectedWifi.departmentDomain}</strong> email</p>
          <form onSubmit={handleEmailSubmit} style={styles.form}>
            <input
              type="email"
              placeholder={`e.g. user@${selectedWifi.departmentDomain}`}
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              required
              style={styles.input}
            />
            <button type="submit" style={styles.button}>
              Connect
            </button>
          </form>
        </div>
      )}

      {step === "result" && selectedWifi && (
        <div style={styles.card}>
          <h3 style={{ color: "green" }}>
            ✅ Successfully Connected to {selectedWifi.name}
          </h3>
          <button onClick={handleTryAgain} style={styles.button}>
            Connect to Another Network
          </button>
        </div>
      )}
    </div>
  );
};

// Styles (unchanged)
const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    padding: "2rem",
  },
  card: {
    backgroundColor: "#fff",
    padding: "2rem",
    borderRadius: "12px",
    boxShadow: "0 0 12px rgba(0, 0, 0, 0.1)",
    width: "90%",
    maxWidth: "400px",
    textAlign: "center",
    fontFamily: "Arial, sans-serif",
  },
  list: {
    listStyle: "none",
    padding: 0,
    margin: 0,
  },
  item: {
    backgroundColor: "#f0f0f0",
    margin: "10px 0",
    padding: "1rem",
    borderRadius: "10px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
    marginTop: "1rem",
  },
  input: {
    padding: "0.75rem",
    fontSize: "1rem",
    borderRadius: "8px",
    border: "1px solid #ccc",
    width: "100%",
    boxSizing: "border-box",
  },
  button: {
    padding: "0.75rem",
    fontSize: "1rem",
    backgroundColor: "#007bff",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    width: "100%",
    transition: "background-color 0.3s",
  },
};

export default WifiAuthApp;
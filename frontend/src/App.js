import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AdminDashboard from "./admindashboard";
import AdminLogin from "./AdminLogin";
import WifiAuthApp from "./WifiAuthApp";
import { fetchNetworks } from './api'; // Make sure this is imported

export default function App() {
  const [wifiNetworks, setWifiNetworks] = useState([]);

  useEffect(() => {
    const loadNetworks = async () => {
      try {
        const networks = await fetchNetworks();
        setWifiNetworks(networks);
      } catch (error) {
        console.error("Failed to load WiFi networks:", error);
      }
    };
    loadNetworks();
  }, []);

  // Debug state changes
  React.useEffect(() => {
    console.log("WiFi networks updated:", wifiNetworks);
  }, [wifiNetworks]);

  return (
    <Router>
      <Routes>
        <Route 
          path="/" 
          element={
            <WifiAuthApp 
              wifiNetworks={wifiNetworks} 
              handleAdminAccess={() => window.location.href = "/admin"} 
            />
          } 
        />
        <Route path="/admin" element={<AdminLogin />} />
        <Route 
          path="/admin/dashboard" 
          element={
            <AdminDashboard 
              wifiNetworks={wifiNetworks} 
              setWifiNetworks={setWifiNetworks} 
            />
          } 
        />
      </Routes>
    </Router>
  );
}

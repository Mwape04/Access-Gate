import React, { createContext, useState, useEffect } from 'react';

export const WifiContext = createContext();

export const WifiProvider = ({ children }) => {
  // Load from localStorage or use default values
  const [wifiNetworks, setWifiNetworks] = useState(() => {
    const saved = localStorage.getItem('wifiNetworks');
    return saved ? JSON.parse(saved) : [];
  });

  const [authorizedUsers, setAuthorizedUsers] = useState(() => {
    const saved = localStorage.getItem('authorizedUsers');
    return saved ? JSON.parse(saved) : [
      { id: 1, email: "admin@cs.unza.zm" },
      { id: 2, email: "itstaff@cs.unza.zm" }
    ];
  });

  const [connectionLogs, setConnectionLogs] = useState([]);

  // Persist to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('wifiNetworks', JSON.stringify(wifiNetworks));
  }, [wifiNetworks]);

  useEffect(() => {
    localStorage.setItem('authorizedUsers', JSON.stringify(authorizedUsers));
  }, [authorizedUsers]);

  // Load sample connection logs on first render
  useEffect(() => {
    const sampleLogs = [
      { id: 1, wifiName: "Campus Wi-Fi", email: "user1@cs.unza.zm", timestamp: "2023-05-15T10:30:00", success: true },
      { id: 2, wifiName: "Library_WiFi", email: "user2@gmail.com", timestamp: "2023-05-15T11:15:00", success: false },
      { id: 3, wifiName: "AdminSecure", email: "admin@cs.unza.zm", timestamp: "2023-05-15T12:45:00", success: true },
    ];
    setConnectionLogs(sampleLogs);
  }, []);

  return (
    <WifiContext.Provider value={{
      wifiNetworks,
      setWifiNetworks,
      authorizedUsers,
      setAuthorizedUsers,
      connectionLogs,
      setConnectionLogs
    }}>
      {children}
    </WifiContext.Provider>
  );
};
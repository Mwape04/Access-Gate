const BASE_URL = 'http://localhost:5000/api'; // Backend base URL

// Fetch all networks from backend
export const fetchNetworks = async () => {
  const response = await fetch(`${BASE_URL}/networks`);
  return await response.json();
};

// WiFi Network Endpoints
export const getNetworks = async () => {
  const response = await fetch(`${BASE_URL}/networks`);
  return await response.json();
};

export const addNetwork = async (network) => {
  const response = await fetch(`${BASE_URL}/networks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(network)
  });
  return await response.json();
};
export const deleteNetwork = async (id) => {
  const response = await fetch(`${BASE_URL}/networks/${id}`, {
    method: 'DELETE'
  });
  return await response.json();
};

// Connection Log Endpoints
export const fetchConnectionLogs = async () => {
  const response = await fetch(`${BASE_URL}/logs`);
  return await response.json();
};

export const logConnectionAttempt = async (network, userEmail, status) => {
  const response = await fetch(`${BASE_URL}/logs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ network, userEmail, status })
  });
  return await response.json();
};

// Authorized User Endpoints
export const getAuthorizedUsers = async () => {
  const response = await fetch(`${BASE_URL}/authorized-users`);
  return await response.json();
};

export const addAuthorizedUser = async (userData) => {
  const response = await fetch(`${BASE_URL}/authorized-users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData) // Now it's { email: "..." }
  });
  return await response.json();
};
export const deleteAuthorizedUser = async (id) => {
  const response = await fetch(`${BASE_URL}/authorized-users/${id}`, {
    method: 'DELETE'
  });
  return await response.json();
};

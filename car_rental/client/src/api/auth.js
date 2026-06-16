const baseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

const getToken = () => localStorage.getItem('mb-token');

const parseResponse = async (res) => {
  const contentType = res.headers.get('content-type') || '';
  let data = null;
  try {
    if (contentType.includes('application/json')) {
      data = await res.json();
    }
  } catch {
    data = null;
  }

  if (!res.ok) {
    const urlHint =
      res.status === 404
        ? ' API not found — check VITE_API_URL (e.g. http://localhost:3000/api) and that the server is running.'
        : '';
    const msg = (data && data.message) || `Request failed (${res.status})${urlHint}`;
    const serverHint = data && data.hint ? ` ${data.hint}` : '';
    throw new Error(msg + serverHint);
  }

  return data;
};

const sendRequest = async (endpoint, payload) => {
  const res = await fetch(`${baseUrl}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  return parseResponse(res);
};

const authFetch = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers,
  });

  return parseResponse(res);
};

const publicFetch = async (endpoint, options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const res = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers,
  });

  return parseResponse(res);
};

export const signup = (payload) => sendRequest('/auth/signup', payload);
export const login = (payload) => sendRequest('/auth/login', payload);

// Public catalog data
export const getCars = () => publicFetch('/data/cars');
export const getFeaturedCars = () => publicFetch('/data/cars/featured');
export const getDealers = () => publicFetch('/data/dealers');

// User profile
export const getProfile = () => authFetch('/users/me');
export const updateProfile = (payload) =>
  authFetch('/users/me', { method: 'PUT', body: JSON.stringify(payload) });
export const changePassword = (payload) =>
  authFetch('/users/me/password', { method: 'PUT', body: JSON.stringify(payload) });

// Test drives
export const bookTestDrive = (payload) =>
  authFetch('/test-drives', { method: 'POST', body: JSON.stringify(payload) });
export const getMyTestDrives = () => authFetch('/test-drives/mine');
export const getAllTestDrives = () => authFetch('/test-drives/all');
export const updateTestDriveStatus = (id, status) =>
  authFetch(`/test-drives/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });

// Favourites
export const addFavourite = (payload) =>
  authFetch('/favourites', { method: 'POST', body: JSON.stringify(payload) });
export const getMyFavourites = () => authFetch('/favourites');
export const removeFavourite = (carId) =>
  authFetch(`/favourites/${carId}`, { method: 'DELETE' });

// Dealer data
export const getInquiries = () => authFetch('/data/inquiries');
export const getDealerStats = () => authFetch('/data/stats');

// Dealer car management
export const getDealerCars = () => authFetch('/data/my-cars');
export const addCar = (payload) =>
  authFetch('/data/cars', { method: 'POST', body: JSON.stringify(payload) });
export const updateCar = (id, payload) =>
  authFetch(`/data/cars/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteCar = (id) =>
  authFetch(`/data/cars/${id}`, { method: 'DELETE' });

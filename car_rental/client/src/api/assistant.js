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
    throw new Error((data && data.message) || 'Assistant request failed');
  }

  return data;
};

export const askAssistant = async ({ message, page, locale, history, bookingStep }) => {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}/assistant/chat`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ message, page, locale, history, bookingStep }),
  });

  return parseResponse(res);
};

export const getCarRecommendations = async ({ budget, priority, size, locale }) => {
  const res = await fetch(`${baseUrl}/assistant/recommend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ budget, priority, size, locale }),
  });

  return parseResponse(res);
};

export const getListingSuggestions = async ({ name, power, range, acc, price, locale }) => {
  const token = getToken();
  if (!token) throw new Error('Authentication required');

  const res = await fetch(`${baseUrl}/assistant/listing-help`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name, power, range, acc, price, locale }),
  });

  return parseResponse(res);
};

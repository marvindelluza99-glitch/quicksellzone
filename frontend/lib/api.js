const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
export async function api(path, body) {
  const token = localStorage.getItem('token');
  const form = body instanceof FormData;
  const res = await fetch(`${API}/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Accept: 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body && !form && { 'Content-Type': 'application/json' }),
    },
    body: body ? (form ? body : JSON.stringify(body)) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(res.status === 401 ? 'Please log in first.' : data.message);
  return data;
}

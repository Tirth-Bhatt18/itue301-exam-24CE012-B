const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

async function request(path, { token, ...options } = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  const result = await response.json();

  if (!response.ok) {
    const error = new Error(result.message || 'The request could not be completed');
    error.status = response.status;
    throw error;
  }

  return result.data;
}

function post(path, body) {
  return request(path, { method: 'POST', body: JSON.stringify(body) });
}

export function loginUser(details) {
  return post('/auth/login', details);
}

export function registerPatient(details) {
  return post('/auth/register', details);
}

export function getDoctors() {
  return request('/doctors');
}

export function updateDoctorAvailability(id, token) {
  return request(`/doctors/${id}`, { method: 'PATCH', token });
}

export function bookAppointment(details, token) {
  return request('/appointments', { method: 'POST', body: JSON.stringify(details), token });
}

export function getMyAppointments(token) {
  return request('/appointments/my', { token });
}

export function getDoctorAppointments(token) {
  return request('/appointments/doctor', { token });
}

export function cancelAppointment(id, token) {
  return request(`/appointments/${id}/cancel`, { method: 'PATCH', token });
}

export function updateAppointmentStatus(id, status, token) {
  return request(`/appointments/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
    token
  });
}

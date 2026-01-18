import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  stages: [
    { duration: '10s', target: 10 },
    { duration: '30s', target: 50 },
    { duration: '10s', target: 0 }
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01']
  }
};

const BASE_URL = 'http://localhost:3000';
const USER_EMAIL = 'usuario_prueba@test.com';
const USER_PASS = '123456';

/**
 * Se ejecuta una sola vez.
 * Aquí se crea y autentica UN SOLO usuario del sistema.
 */
export function setup() {
  http.post(
    `${BASE_URL}/api/auth/register`,
    JSON.stringify({
      correo: USER_EMAIL,
      contraseña: USER_PASS
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  const loginRes = http.post(
    `${BASE_URL}/api/auth/login`,
    JSON.stringify({
      correo: USER_EMAIL,
      contraseña: USER_PASS
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  check(loginRes, {
    'Login status es 200': r => r.status === 200
  });

  return {
    token: loginRes.json('token')
  };
}

/**
 * Se ejecuta por cada VU y por cada iteración.
 * Todos los VU usan el MISMO usuario del sistema.
 */
export default function (data) {
  const headersAuth = {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${data.token}`
    }
  };

  const tareaPayload = JSON.stringify({
    titulo: `Tarea VU ${__VU} Iter ${__ITER}`,
    descripcion: 'Carga con un solo usuario del sistema',
    estado: 'pendiente',
    fechaLimite: '2026-01-30'
  });

  const postRes = http.post(
    `${BASE_URL}/api/tareas`,
    tareaPayload,
    headersAuth
  );

  check(postRes, {
    'POST tarea status OK (200/201)': r =>
      r.status === 200 || r.status === 201
  });

  const getRes = http.get(
    `${BASE_URL}/api/tareas`,
    headersAuth
  );

  check(getRes, {
    'GET tareas status 200': r => r.status === 200
  });

  sleep(1);
}
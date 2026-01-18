import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  stages: [
    { duration: '15s', target: 1 },   
    { duration: '10s', target: 20 },  
    { duration: '20s', target: 1 }   
  ],
  thresholds: {
    http_req_duration: ['p(95)<800'],
    http_req_failed: ['rate<0.05']
  }
};

const BASE_URL = 'http://localhost:3000';
const USER_EMAIL = 'aarevilla@hotmail.com';
const USER_PASS = '212005';

/**
 * Login UNA sola vez
 */
export function setup() {
  const loginRes = http.post(
    `${BASE_URL}/api/auth/login`,
    JSON.stringify({
      correo: USER_EMAIL,
      contraseña: USER_PASS
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  check(loginRes, {
    'Login status 200': r => r.status === 200
  });

  return { token: loginRes.json('token') };
}

/**
 * Spike real: POST y GET ejecutados en paralelo
 */
export default function (data) {
  const headers = {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${data.token}`
    }
  };

  const postPayload = JSON.stringify({
    titulo: `Tarea spike VU ${__VU} Iter ${__ITER}`,
    descripcion: 'Creada durante spike realista'
  });

  const responses = http.batch([
    [
      'POST',
      `${BASE_URL}/api/tareas`,
      postPayload,
      headers
    ],
    [
      'GET',
      `${BASE_URL}/api/tareas`,
      null,
      headers
    ]
  ]);

  check(responses[0], {
    'POST /api/tareas status 201': r => r.status === 201
  });

  check(responses[1], {
    'GET /api/tareas status 200': r => r.status === 200
  });

  // Pausa corta para mantener presión constante durante el spike
  sleep(0.5);
}

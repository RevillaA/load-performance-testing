import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  vus: 1,
  iterations: 10,
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01']
  }
};

const BASE_URL = 'http://localhost:3000';
const USER_EMAIL = 'aarevilla@hotmail.com';
const USER_PASS = '212005';

/**
 * Login una sola vez y obtención del token JWT
 */
export function setup() {
  const loginRes = http.post(
    `${BASE_URL}/api/auth/login`,
    JSON.stringify({
      correo: USER_EMAIL,
      contraseña: USER_PASS
    }),
    {
      headers: { 'Content-Type': 'application/json' }
    }
  );

  check(loginRes, {
    'Login status 200': r => r.status === 200
  });

  return {
    token: loginRes.json('token')
  };
}

/**
 * POST /api/tareas (endpoint REAL del backend)
 */
export default function (data) {
  const payload = JSON.stringify({
    titulo: `Tarea prueba iter ${__ITER}`,
    descripcion: 'Creada desde prueba k6'
  });

  const res = http.post(
    `${BASE_URL}/api/tareas`,
    payload,
    {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${data.token}`
      }
    }
  );

  check(res, {
    'POST /api/tareas status 201': r => r.status === 201
  });

  sleep(1);
}
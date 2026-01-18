import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  vus: 1,
  duration: '5m',
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01']
  }
};

const BASE_URL = 'http://localhost:3000';
const USER_EMAIL = 'aarevilla@hotmail.com';
const USER_PASS = '212005';

/**
 * Login una sola vez para todo el soak test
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
 * Carga constante y prolongada
 */
export default function (data) {
  const headers = {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${data.token}`
    }
  };

  // POST /api/tareas
  const postPayload = JSON.stringify({
    titulo: `Tarea soak ${__ITER}`,
    descripcion: 'Creada durante soak testing'
  });

  const postRes = http.post(
    `${BASE_URL}/api/tareas`,
    postPayload,
    headers
  );

  check(postRes, {
    'POST /api/tareas status 201': r => r.status === 201
  });

  // GET /api/tareas
  const getRes = http.get(
    `${BASE_URL}/api/tareas`,
    headers
  );

  check(getRes, {
    'GET /api/tareas status 200': r => r.status === 200
  });

  // Pausa realista
  sleep(1);
}

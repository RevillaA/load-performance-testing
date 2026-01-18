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
 * Login una sola vez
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
 * GET y POST ejecutados en la misma iteración
 */
export default function (data) {
  const headers = {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${data.token}`
    }
  };

  /* POST /api/tareas */
  const postPayload = JSON.stringify({
    titulo: `Tarea concurrente ${__ITER}`,
    descripcion: 'Creada en prueba concurrente'
  });

  const postRes = http.post(
    `${BASE_URL}/api/tareas`,
    postPayload,
    headers
  );

  /* GET /api/tareas */
  const getRes = http.get(
    `${BASE_URL}/api/tareas`,
    headers
  );

  /* Validaciones */
  check(postRes, {
    'POST /api/tareas status 201': r => r.status === 201
  });

  check(getRes, {
    'GET /api/tareas status 200': r => r.status === 200
  });

  sleep(1);
}
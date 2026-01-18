import http from 'k6/http';
import {check, sleep} from 'k6';

// Configuracion del test 
export let options = {
    stages: [
        // Calentamiento
        // 50 usuarios durante 10 segundos
        {duration: '10s', target: 50},
        // Carga sostenida
        // 300 usuarios durante 30 segundos
        {duration: '30s', target: 300},
        // Enfriamiento
        // 0 usuarios durante 10 segundos
        {duration: '10s', target: 0}
    ],
    // Umbrales de rendimiento
    thresholds: {
        // El 95% de las peticiones deben tardar menos de 500ms
        http_req_duration: ['p(95)<500'],
        // El 0.01% de las peticiones podrian fallar
        http_req_failed: ['rate<0.01'], 
    }
};

// Funcion principal
export default function() {
    const res = http.get('http://localhost:3000/api/hello');

    check(res, {
        'status is 200': (r) => r.status === 200, 
        'respuesta en < 500ms': (r) => r.timings.duration < 500
    });

    sleep(1);    
}
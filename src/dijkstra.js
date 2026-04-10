import { departamentos, conexiones } from './data';

// Fórmula de Haversine para distancia en KM
const calcularDistancia = (p1, p2) => {
  const R = 6371;
  const dLat = (p2.lat - p1.lat) * Math.PI / 180;
  const dLng = (p2.lng - p1.lng) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(p1.lat * Math.PI / 180) * Math.cos(p2.lat * Math.PI / 180) *
            Math.sin(dLng/2) * Math.sin(dLng/2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)));
};

export const ejecutarDijkstra = (inicio, fin) => {
  const distancias = {};
  const previos = {};
  const noVisitados = new Set();

  departamentos.forEach(d => {
    distancias[d.nombre] = Infinity;
    previos[d.nombre] = null;
    noVisitados.add(d.nombre);
  });
  distancias[inicio] = 0;

  while (noVisitados.size > 0) {
    let actual = null;
    noVisitados.forEach(nodo => {
      if (actual === null || distancias[nodo] < distancias[actual]) actual = nodo;
    });

    if (distancias[actual] === Infinity || actual === fin) break;
    noVisitados.delete(actual);

    const vecinos = conexiones.filter(c => c.from === actual || c.to === actual);
    vecinos.forEach(c => {
      const vecino = c.from === actual ? c.to : c.from;
      if (!noVisitados.has(vecino)) return;

      const dActual = departamentos.find(d => d.nombre === actual);
      const dVecino = departamentos.find(d => d.nombre === vecino);
      const nuevaDist = distancias[actual] + calcularDistancia(dActual, dVecino);

      if (nuevaDist < distancias[vecino]) {
        distancias[vecino] = nuevaDist;
        previos[vecino] = actual;
      }
    });
  }

  const ruta = [];
  let p = fin;
  while (p) { ruta.unshift(p); p = previos[p]; }
  return { ruta, total: distancias[fin] };
};
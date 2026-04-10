import React, { useState } from 'react';
import { GoogleMap, useJsApiLoader, Marker, Polyline } from '@react-google-maps/api';
import { departamentos } from './data';
import { ejecutarDijkstra } from './dijkstra';

// Estilos modernos para los contenedores
const containerStyle = { 
  width: '100%', 
  height: '75vh', 
  borderRadius: '10px', 
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)' 
};

const center = { lat: -9.19, lng: -75.01 }; // Centro del Perú

function App() {
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY
  });

  const [origen, setOrigen] = useState('Puno');
  const [destino, setDestino] = useState('Lima');
  const [resultado, setResultado] = useState(null);

  const calcular = () => {
    const res = ejecutarDijkstra(origen, destino);
    setResultado(res);
  };

  const obtenerCoordenadasRuta = () => {
    if (!resultado) return [];
    return resultado.ruta.map(nombre => {
      const dep = departamentos.find(d => d.nombre === nombre);
      return { lat: dep.lat, lng: dep.lng };
    });
  };

  if (!isLoaded) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <h2>Cargando Mapa de Rutas...</h2>
    </div>
  );

  return (
    <div style={{ padding: '30px', fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif', backgroundColor: '#f4f7f6', minHeight: '100vh' }}>
      
      <header style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1 style={{ color: '#2c3e50', margin: '0' }}>Sistema de Rutas Óptimas (Dijkstra)</h1>
        <p style={{ color: '#7f8c8d' }}>Proyecto de Ingeniería de Sistemas - Perú</p>
      </header>

      <div style={{ 
        marginBottom: '25px', 
        display: 'flex', 
        gap: '15px', 
        justifyContent: 'center', 
        alignItems: 'center',
        background: 'white',
        padding: '20px',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
      }}>
        <label><b>Origen:</b></label>
        <select value={origen} onChange={e => setOrigen(e.target.value)} style={{ padding: '8px', borderRadius: '5px' }}>
          {departamentos.map(d => <option key={d.nombre} value={d.nombre}>{d.nombre}</option>)}
        </select>

        <label><b>Destino:</b></label>
        <select value={destino} onChange={e => setDestino(e.target.value)} style={{ padding: '8px', borderRadius: '5px' }}>
          {departamentos.map(d => <option key={d.nombre} value={d.nombre}>{d.nombre}</option>)}
        </select>

        <button 
          onClick={calcular} 
          style={{ 
            background: '#2ecc71', 
            color: 'white', 
            border: 'none', 
            padding: '10px 25px', 
            borderRadius: '5px', 
            fontWeight: 'bold', 
            cursor: 'pointer',
            transition: '0.3s'
          }}
          onMouseOver={(e) => e.target.style.background = '#27ae60'}
          onMouseOut={(e) => e.target.style.background = '#2ecc71'}
        >
          Calcular Mejor Ruta
        </button>
      </div>

      <div style={{ display: 'flex', gap: '25px', flexWrap: 'wrap' }}>
        <div style={{ flex: '2', minWidth: '600px' }}>
          <GoogleMap mapContainerStyle={containerStyle} center={center} zoom={5}>
            {departamentos.map(d => (
              <Marker 
                key={d.nombre} 
                position={{ lat: d.lat, lng: d.lng }} 
                label={{ text: d.nombre, color: '#2c3e50', fontWeight: 'bold', fontSize: '14px' }} 
              />
            ))}
            
            {resultado && (
              <Polyline 
                path={obtenerCoordenadasRuta()} 
                options={{ 
                  strokeColor: '#e74c3c', 
                  strokeOpacity: 0.9, 
                  strokeWeight: 6,
                  geodesic: true 
                }} 
              />
            )}
          </GoogleMap>
        </div>

        <div style={{ 
          flex: '1', 
          minWidth: '300px', 
          background: 'white', 
          padding: '25px', 
          borderRadius: '12px', 
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          maxHeight: '75vh',
          overflowY: 'auto'
        }}>
          <h3 style={{ color: '#2c3e50', borderBottom: '2px solid #eee', paddingBottom: '10px' }}>Hoja de Ruta</h3>
          {resultado ? (
            <div>
              <p style={{ color: '#7f8c8d' }}>Trayecto optimizado:</p>
              <ol style={{ paddingLeft: '20px' }}>
                {resultado.ruta.map((n, i) => (
                  <li key={i} style={{ marginBottom: '8px', fontWeight: i === 0 || i === resultado.ruta.length -1 ? 'bold' : 'normal' }}>
                    {n}
                  </li>
                ))}
              </ol>
              <div style={{ marginTop: '20px', padding: '15px', background: '#ecf0f1', borderRadius: '8px' }}>
                <p style={{ margin: '0', fontSize: '18px' }}>
                  <strong>Distancia Total:</strong><br/>
                  <span style={{ color: '#e74c3c', fontSize: '24px' }}>{resultado.total.toFixed(2)} KM</span>
                </p>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', marginTop: '50px', color: '#bdc3c7' }}>
              <p>Selecciona las ciudades y presiona el botón para calcular.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
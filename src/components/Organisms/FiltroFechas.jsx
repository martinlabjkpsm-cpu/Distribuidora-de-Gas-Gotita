import React, { useState } from 'react';
import { Boton } from '../Atoms';

// Organismo: elegir un período (desde / hasta) y consultar. Si "hasta" es anterior a "desde",
// avisa en pantalla y no consulta (la API también lo rechaza con 400).
export const FiltroFechas = ({ valorInicial = {}, onConsultar, cargando = false }) => {
  const [desde, setDesde] = useState(valorInicial.desde || '');
  const [hasta, setHasta] = useState(valorInicial.hasta || '');
  const [error, setError] = useState('');

  const consultar = (e) => {
    e.preventDefault();
    if (desde && hasta && hasta < desde) {
      setError('La fecha "hasta" no puede ser anterior a "desde".');
      return;
    }
    setError('');
    onConsultar({ desde, hasta });
  };

  return (
    <form className="d-flex flex-wrap align-items-end gap-2 mb-3" onSubmit={consultar} noValidate>
      <div>
        <label htmlFor="filtro-desde" className="form-label small fw-bold mb-1">Desde</label>
        <input id="filtro-desde" type="date" className="form-control form-control-sm" value={desde}
          onChange={(e) => setDesde(e.target.value)} />
      </div>
      <div>
        <label htmlFor="filtro-hasta" className="form-label small fw-bold mb-1">Hasta</label>
        <input id="filtro-hasta" type="date" className={`form-control form-control-sm ${error ? 'is-invalid' : ''}`}
          value={hasta} onChange={(e) => setHasta(e.target.value)} />
      </div>
      <Boton texto={cargando ? 'Consultando...' : 'Consultar'} type="submit" variante="danger" tamano="sm" disabled={cargando} />
      {error && <div className="text-danger small w-100" role="alert">{error}</div>}
    </form>
  );
};

export default FiltroFechas;

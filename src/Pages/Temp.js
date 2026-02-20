import React from 'react';
import EnvironmentChart from '../components/Charts/EnvironmentChart';
import './Temp.css';

function Temp() {
  return (
    <div className="temp-container" style={{ padding: '1rem', height: 'calc(100vh - 80px)', display: 'flex', flexDirection: 'column' }}>
      <h1 style={{ color: '#F3F4F6', marginBottom: '1rem' }}>🫁🌡️Metabolism (Env)</h1>

      <div className="card-glass" style={{ flex: 1, padding: '1rem', minHeight: '0' }}>
         <EnvironmentChart showValue={true} />
      </div>
    </div>
  );
}

export default Temp;

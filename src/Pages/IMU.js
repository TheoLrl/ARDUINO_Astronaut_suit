import React from 'react';
import IMUChart from '../components/Charts/IMUChart';
import './Temp.css';

function IMU() {
  return (
    <div className="temp-container" style={{ padding: '1rem', height: 'calc(100vh - 80px)', display: 'flex', flexDirection: 'column' }}>
      <h1 style={{ color: '#F3F4F6', marginBottom: '1rem' }}>💪 External IMU</h1>
      
      <div className="card-glass" style={{ flex: 1, padding: '1rem', minHeight: '0' }}>
         <IMUChart baseIndex={9} labelPrefix="External" />
      </div>
    </div>
  );
}

export default IMU;

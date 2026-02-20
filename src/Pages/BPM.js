import React from 'react';
import HeartRateChart from '../components/Charts/HeartRateChart';
import './Temp.css';  // Keep global style for now

function BPM() {
  return (
    <div className="temp-container" style={{ padding: '1rem', height: 'calc(100vh - 80px)', display: 'flex', flexDirection: 'column' }}>
      <h1 style={{ color: '#F3F4F6', marginBottom: '1rem' }}>❤️ Heart Rate Analysis</h1>
      
      <div className="card-glass" style={{ flex: 1, padding: '1rem', minHeight: '0' }}>
         <HeartRateChart showValue={true} />
      </div>
    </div>
  );
}

export default BPM;

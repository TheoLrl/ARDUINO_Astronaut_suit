import React, { useState, useEffect, useRef } from 'react';
import { useBluetooth } from '../../BluetoothContext';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const TIME_WINDOW = 30;
const MAX_HISTORY = 300;
const UPDATE_INTERVAL = 200;

const IMUChart = ({ baseIndex, labelPrefix = '', isDashboard = false }) => {
  const { sensorData } = useBluetooth();
  
  const [accelHistory, setAccelHistory] = useState({ x: [], y: [], z: [] });
  const [gyroHistory, setGyroHistory] = useState({ x: [], y: [], z: [] });
  const [timeHistory, setTimeHistory] = useState([]);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const lastUpdate = useRef(Date.now());

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleSensorData = () => {
      if (sensorData && sensorData.length >= baseIndex + 6) {
        const currentTime = Date.now();
        if (currentTime - lastUpdate.current >= UPDATE_INTERVAL) {
          lastUpdate.current = currentTime;
          const time = new Date().toLocaleTimeString();

          // Accel Data
          setAccelHistory(prev => {
            const updated = {
              x: [...prev.x, parseFloat(sensorData[baseIndex])],
              y: [...prev.y, parseFloat(sensorData[baseIndex + 1])],
              z: [...prev.z, parseFloat(sensorData[baseIndex + 2])]
            };
            return {
              x: updated.x.slice(-MAX_HISTORY),
              y: updated.y.slice(-MAX_HISTORY),
              z: updated.z.slice(-MAX_HISTORY)
            };
          });

          // Gyro Data
          setGyroHistory(prev => {
            const updated = {
              x: [...prev.x, parseFloat(sensorData[baseIndex + 3])],
              y: [...prev.y, parseFloat(sensorData[baseIndex + 4])],
              z: [...prev.z, parseFloat(sensorData[baseIndex + 5])]
            };
            return {
              x: updated.x.slice(-MAX_HISTORY),
              y: updated.y.slice(-MAX_HISTORY),
              z: updated.z.slice(-MAX_HISTORY)
            };
          });

          setTimeHistory(prev => {
            const updated = [...prev, time];
            return updated.slice(-MAX_HISTORY);
          });
        }
      }
    };

    handleSensorData();
  }, [sensorData, baseIndex]);

  // Current Values
  const getCurr = (arr) => arr.length ? arr[arr.length - 1].toFixed(2) : '--';
  const ax = getCurr(accelHistory.x);
  const ay = getCurr(accelHistory.y);
  const az = getCurr(accelHistory.z);
  const gx = getCurr(gyroHistory.x);
  const gy = getCurr(gyroHistory.y);
  const gz = getCurr(gyroHistory.z);

  // Mobile Dashboard View
  if (isDashboard && isMobile) {
    const valStyle = { fontSize: '0.9rem', fontWeight: 'bold', color:'#F3F4F6', textAlign: 'right' };
    const labelStyle = { fontSize: '0.7rem', color: '#9CA3AF' };
    const rowStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' };
    
    return (
        <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 0.5rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <div>
                     <h4 style={{ color: '#EF4444', margin: '0 0 0.25rem 0', fontSize: '0.7rem', textTransform: 'uppercase' }}>Accel (g)</h4>
                     <div style={rowStyle}><span style={labelStyle}>X</span> <span style={valStyle}>{ax}</span></div>
                     <div style={rowStyle}><span style={labelStyle}>Y</span> <span style={valStyle}>{ay}</span></div>
                     <div style={rowStyle}><span style={labelStyle}>Z</span> <span style={valStyle}>{az}</span></div>
                </div>
                <div>
                     <h4 style={{ color: '#8B5CF6', margin: '0 0 0.25rem 0', fontSize: '0.7rem', textTransform: 'uppercase' }}>Gyro (°/s)</h4>
                     <div style={rowStyle}><span style={labelStyle}>X</span> <span style={valStyle}>{gx}</span></div>
                     <div style={rowStyle}><span style={labelStyle}>Y</span> <span style={valStyle}>{gy}</span></div>
                     <div style={rowStyle}><span style={labelStyle}>Z</span> <span style={valStyle}>{gz}</span></div>
                </div>
            </div>
        </div>
    );
  }

  const startIndex = Math.max(0, timeHistory.length - TIME_WINDOW);
  const visibleLabels = timeHistory.slice(startIndex);
  const getVisible = (arr) => arr.slice(startIndex);

  const accelData = {
    labels: visibleLabels,
    datasets: [
      {
        label: `Ax`,
        data: getVisible(accelHistory.x),
        borderColor: '#EF4444', // Red 500
        borderWidth: 1.5,
        pointRadius: 0,
        tension: 0.4,
      },
      {
        label: `Ay`,
        data: getVisible(accelHistory.y),
        borderColor: '#10B981', // Emerald 500
        borderWidth: 1.5,
        pointRadius: 0,
        tension: 0.4,
      },
      {
        label: `Az`,
        data: getVisible(accelHistory.z),
        borderColor: '#3B82F6', // Blue 500
        borderWidth: 1.5,
        pointRadius: 0,
        tension: 0.4,
      },
    ]
  };

  const gyroData = {
    labels: visibleLabels,
    datasets: [
      {
        label: `Gx`,
        data: getVisible(gyroHistory.x),
        borderColor: '#F59E0B', // Amber 500
        borderWidth: 1.5,
        pointRadius: 0,
        tension: 0.4,
      },
      {
        label: `Gy`,
        data: getVisible(gyroHistory.y),
        borderColor: '#8B5CF6', // Violet 500
        borderWidth: 1.5,
        pointRadius: 0,
        tension: 0.4,
      },
      {
        label: `Gz`,
        data: getVisible(gyroHistory.z),
        borderColor: '#EC4899', // Pink 500
        borderWidth: 1.5,
        pointRadius: 0,
        tension: 0.4,
      },
    ]
  };

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    plugins: {
      legend: {
        labels: { color: '#9CA3AF', font: { size: 10 }, boxWidth: 10 }
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(21, 26, 33, 0.9)',
        titleColor: '#F3F4F6',
        bodyColor: '#F3F4F6',
      }
    },
    scales: {
      x: {
        display: false, // Hide X axis labels for density
      },
      y: {
        grid: { color: 'rgba(75, 85, 99, 0.2)' },
        ticks: { color: '#6B7280', font: { size: 10 } }
      }
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', height: '100%' }}>
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column' }}>
        <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.75rem', color: '#9CA3AF' }}>ACCEL</h4>
        <div style={{ flex: 1, minHeight: 0 }}>
             <Line data={accelData} options={commonOptions} />
        </div>
      </div>
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column' }}>
         <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.75rem', color: '#9CA3AF' }}>GYRO</h4>
         <div style={{ flex: 1, minHeight: 0 }}>
             <Line data={gyroData} options={commonOptions} />
         </div>
      </div>
    </div>
  );
};

export default IMUChart;

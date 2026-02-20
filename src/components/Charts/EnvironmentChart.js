import React, { useState, useEffect } from 'react';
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
  Filler,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Filler,
  Legend
);

const TIME_WINDOW = 30;
const MAX_HISTORY = 300;

const EnvironmentChart = ({ showValue = false, isDashboard = false }) => {
  const { sensorData } = useBluetooth();
  const [tempHistory, setTempHistory] = useState([]);
  const [humHistory, setHumHistory] = useState([]);
  const [timeHistory, setTimeHistory] = useState([]);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (sensorData && sensorData[1] !== null && sensorData[2] !== null) {
      const temp = parseFloat(sensorData[1]);
      const hum = parseFloat(sensorData[2]);
      const time = new Date().toLocaleTimeString();

      setTempHistory(prev => {
        const updated = [...prev, temp];
        return updated.length > MAX_HISTORY ? updated.slice(-MAX_HISTORY) : updated;
      });

      setHumHistory(prev => {
        const updated = [...prev, hum];
        return updated.length > MAX_HISTORY ? updated.slice(-MAX_HISTORY) : updated;
      });

      setTimeHistory(prev => {
        const updated = [...prev, time];
        return updated.length > MAX_HISTORY ? updated.slice(-MAX_HISTORY) : updated;
      });
    }
  }, [sensorData]);

  const currTemp = tempHistory.length ? tempHistory[tempHistory.length - 1] : '--';
  const currHum = humHistory.length ? humHistory[humHistory.length - 1] : '--';

  // Mobile Dashboard View
  if (isDashboard && isMobile) {
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
           <div style={{ fontSize: '2rem', fontWeight: '800', color: '#F59E0B' }}>{currTemp}</div>
           <div style={{ color: '#9CA3AF', fontSize: '0.75rem' }}>TEMP (°C)</div>
        </div>
        <div style={{ width: '1px', height: '60%', background: '#2D3748' }}></div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
           <div style={{ fontSize: '2rem', fontWeight: '800', color: '#3B82F6' }}>{currHum}</div>
            <div style={{ color: '#9CA3AF', fontSize: '0.75rem' }}>HUM (%)</div>
        </div>
      </div>
    );
  }

  const startIndex = Math.max(0, timeHistory.length - TIME_WINDOW);
  const visibleLabels = timeHistory.slice(startIndex);
  const visibleTemp = tempHistory.slice(startIndex);
  const visibleHum = humHistory.slice(startIndex);

  // Calculate scales
  const minTemp = Math.min(...visibleTemp, 15);
  const maxTemp = Math.max(...visibleTemp, 30);
  const minHum = Math.min(...visibleHum, 30);
  const maxHum = Math.max(...visibleHum, 60);

  const data = {
    labels: visibleLabels,
    datasets: [
      {
        label: 'Temperature (°C)',
        data: visibleTemp,
        borderColor: '#F59E0B', // Amber
        backgroundColor: 'rgba(245, 158, 11, 0.2)',
        fill: false,
        tension: 0.4,
        pointRadius: 0,
        yAxisID: 'y',
        borderWidth: 2,
      },
      {
        label: 'Humidity (%)',
        data: visibleHum,
        borderColor: '#3B82F6', // Blue
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        fill: false,
        tension: 0.4,
        pointRadius: 0,
        yAxisID: 'y1',
        borderWidth: 2,
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    plugins: {
      legend: {
        display: false, // Hide default legend, we can create custom one if needed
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
        type: 'category',
        display: true,
        grid: {
           display: false,
           color: '#2D3748'
        },
        ticks: {
          autoSkip: true,
          maxTicksLimit: 6,
          color: '#6B7280'
        },
      },
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        min: minTemp - 2,
        max: maxTemp + 2,
        grid: {
          color: 'rgba(245, 158, 11, 0.1)', // Amber tint
        },
        ticks: {
          color: '#F59E0B',
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        min: minHum - 5,
        max: maxHum + 5,
        grid: {
          drawOnChartArea: false, // only want the grid lines for one axis to show up
        },
        ticks: {
            color: '#3B82F6',
        }
      },
    },
  };

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
        {showValue && (
            <div style={{ textAlign: 'right', marginBottom: '4px', paddingRight: '10px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <div>
                   <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#F59E0B' }}>
                       {currTemp}
                   </span>
                   <span style={{ fontSize: '0.75rem', color: '#9CA3AF', marginLeft: '4px' }}>°C</span>
                </div>
                <div>
                   <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#3B82F6' }}>
                       {currHum}
                   </span>
                   <span style={{ fontSize: '0.75rem', color: '#9CA3AF', marginLeft: '4px' }}>%</span>
                </div>
            </div>
        )}
      <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
          <Line data={data} options={options} />
      </div>
    </div>
  );
};

export default EnvironmentChart;

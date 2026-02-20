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

const HeartRateChart = ({ showValue = false, isDashboard = false }) => {
  const { sensorData } = useBluetooth();
  const [bpmHistory, setBpmHistory] = useState([]);
  const [timeHistory, setTimeHistory] = useState([]);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (sensorData && sensorData[15] !== null && !isNaN(sensorData[15])) {
      const bpm = parseFloat(sensorData[15]);
      const time = new Date().toLocaleTimeString();

      setBpmHistory(prev => {
        const updated = [...prev, bpm];
        return updated.length > MAX_HISTORY ? updated.slice(-MAX_HISTORY) : updated;
      });

      setTimeHistory(prev => {
        const updated = [...prev, time];
        return updated.length > MAX_HISTORY ? updated.slice(-MAX_HISTORY) : updated;
      });
    }
  }, [sensorData]);

  const currentBPM = bpmHistory.length ? bpmHistory[bpmHistory.length - 1] : '--';

  // Mobile Dashboard View ("Box with value")
  if (isDashboard && isMobile) {
    return (
      <div style={{ 
        width: '100%', 
        height: '100%', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        flexDirection: 'column'
      }}>
        <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#FF4B4B', lineHeight: '1' }}>
          {currentBPM}
        </div>
        <div style={{ fontSize: '0.875rem', color: '#9CA3AF', marginTop: '0.25rem' }}>
          BPM
        </div>
      </div>
    );
  }

  // Regular Chart View
  const startIndex = Math.max(0, timeHistory.length - TIME_WINDOW);
  const visibleLabels = timeHistory.slice(startIndex);
  const visibleBPM = bpmHistory.slice(startIndex);

  const minBPM = Math.min(...visibleBPM, 60);
  const maxBPM = Math.max(...visibleBPM, 100);

  const dataBPM = {
    labels: visibleLabels,
    datasets: [
      {
        label: 'Heart Rate (BPM)',
        data: visibleBPM,
        borderColor: '#FF4B4B', // Using Design System Red
        backgroundColor: 'rgba(255, 75, 75, 0.2)',
        fill: true,
        tension: 0.4,
        pointRadius: 0,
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
        display: false,
      },
      tooltip: {
        enabled: true,
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(21, 26, 33, 0.9)',
        titleColor: '#F3F4F6',
        bodyColor: '#F3F4F6',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
      }
    },
    scales: {
      x: {
        type: 'category',
        display: true,
        grid: {
          display: false,
          color: '#2D3748',
        },
        ticks: {
          autoSkip: true,
          maxTicksLimit: 6,
          color: '#6B7280',
          maxRotation: 0,
        },
      },
      y: {
        min: minBPM - 5,
        max: maxBPM + 5,
        grid: {
          color: 'rgba(45, 55, 72, 0.5)',
        },
        ticks: {
          stepSize: 5,
          color: '#6B7280',
        },
      },
    },
  };

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
        {showValue && (
            <div style={{ textAlign: 'right', marginBottom: '4px', paddingRight: '10px' }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#FF4B4B' }}>
                    {currentBPM}
                </span>
                <span style={{ fontSize: '0.75rem', color: '#9CA3AF', marginLeft: '4px' }}>BPM</span>
            </div>
        )}
      <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
        <Line data={dataBPM} options={options} />
      </div>
    </div>
  );
};

export default HeartRateChart;

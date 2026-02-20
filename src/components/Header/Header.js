import React from 'react';
import { FaPlay, FaStop } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useRecording } from '../../context/RecordingContext';
import { useBluetooth } from '../../BluetoothContext';
import BoutonConnexion from '../../Petits_objets/BoutonConnexion';
import './Header.css';

const Header = () => {
  const navigate = useNavigate();
  const { isRecording, toggleRecording } = useRecording();
  const { isSimulating, toggleSimulation, connectToSmartSuit, disconnectDevice, connectedDevice, deviceName, error } = useBluetooth();

  const handleConnectionClick = () => {
    if (connectedDevice) {
        disconnectDevice();
    } else {
        connectToSmartSuit();
    }
  };

  return (
    <div className="global-header">
      <h1>Mission Control</h1>
      <div className="header-actions">
         <BoutonConnexion
            onClick={handleConnectionClick}
            connected={!!connectedDevice}
            deviceName={deviceName}
            error={error}
         />
         <button
            className={`btn-record ${isRecording ? 'recording' : ''}`}
            onClick={toggleRecording}
         >
            {isRecording ? <FaStop /> : <FaPlay />}
            <span>{isRecording ? 'Stop Recording' : 'Start Recording'}</span>
         </button>
         <button
            className={`btn-secondary ${isSimulating ? 'simulating' : ''}`}
            onClick={toggleSimulation}
            style={isSimulating ? { backgroundColor: '#F59E0B', color: '#111827', border: 'none' } : {}}
         >
            {isSimulating ? 'Stop Simulation' : 'Simulate Data'}
         </button>
      </div>
    </div>
  );
};

export default Header;

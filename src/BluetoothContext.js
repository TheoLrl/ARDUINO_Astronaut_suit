// src/context/BluetoothContext.js
import React, { createContext, useContext, useState, useEffect } from "react";

// Création du contexte Bluetooth
const BluetoothContext = createContext();

// Hook personnalisé pour accéder au contexte
export const useBluetooth = () => useContext(BluetoothContext);

// Provider global
export const BluetoothProvider = ({ children }) => {
  const [sensorData, setSensorData] = useState(null); // Les données reçues
  const [connectedDevice, setConnectedDevice] = useState(null); // L'appareil connecté
  const [deviceName, setDeviceName] = useState("");
  const [error, setError] = useState("");
  const [isSimulating, setIsSimulating] = useState(false);

  const SERVICE_UUID = "12345678-1234-5678-1234-56789abcdef0";
  const CHARACTERISTIC_UUID = "abcdef01-1234-5678-1234-56789abcdef0";

  // Fonction pour mettre à jour les données à chaque réception
  const updateSensorData = (data) => {
    setSensorData(data);
  };

  const toggleSimulation = () => {
    setIsSimulating(prev => !prev);
  };

  // --- Connexion Bluetooth ---
  const connectToSmartSuit = async () => {
    try {
      setError("");

      const device = await navigator.bluetooth.requestDevice({
        filters: [
          { name: "SmartSuit 1" },
          { name: "SmartSuit 2" }
        ],
        optionalServices: [SERVICE_UUID],
      });

      setConnectedDevice(device);
      setDeviceName(device.name);

      const server = await device.gatt.connect();
      const service = await server.getPrimaryService(SERVICE_UUID);
      const characteristic = await service.getCharacteristic(CHARACTERISTIC_UUID);

      await characteristic.startNotifications();

      characteristic.addEventListener("characteristicvaluechanged", (event) => {
        const value = new TextDecoder().decode(event.target.value);
        const fields = value.trim().split(";");
        updateSensorData(fields);
        console.log("📥 Données reçues :", fields);
      });

      localStorage.setItem("connectedDevice", JSON.stringify({
        name: device.name,
        connected: true,
      }));
    } catch (err) {
      console.error("❌ Erreur de connexion :", err);
      // Ignore user cancellation error for cleaner UI, or show it
      if (err.name !== 'NotFoundError' && err.message !== 'User cancelled the requestDevice() chooser.') {
         setError("Connexion perdue");
      }
      setConnectedDevice(null);
      setDeviceName("");
      localStorage.removeItem("connectedDevice");
    }
  };

  const disconnectDevice = async () => {
    if (connectedDevice) {
        try {
          // Check if gatt is available before modifying
          if (connectedDevice.gatt && connectedDevice.gatt.connected) {
             await connectedDevice.gatt.disconnect();
          }
          localStorage.removeItem("connectedDevice");
          setConnectedDevice(null);
          setDeviceName("");
          setError("");
        } catch (err) {
          console.error("❌ Erreur de déconnexion :", err);
          setError("Erreur lors de la déconnexion");
        }
    }
  };

  // Auto-reconnect based on localStorage (Optional, simplifed from Connexion.js)
  // Note: Web Bluetooth requires user gesture for reconnection usually, so we just restore state name if needed, 
  // but actual reconnection might fail without gesture. 
  // For now, let's just keep the state sync.
  useEffect(() => {
    const savedDevice = JSON.parse(localStorage.getItem("connectedDevice"));
    if (savedDevice && savedDevice.connected) {
      setDeviceName(savedDevice.name);
      // We cannot auto-reconnect completely without user gesture in most browsers, 
      // but we can set the name. The 'connectedDevice' object won't be valid though.
      // So effectively, we might need to ask user to reconnect.
      // For this refactor, I will leave auto-reconnect logic minimal 
      // as the original code didn't actually re-establish gatt connection automatically on refresh (browser restriction).
    }
  }, []);


  // Simulation Logic
  useEffect(() => {
    let intervalId;
    if (isSimulating) {
        let tick = 0;
        intervalId = setInterval(() => {
            tick += 0.1;

            // Simulate Walking Data
            // 1. Temp: 36.5 - 37.5
            const temp = (37 + Math.sin(tick * 0.1) * 0.5 + (Math.random() - 0.5) * 0.1).toFixed(2);
            
            // 2. Humidity: 45 - 55
            const hum = (50 + Math.cos(tick * 0.05) * 5).toFixed(2);

            // 15. BPM: 80 - 100 (elevated due to walking)
            const bpm = Math.round(90 + Math.sin(tick * 0.5) * 10 + (Math.random() - 0.5) * 2);

            // IMU Simulation (Walking pattern ~2 steps/sec -> 2Hz)
            const stepFreq = 2; // Hz
            // Vertical Accel (Y) - Gravity + Step
            const ay = (1.0 + 0.2 * Math.cos(2 * Math.PI * stepFreq * (tick / 10))).toFixed(2); // tick is 0.1s? No wait. 
            // If interval is 100ms (0.1s), tick+=0.1 means tick is in seconds.
            // Frequency 2Hz is correct.
            
            // Forward Accel (Z)
            const az = (0.3 * Math.sin(2 * Math.PI * stepFreq * tick)).toFixed(2);

            // Lateral Accel (X)
            const ax = (0.05 * Math.sin(2 * Math.PI * (stepFreq / 2) * tick)).toFixed(2); // Half freq for left/right sway

            // Gyro (some noise + rotation)
            const gx = (Math.sin(tick) * 10).toFixed(2);
            const gy = (Math.cos(tick) * 5).toFixed(2);
            const gz = ((Math.random() - 0.5) * 2).toFixed(2);

            // Construct Data Array
            // Index Mapping based on Charts:
            // 1: Temp
            // 2: Hum
            // 3-5: Internal Accel (X, Y, Z) (Wait, IMUChart uses baseIndex. Int=3, Ext=9)
            // 6-8: Internal Gyro (X, Y, Z)
            // 9-11: External Accel
            // 12-14: External Gyro
            // 15: BPM
            
            const newData = [];
            for(let i=0; i<20; i++) newData[i] = 0;

            newData[1] = temp;
            newData[2] = hum;
            
            // Internal IMU
            newData[3] = ax;
            newData[4] = ay;
            newData[5] = az;
            newData[6] = gx;
            newData[7] = gy;
            newData[8] = gz;

            // External IMU (Opposite phase for leg/arm swing maybe?)
            newData[9] = (-ax).toFixed(2);
            newData[10] = ay; // Gravity same
            newData[11] = (-az).toFixed(2);
            newData[12] = (-gx).toFixed(2);
            newData[13] = (-gy).toFixed(2);
            newData[14] = gz;

            newData[15] = bpm;

            setSensorData(newData);

        }, 100); // 100ms update rate
    }

    return () => clearInterval(intervalId);
  }, [isSimulating]);

  return (
    <BluetoothContext.Provider value={{ 
        connectedDevice, 
        setConnectedDevice, 
        sensorData, 
        updateSensorData, 
        isSimulating, 
        toggleSimulation,
        connectToSmartSuit,
        disconnectDevice,
        deviceName,
        error
    }}>
      {children}
    </BluetoothContext.Provider>
  );
};

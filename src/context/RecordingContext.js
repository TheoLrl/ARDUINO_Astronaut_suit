import React, { createContext, useContext, useState, useRef, useEffect } from "react";
import { useBluetooth } from "../BluetoothContext";

const RecordingContext = createContext();

export const useRecording = () => useContext(RecordingContext);

export const RecordingProvider = ({ children }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingStartTime, setRecordingStartTime] = useState(null);
  const { sensorData, isSimulating } = useBluetooth();
  const recordedDataRef = useRef([]);

  // Capture data when recording
  useEffect(() => {
    if (isRecording && sensorData && sensorData.length >= 16) {
        // Format: Timestamp, Temp, Hum, AccelInt(X,Y,Z), GyroInt(X,Y,Z), AccelExt(...), GyroExt(...), BPM
        // SensorData Index 1 is Temp. Index 0 is ignored/start byte.
        const timestamp = Date.now();
        const entry = [
            timestamp,
            sensorData[1], // Temp
            sensorData[2], // Hum
            sensorData[3], sensorData[4], sensorData[5], // Int Accel
            sensorData[6], sensorData[7], sensorData[8], // Int Gyro
            sensorData[9], sensorData[10], sensorData[11], // Ext Accel
            sensorData[12], sensorData[13], sensorData[14], // Ext Gyro
            sensorData[15] // BPM
        ];
        recordedDataRef.current.push(entry);
    }
  }, [sensorData, isRecording]);

  const toggleRecording = () => {
    if (!isRecording) {
      // Start Recording
      recordedDataRef.current = []; // Clear previous data
      setRecordingStartTime(Date.now());
      setIsRecording(true);
    } else {
      // Stop Recording
      setIsRecording(false);
      saveDataToLocalStorage();
      setRecordingStartTime(null);
    }
  };

  // Save to Data to Local Storage
  const saveDataToLocalStorage = () => {
    const data = recordedDataRef.current;
    if (data.length === 0) {
        alert("No data recorded to save.");
        return;
    }

    // Determine Metadata
    const endTime = Date.now();
    const durationSec = Math.floor((endTime - recordingStartTime) / 1000);
    const type = isSimulating ? "SIM" : "REAL";
    
    // Format Date: YYYYMMDD-HHMM
    const now = new Date();
    const pad = (n) => n.toString().padStart(2, '0');
    const dateStr = `${now.getFullYear()}${pad(now.getMonth()+1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;

    // Generate ID
    const currentList = JSON.parse(localStorage.getItem("fileList")) || [];
    let nextId = 1;
    if (currentList.length > 0) {
        // Extract IDs from filenames: recording_{id}_...
        // We can just count + 1 or find max.
        // Simple counter approach using a separate key for clarity, or heuristics.
        // Let's use heuristics from file count or max existing ID if we parse.
        // For simplicity: localStorage.getItem("maxRecordingId")
        const maxId = parseInt(localStorage.getItem("maxRecordingId") || "0");
        nextId = maxId + 1;
    }
    localStorage.setItem("maxRecordingId", nextId.toString());
    const idStr = nextId.toString().padStart(2, '0');

    // Filename: recording_{id}_{type}_{date}_{duration}.csv
    const filename = `recording_${idStr}_${type}_${dateStr}_${durationSec}s.csv`;

    // Define Headers
    const headers = [
        "Timestamp", "Temp", "Humidity", 
        "Int_Accel_X", "Int_Accel_Y", "Int_Accel_Z", 
        "Int_Gyro_X", "Int_Gyro_Y", "Int_Gyro_Z",
        "Ext_Accel_X", "Ext_Accel_Y", "Ext_Accel_Z", 
        "Ext_Gyro_X", "Ext_Gyro_Y", "Ext_Gyro_Z",
        "BPM"
    ];

    // Convert to CSV string
    const csvContent = [
        headers.join(";"),
        ...data.map(row => row.join(";"))
    ].join("\n");

    // Save to Local Storage
    try {
        localStorage.setItem(filename, csvContent);
        
        // Update List
        const updatedList = [...currentList, filename];
        localStorage.setItem("fileList", JSON.stringify(updatedList));
        
        alert(`Recording saved: ${filename}`);
    } catch (e) {
        console.error("Storage Error:", e);
        alert("Failed to save recording. Storage might be full.");
    }
  };

  return (
    <RecordingContext.Provider value={{ isRecording, toggleRecording, recordingStartTime }}>
      {children}
    </RecordingContext.Provider>
  );
};

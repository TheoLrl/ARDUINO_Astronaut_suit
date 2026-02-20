import React, { useState, useEffect } from "react";
import BoutonConnexion from "../Petits_objets/BoutonConnexion";
import { useBluetooth } from "../BluetoothContext";
import './Connexion.css';

function Connexion() {
  const { connectedDevice, updateSensorData, sensorData, connectToSmartSuit, disconnectDevice, deviceName, error } = useBluetooth();
  
  // Note: deviceName and error are now coming from context, so we don't need local state for them.
  // We keep recording state local here as per original design, or if we want it global we'd use RecordingContext 
  // (which exists but seemed to be used in Header). The original Connexion.js had its own recording logic which was saved to local storage.
  // The user didn't ask to merge recording logic, but typically "Start Recording" in Header does the same thing?
  // Let's check: Header uses `useRecording`. `Connexion.js` had its own `recording` state.
  // Ideally these should be merged, but to follow the prompt strictly: "Connexion... maybe there is no need for a full tab...".
  // I will keep the recording logic here for now to avoid breaking existing functionality if they use this tab for debugging.
  // BUT the Header "Start Recording" likely uses RecordingContext.
  
  const [recording, setRecording] = useState(false);
  const [recordedData, setRecordedData] = useState([]);

  // --- Enregistrement automatique des données ---
  useEffect(() => {
    // On enregistre les données uniquement si l'enregistrement est en cours et qu'il y a des nouvelles données
    if (recording && sensorData && sensorData.length > 0) {
      const timestamp = new Date().toISOString();
      const line = [timestamp, ...sensorData];
      setRecordedData((prev) => [...prev, line]);
      console.log("📈 Nouvelle donnée ajoutée :", line);
    }
  }, [sensorData, recording]);

  const toggleRecordingLocal = () => {
    if (recording) {
      setRecording(false); // Arrêter l'enregistrement

      // Sauvegarder les données dans localStorage une fois l'enregistrement terminé
      const date = new Date();
      const formattedDate = `${date.getDate().toString().padStart(2, '0')}_${(date.getMonth() + 1).toString().padStart(2, '0')}_${date.getFullYear().toString().slice(2)}_${date.getHours().toString().padStart(2, '0')}${date.getMinutes().toString().padStart(2, '0')}${date.getSeconds().toString().padStart(2, '0')}`;
      const fileName = `DATA_${formattedDate}`;

      const headers = [
        "Time",
        "timestamp_ms",
        "temperature_C",
        "humidity_percent",
        "accel_bmi270_x",
        "accel_bmi270_y",
        "accel_bmi270_z",
        "gyro_bmi270_x",
        "gyro_bmi270_y",
        "gyro_bmi270_z",
        "accel_mpu6050_x",
        "accel_mpu6050_y",
        "accel_mpu6050_z",
        "gyro_mpu6050_x",
        "gyro_mpu6050_y",
        "gyro_mpu6050_z",
        "bpm"
      ].join(";");

      const rows = recordedData.map((row) => row.join(";"));
      const csvContent = [headers, ...rows].join("\n");

      // Sauvegarder dans le localStorage
      localStorage.setItem(fileName, csvContent);

      // Ajouter à la liste des fichiers enregistrés
      const fileList = JSON.parse(localStorage.getItem("fileList")) || [];
      fileList.push(fileName);
      localStorage.setItem("fileList", JSON.stringify(fileList));

      setRecordedData([]); // Réinitialiser les données après sauvegarde
      console.log("📂 Données sauvegardées sous le fichier :", fileName);
    } else {
      setRecordedData([]); // Réinitialiser les données avant de commencer un nouvel enregistrement
      console.log("🔴 Démarrage de l'enregistrement");
      setRecording(true);
    }
  };

  return (
    <div className="connexion-container">
      <h1>👩‍🚀SmartSuit</h1>

      <BoutonConnexion
        onClick={connectedDevice ? disconnectDevice : connectToSmartSuit}
        connected={!!connectedDevice}
        deviceName={deviceName}
        error={error}
      />

      {/* Enregistrement des données */}
      {connectedDevice && (
        <div className="record-controls" style={{ marginTop: "2em" }}>
          <button onClick={toggleRecordingLocal}>
            {recording ? "🛑 Stop Record" : "🎬 Start Record"}
          </button>

          {/* Affichage du message avant l'enregistrement */}
          {!recording && (
            <div>
              <p className="info-text">
                The file will be available in your files once the recording is finished.
              </p>
            </div>
          )}

          {/* Affichage du message quand l'enregistrement est en cours */}
          {recording && (
            <div>
              <p style={{ color: "green", marginTop: "1em" }}>
                ⏺ Recording in progress… {recordedData.length} lines
              </p>
              <p className="info-text">
                Please stay on this page for the recording to be valid.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );

}

export default Connexion;

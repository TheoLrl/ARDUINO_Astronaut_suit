import React, { useEffect, useState } from 'react';
import './Files.css';

function Files() {
  const [fileList, setFileList] = useState([]);

  // Charger et valider les fichiers depuis le localStorage
  useEffect(() => {
    const storedFiles = JSON.parse(localStorage.getItem("fileList")) || [];
    const validFiles = storedFiles.filter(file => localStorage.getItem(file) !== null).reverse();
    setFileList(validFiles);
  }, []);

  // Télécharger un fichier
  const downloadCSV = (fileName) => {
    const csvContent = localStorage.getItem(fileName);
    if (!csvContent) return;

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Supprimer un fichier
  const deleteFile = (fileName) => {
    if (window.confirm(`Are you sure you want to delete ${fileName}?`)) {
      localStorage.removeItem(fileName);

      const currentList = JSON.parse(localStorage.getItem("fileList")) || [];
      const updatedFileList = currentList.filter((file) => file !== fileName);

      localStorage.setItem("fileList", JSON.stringify(updatedFileList));
      setFileList(updatedFileList);
    }
  };

  // Parse Filename to Metadata
  const parseFilename = (filename) => {
    try {
        // Format: recording_{id}_{type}_{date}_{duration}.csv
        const parts = filename.split('_');
        if (parts.length < 5) return { id: '?', type: 'Unknown', date: 'Unknown', duration: '?', raw: filename };

        const id = parts[1];
        const type = parts[2] === "SIM" ? "Simulation" : "Real Sensor Data";
        
        // Date Parsing (YYYYMMDD-HHMM)
        const dStr = parts[3];
        const dateObj = new Date(
            dStr.substring(0,4), 
            dStr.substring(4,6)-1, 
            dStr.substring(6,8), 
            dStr.substring(9,11), 
            dStr.substring(11,13)
        );
        const dateDisplay = dateObj.toLocaleDateString() + ' ' + dateObj.toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' });

        const duration = parts[4].replace('.csv', '');

        return { id, type, date: dateDisplay, duration, raw: filename };
    } catch (e) {
        return { id: '?', type: 'Unknown', date: 'Unknown', duration: '?', raw: filename };
    }
  };

  return (
    <div className="files-container">
      <h1 className="files-title" style={{ color: '#F3F4F6', marginBottom:'1.5rem' }}>📁 Mission Recordings</h1>
      
      {fileList.length === 0 ? (
        <div style={{ textAlign: 'center', color: '#6B7280', marginTop: '2rem' }}>
            <p>No mission data recorded yet.</p>
        </div>
      ) : (
        <div className="card-glass" style={{ padding: '0', overflow: 'hidden' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '0.5fr 1.5fr 1.5fr 1fr 1fr', padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', color: '#9CA3AF', fontSize: '0.85rem', fontWeight: 'bold', textTransform: 'uppercase' }}>
                <div>ID</div>
                <div>Type</div>
                <div>Date</div>
                <div>Duration</div>
                <div style={{ textAlign: 'right' }}>Actions</div>
            </div>
            
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {fileList.map((file, index) => {
                  const meta = parseFilename(file);
                  return (
                    <li key={index} style={{ 
                        display: 'grid', 
                        gridTemplateColumns: '0.5fr 1.5fr 1.5fr 1fr 1fr', 
                        padding: '1rem', 
                        borderBottom: '1px solid rgba(255,255,255,0.05)', 
                        alignItems: 'center',
                        color: '#F3F4F6'
                    }}>
                      <div style={{ fontFamily: 'monospace', color: '#6B7280' }}>#{meta.id}</div>
                      <div>
                          <span style={{ 
                              padding: '0.2rem 0.5rem', 
                              borderRadius: '4px', 
                              fontSize: '0.75rem', 
                              backgroundColor: meta.type === "Simulation" ? 'rgba(245, 158, 11, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                              color: meta.type === "Simulation" ? '#F59E0B' : '#3B82F6'
                          }}>
                              {meta.type}
                          </span>
                      </div>
                      <div style={{ fontSize: '0.9rem' }}>{meta.date}</div>
                      <div style={{ fontFamily: 'monospace' }}>{meta.duration}</div>
                      <div style={{ textAlign: 'right', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <button 
                            onClick={() => downloadCSV(file)}
                            style={{ background: 'transparent', border: '1px solid #3B82F6', color: '#3B82F6', padding: '0.25rem 0.5rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}
                        >
                            Download
                        </button>
                        <button 
                            onClick={() => deleteFile(file)}
                            style={{ background: 'transparent', border: '1px solid #EF4444', color: '#EF4444', padding: '0.25rem 0.5rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}
                        >
                            Delete
                        </button>
                      </div>
                    </li>
                  );
              })}
            </ul>
        </div>
      )}
    </div>
  );
}

export default Files;

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import { RecordingProvider } from './context/RecordingContext';
import Layout from './components/Layout/Layout';

// Pages
import Dashboard from './Pages/Dashboard';
import BPM from './Pages/BPM';
import BMI from './Pages/BMI';
import IMU from './Pages/IMU';
import Temperature from './Pages/Temp';
import Files from './Pages/Files';
import Connexion from './Pages/Connexion';

function App() {
  return (
    <RecordingProvider>
      <Router>
        <Layout>
          <Routes>
            {/* Main Dashboard */}
            <Route path="/" element={<Dashboard />} />
            
            {/* Detailed Views */}
            <Route path="/bpm" element={<BPM />} />
            <Route path="/bmi" element={<BMI />} />
            <Route path="/imu" element={<IMU />} />
            <Route path="/temperature" element={<Temperature />} />
            <Route path="/files" element={<Files />} />
            <Route path="/connexion" element={<Connexion />} />
            
            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Layout>
      </Router>
    </RecordingProvider>
  );
}

export default App;

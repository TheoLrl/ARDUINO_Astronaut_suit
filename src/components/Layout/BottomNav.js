import React from 'react';
import { NavLink } from 'react-router-dom';
import { FaHeartbeat, FaFileAlt, FaTemperatureHigh, FaHome } from 'react-icons/fa';
import { GiBodyHeight } from 'react-icons/gi';
import { MdSensors } from 'react-icons/md';
import './BottomNav.css';

const BottomNav = () => {
  return (
    <nav className="bottom-nav">
      <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} end>
        <FaHome className="nav-icon" />
        <span className="nav-label">Home</span>
      </NavLink>

      <NavLink to="/bpm" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <FaHeartbeat className="nav-icon" />
        <span className="nav-label">BPM</span>
      </NavLink>

      <NavLink to="/temperature" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <FaTemperatureHigh className="nav-icon" />
        <span className="nav-label">Env</span>
      </NavLink>

      <NavLink to="/bmi" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <GiBodyHeight className="nav-icon" />
        <span className="nav-label">IMU Seated</span>
      </NavLink>

      <NavLink to="/imu" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <MdSensors className="nav-icon" />
        <span className="nav-label">IMU Suit</span>
      </NavLink>
      
       <NavLink to="/files" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <FaFileAlt className="nav-icon" />
        <span className="nav-label">Files</span>
      </NavLink>
    </nav>
  );
};

export default BottomNav;

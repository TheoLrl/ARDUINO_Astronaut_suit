import React from "react";
import { NavLink } from "react-router-dom";
import {
  FaHeartbeat,
  FaFileAlt,
  FaTemperatureHigh,
  FaRocket,
  FaHome,
} from "react-icons/fa";
import { GiBodyHeight } from "react-icons/gi";
import { MdSensors } from "react-icons/md";
import "./Sidebar.css";

const Sidebar = () => {
  return (
    <nav className="sidebar">
      <div className="sidebar-header">
        <FaRocket className="sidebar-logo-icon" />
        <h2 className="sidebar-title">
          Smart Suit<span className="version">V2</span>
        </h2>
      </div>

      <div className="sidebar-menu">
        <p className="menu-label">MISSION CONTROL</p>
        <NavLink
          to="/"
          className={({ isActive }) => `menu-item ${isActive ? "active" : ""}`}
          end
        >
          <FaHome className="menu-icon" />
          <span>Dashboard</span>
        </NavLink>

        <p className="menu-label">SENSORS</p>
        <NavLink
          to="/bpm"
          className={({ isActive }) => `menu-item ${isActive ? "active" : ""}`}
        >
          <FaHeartbeat className="menu-icon" />
          <span>Heart Rate</span>
        </NavLink>

        <NavLink
          to="/temperature"
          className={({ isActive }) => `menu-item ${isActive ? "active" : ""}`}
        >
          <FaTemperatureHigh className="menu-icon" />
          <span>Environment</span>
        </NavLink>

        <NavLink
          to="/bmi"
          className={({ isActive }) => `menu-item ${isActive ? "active" : ""}`}
        >
          <GiBodyHeight className="menu-icon" />
          <span>Internal IMU</span>
        </NavLink>

        <NavLink
          to="/imu"
          className={({ isActive }) => `menu-item ${isActive ? "active" : ""}`}
        >
          <MdSensors className="menu-icon" />
          <span>External IMU</span>
        </NavLink>

        <p className="menu-label">SYSTEM</p>
        <NavLink
          to="/files"
          className={({ isActive }) => `menu-item ${isActive ? "active" : ""}`}
        >
          <FaFileAlt className="menu-icon" />
          <span>Recordings</span>
        </NavLink>
      </div>
    </nav>
  );
};

export default Sidebar;

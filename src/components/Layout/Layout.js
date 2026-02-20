import React from "react";
import { useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import BottomNav from "./BottomNav";
import Header from "../Header/Header";
import "./Layout.css";

const Layout = ({ children }) => {
  const location = useLocation();
  const isDashboard = location.pathname === "/";

  return (
    <div className="app-layout">
      {/* Global Header - Visible on all screens */}
      <Header />

      <div className="layout-body">
        {/* Desktop Sidebar - Hidden on Mobile */}
        <div className="layout-sidebar">
          <Sidebar />
        </div>

        {/* Main Content Area */}
        <main className="layout-content">{children}</main>
      </div>

      {/* Mobile Bottom Navigation - Hidden on Desktop */}
      <div className="layout-bottom-nav">
        <BottomNav />
      </div>
    </div>
  );
};

export default Layout;

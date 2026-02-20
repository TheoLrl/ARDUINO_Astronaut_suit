import React from 'react';
import HeartRateChart from '../components/Charts/HeartRateChart';
import EnvironmentChart from '../components/Charts/EnvironmentChart';
import IMUChart from '../components/Charts/IMUChart';
import './Dashboard.css';

const Dashboard = () => {

  return (
    <div className="dashboard-container">
      
      <div className="dashboard-grid">
        <div className="dashboard-card card-glass">
          <h3>Heart Rate</h3>
          <div style={{ flex: 1, position: 'relative', minHeight: 0 }}>
             <HeartRateChart showValue={true} isDashboard={true} />
          </div>
        </div>
        <div className="dashboard-card card-glass">
            <h3>Environment</h3>
            <div style={{ flex: 1, position: 'relative', minHeight: 0 }}>
                <EnvironmentChart showValue={true} isDashboard={true} />
            </div>
        </div>
        <div className="dashboard-card card-glass">
            <h3>Internal IMU</h3>
            <div style={{ flex: 1, position: 'relative', minHeight: 0 }}>
                <IMUChart baseIndex={3} labelPrefix="Int" isDashboard={true} />
            </div>
        </div>
         <div className="dashboard-card card-glass">
            <h3>External IMU</h3>
            <div style={{ flex: 1, position: 'relative', minHeight: 0 }}>
                <IMUChart baseIndex={9} labelPrefix="Ext" isDashboard={true} />
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

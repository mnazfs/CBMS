import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../index.css";

function DrvDash() {
  const navigate = useNavigate();
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;
  
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [ notifRes ] = await Promise.all([
        fetch("http://localhost:5000/api/notifications")
      ]);

      const [notifData] = await Promise.all([
        notifRes.json()
      ]);

      setNotifications(notifData);
    } catch (err) {
      console.error("❌ Error fetching data:", err);
      setError("Failed to load data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    fetchData();
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  if (!user) {
    return (
      <div className="background">
        <p>
          No user data found. Please <button onClick={handleLogout}>log in again</button>.
        </p>
      </div>
    );
  }

  return (
    <div className="background">
      <h1 className="title">Driver Dashboard</h1>
      <div className="dash-content-wrapper">
        {/* Header Section */}
        <div className="header-section">
          <div className="profile-menu-container">
            <button 
              className="profile-button"
              onClick={() => navigate("/DrvProfile", { state: { user } })}
            >
              <svg viewBox="0 0 24 24" className="profile-icon">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
              </svg>
            </button>
          </div>
          <h2 className="profile-name">{user?.fullName} 🚍</h2>
        </div>

        <div className="dashboard-container">
          {/* Main Content */}
          <div className="main-content">
            {/* Allocations Section */}
            <div className="click-section" onClick={() => navigate("/DrvAllocation")}>
              <h2>Bus Allocations</h2>
            </div>

            {/* Maintenance Section */}
            <div className="click-section" onClick={() => navigate("/DrvMaintenance")}>
              <h2>Maintenance Log</h2>
            </div>

            {/* QR Code Section */}
            <div className="click-section" onClick={() => navigate("/QRScanner")}>
              <h2>Code Scanner</h2>
            </div>

            {/* Fuel Bill Entry Section */}
            <div className="click-section" onClick={() => navigate("/FuelBillEntry")}>
              <h2>Fuel Bill Entry</h2>
            </div>
          </div>

          {/* Notifications Panel */}
          <div className="notifications-panel">
            <h2 className="notification-header">Notifications</h2>
            {loading ? (
              <div className="loading">Loading notifications...</div>
            ) : error ? (
              <div className="error">{error}</div>
            ) : (
              <div>
                {notifications.length > 0 ? (
                  <ul className="notifications-list">
                    {notifications.map((note) => (
                      <li key={note._id} className="notification-item">
                        <div className="notification-content">{note.message}</div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="no-data-message">
                    <p>No new notifications</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Logout Button */}
        <button onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </div>
    </div>
  );
}

export default DrvDash;

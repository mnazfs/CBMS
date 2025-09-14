import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../index.css";

function StfDash() {
  const navigate = useNavigate();
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;
  
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      const notifRes = await fetch("http://localhost:5000/api/notifications");

      if (!notifRes.ok) {
        throw new Error(`Notifications error: ${notifRes.statusText}`);
      }

      const notifData = await notifRes.json();
      setNotifications(notifData);
      setError(null);
    } catch (err) {
      console.error("❌ Error fetching data:", err);
      setError(err.message);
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
        <div className="no-data-message">
          No user data found. Please{" "}
          <button onClick={() => navigate("/")}>log in again</button>.
        </div>
      </div>
    );
  }

  return (
    <div className="background">
      <h1 className="title">Staff Dashboard</h1>
      <div className="dash-content-wrapper">
        <div className="header-section">
          <div className="profile-menu-container">
            <button 
              className="profile-button"
              onClick={() => navigate("/StfProfile", { state: { user } })}
            >
              <svg viewBox="0 0 24 24" className="profile-icon">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
              </svg>
            </button>
          </div>
          <h2 className="profile-name">{user.firstName} {user.lastName}</h2>
        </div>

        <div className="dashboard-container">
          {/* Main Dashboard Content */}
          <div className="main-content">
            {/* E-Pass Section */}
            <div className="click-section" onClick={() => navigate("/DailyTicketRequest", { state: { user } })}>
              <h2>Daily Ticket</h2>
            </div>

            {/* Bus Schedule Section */}
            <div className="click-section" onClick={() => navigate("/BusSchedule")}>
              <h2>Bus Schedule</h2>
            </div>
          </div>

          {/* Notifications Panel */}
          <div className="notifications-panel">
            <h2 className="notification-header">Notifications</h2>
            {loading ? (
              <p>Loading notifications...</p>
            ) : error ? (
              <p className="error">{error}</p>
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

export default StfDash;
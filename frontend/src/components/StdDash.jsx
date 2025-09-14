import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../index.css";
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";

function StdDash() {
  const navigate = useNavigate();
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  const [notifications, setNotifications] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [absenceSuccess, setAbsenceSuccess] = useState(false);

  const fetchData = async () => {
    try {
      const [notifRes, allocationRes] = await Promise.all([
        fetch("http://localhost:5000/api/notifications"),
        fetch("http://localhost:5000/api/allocations"),
      ]);

      const [notifData, allocationData] = await Promise.all([
        notifRes.json(),
        allocationRes.json(),
      ]);

      setNotifications(notifData);
      setAllocations(allocationData);
    } catch (err) {
      console.error("❌ Error fetching data:", err);
      setError("Failed to load data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchData();
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const navigateToBusSchedule = () => {
    navigate("/BusSchedule");
  };

  const markAttendance = async (allocationId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/mark-attendance/${allocationId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: user.email }),
      });

      const data = await response.json();
      console.log("Server Response:", data);

      if (response.ok) {
        alert("Attendance marked successfully!");
        fetchData();
      } else {
        alert(data.message || "Failed to mark attendance.");
      }
    } catch (error) {
      console.error("Error marking attendance:", error);
      alert("Failed to mark attendance. Please try again.");
    }
  };

  const markAbsence = async () => {
    try {
      if (!startDate) {
        alert("Please select a date");
        return;
      }

      const dates = [];
      let currentDate = new Date(startDate);
      const lastDate = endDate || startDate;

      while (currentDate <= lastDate) {
        if (currentDate.getDay() !== 0 && currentDate.getDay() !== 6) { // Skip weekends
          dates.push(new Date(currentDate));
        }
        currentDate.setDate(currentDate.getDate() + 1);
      }

      const response = await fetch("http://localhost:5000/api/student/mark-absence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: user._id,
          dates: dates
        }),
      });

      if (!response.ok) throw new Error("Failed to mark absence");
      
      setAbsenceSuccess(true);
      setTimeout(() => setAbsenceSuccess(false), 3000);
      setStartDate(null);
      setEndDate(null);
    } catch (error) {
      console.error("Error marking absence:", error);
      alert("Failed to mark absence");
    }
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
      <h1 className="title">Student Dashboard</h1>
      <div className="dash-content-wrapper">
        <div className="header-section">
          <div className="profile-menu-container">
            <button 
              className="profile-button"
              onClick={() => navigate("/StdProfile", { state: { user } })}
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
            {/* E-Pass Button */}
            <div className="click-section" onClick={() => navigate("/EPass", { state: { user } })}>
              <h2>E-Pass</h2>
            </div>

            {/* Bus Schedule */}
            <div className="click-section" onClick={() => navigate("/BusSchedule")}>
              <h2>Bus Schedule</h2>
            </div>

            <div className="click-section" onClick={() => navigate("/StdAbsent", { state: { user } })}>
              <h2>Mark Absence</h2>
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

export default StdDash;

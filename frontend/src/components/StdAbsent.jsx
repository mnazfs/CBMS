import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../index.css";
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";

function StdAbsent() {
    const navigate = useNavigate();
    const storedUser = localStorage.getItem("user");
    const user = storedUser ? JSON.parse(storedUser) : null;

  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [absenceSuccess, setAbsenceSuccess] = useState(false);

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
            <div className="content-wrapper">
        <div className="absence-section">
            <h2>Mark Absence</h2>
            <div className="date-picker-container">
              <DatePicker
                selected={startDate}
                onChange={(date) => setStartDate(date)}
                minDate={new Date()}
                placeholderText="Select start date"
              />
              <DatePicker
                selected={endDate}
                onChange={(date) => setEndDate(date)}
                minDate={startDate || new Date()}
                placeholderText="Select end date (optional)"
                disabled={!startDate}
              />
            </div>
            <button onClick={markAbsence}>Mark Absence</button>
            {absenceSuccess && <p className="success-message">Absence marked successfully!</p>}
        </div>
        </div>
        </div>
    );
}

export default StdAbsent;

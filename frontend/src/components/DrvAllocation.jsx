import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import QrScanner from 'qr-scanner';
import "../index.css";

function DrvAllocation() {
  const navigate = useNavigate();
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;
  
  const [allocations, setAllocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [allocation, setAllocation] = useState(null);
  const [trackingSession, setTrackingSession] = useState(null);
  const [currentStop, setCurrentStop] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [passStatus, setPassStatus] = useState(null);
  const videoRef = useRef(null);
  const scannerRef = useRef(null);

  useEffect(() => {
    const fetchAllocations = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/allocations/driver/${user.fullName}`);
        if (!response.ok) throw new Error('Failed to fetch allocations');
        const data = await response.json();
        setAllocations(data);
        setAllocation(data.length > 0 ? data[0] : null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchAllocations();
  }, [user]);

  useEffect(() => {
    if (allocation) {
      fetchTrackingStatus();
    }
  }, [allocation]);

  useEffect(() => {
    if (showScanner && videoRef.current) {
      // Initialize QR scanner
      scannerRef.current = new QrScanner(
        videoRef.current,
        async result => {
          try {
            const data = JSON.parse(result.data);
            console.log('Scanned QR Code:', data);

            // Fetch student data
            const response = await fetch(`http://localhost:5000/api/students/${data.userId}`);
            if (!response.ok) throw new Error('Failed to fetch student data');
            const student = await response.json();

            // Check if the student has a valid bus pass
            if (student.hasEPass) {
              setPassStatus('valid');
              await handleQRScan(result.data, currentStop);
              console.log('QR code scanned successfully');
            } else {
              setPassStatus('invalid');
            }
          } catch (err) {
            setError('Failed to process QR code');
            console.error('Error processing QR code:', err);
          }
        },
        {
          highlightScanRegion: true,
          highlightCodeOutline: true,
        }
      );

      // Start scanning
      scannerRef.current.start().catch(err => {
        setError('Error accessing camera');
        console.error('Scanner start error:', err);
      });

      // Cleanup
      return () => {
        if (scannerRef.current) {
          scannerRef.current.destroy();
        }
      };
    }
  }, [showScanner, currentStop]);

  const fetchTrackingStatus = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/tracking/${allocation._id}`);
      const data = await response.json();
      setTrackingSession(data);
      if (data) {
        setCurrentStop(data.currentStop);
        setShowScanner(data.status === 'in_progress');
      }
    } catch (error) {
      console.error('Error fetching tracking status:', error);
    }
  };

  const handleStartJourney = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/tracking/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          busAllocationId: allocation._id,
          startingStop: allocation.from
        }),
      });

      const data = await response.json();
      setTrackingSession(data);
      setCurrentStop(allocation.from);
      setShowScanner(true);
    } catch (error) {
      console.error('Error starting journey:', error);
      setError('Failed to start journey');
    }
  };

  const handleQRScan = async (qrData, stop) => {
    try {
      const response = await fetch('http://localhost:5000/api/tracking/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          trackingId: trackingSession._id,
          qrData,
          busStop: stop
        }),
      });

      const data = await response.json();
      setTrackingSession(data);
      setCurrentStop(data.currentStop);
    } catch (error) {
      console.error('Error scanning QR:', error);
      setError('Failed to process QR code');
    }
  };

  const handleCompleteJourney = async () => {
    try {
      // Complete the journey
      const response = await fetch('http://localhost:5000/api/tracking/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          trackingId: trackingSession._id
        }),
      });

      const data = await response.json();
      setTrackingSession(data);
      setShowScanner(false);

      // Delete the allocation
      await fetch(`http://localhost:5000/api/allocations/${allocation._id}`, {
        method: 'DELETE',
      });

      alert('Journey completed and allocation deleted successfully!');
      setAllocation(null); // Clear the current allocation
      fetchAllocations(); // Refresh the allocations list
    } catch (error) {
      console.error('Error completing journey:', error);
      setError('Failed to complete journey');
    }
  };

  return (
    <div className="background">
      <div className="wrapper">
        <div className="section">
          <h2>Your Bus Allocations</h2>
          {loading ? (
            <div className="loading">Loading...</div>
          ) : error ? (
            <div className="error">{error}</div>
          ) : (
            <>
              {allocations.length > 0 ? (
                <table>
                  <thead>
                    <tr>
                      <th>Bus No</th>
                      <th>Route</th>
                      <th>Starting Time</th>
                      <th>Students Count</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allocations.map((alloc) => (
                      <tr key={alloc._id}>
                        <td>{alloc.busNo}</td>
                        <td>{alloc.from} ➝ {alloc.destination}</td>
                        <td>{alloc.startingTime}</td>
                        <td>{alloc.numberOfStudents}</td>
                        <td>{alloc.timeSlot}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="no-data-message">
                  <p>No allocations found</p>
                </div>
              )}
            </>
          )}
        </div>

        <div className="section">
          <h2>Bus Allocation Details</h2>
          <div className="allocation-details">
            <p><strong>Bus Number:</strong> {allocation?.busNo}</p>
            <p><strong>Route:</strong> {allocation?.from} → {allocation?.destination}</p>
            <p><strong>Starting Time:</strong> {allocation?.startingTime}</p>
            <p><strong>Status:</strong> {trackingSession ? trackingSession.status : 'Not started'}</p>
            {currentStop && <p><strong>Current Stop:</strong> {currentStop}</p>}
          </div>

          {!trackingSession && (
            <button 
              onClick={handleStartJourney}
              className="start-journey-btn"
            >
              Start Journey
            </button>
          )}

          {showScanner && (
            <div className="tracking-section">
              <h3>Scan Passenger QR Code</h3>
              <div className="scanner-view">
                <video ref={videoRef}></video>
              </div>
              {passStatus && (
                <div className={`pass-status ${passStatus}`}>
                  {passStatus === 'valid' ? 'Valid Bus Pass' : 'Invalid Bus Pass'}
                </div>
              )}
              <button 
                onClick={handleCompleteJourney}
                className="complete-journey-btn"
              >
                Complete Journey
              </button>
            </div>
          )}

          {error && <div className="error-message">{error}</div>}
        </div>
      </div>
      <button 
          className="back-button"
          onClick={() => navigate("/DrvDash")}
          style={{ position: 'absolute', bottom: '20px', right: '20px' }}
        >
          ← Back to Dashboard
        </button>
    </div>
  );
}

export default DrvAllocation;
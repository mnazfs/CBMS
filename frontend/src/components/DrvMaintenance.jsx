import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../index.css";

function DrvMaintenance() {
  const navigate = useNavigate();
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  const [buses, setBuses] = useState([]);
  const [selectedBus, setSelectedBus] = useState('');
  const [description, setDescription] = useState('');
  const [customDescription, setCustomDescription] = useState('');
  const [ongoingMaintenance, setOngoingMaintenance] = useState([]);
  const [success, setSuccess] = useState(null);
  const [maintenanceCost, setMaintenanceCost] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [showCostForm, setShowCostForm] = useState(false);
  const [selectedMaintenanceId, setSelectedMaintenanceId] = useState(null);

  // Predefined maintenance descriptions
  const maintenanceTypes = [
    'Tyre Pressure Check',
    'Tyre Change',
    'Engine Repair',
    'Paint Job',
    'Oil Change',
    'Brake Service',
    'General Service',
    'Custom'
  ];

  useEffect(() => {
    let isMounted = true; // Track if component is mounted

    const fetchBuses = async () => {
      if (!isMounted) return;
      
      try {
        const response = await fetch('http://localhost:5000/api/buses/available');
        
        if (!isMounted) return; // Stop if component unmounted
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        if (isMounted) setBuses(data);
      } catch (error) {
        console.error('Error fetching buses:', error);
        if (isMounted) setError('Failed to fetch buses');
      }
    };

    const fetchOngoingMaintenance = async () => {
      if (!isMounted) return;
      
      try {
        const response = await fetch('http://localhost:5000/api/maintenance/ongoing');
        
        if (!isMounted) return; // Stop if component unmounted
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        if (isMounted) setOngoingMaintenance(data);
        console.log(data);
      } catch (error) {
        console.error('Error fetching ongoing maintenance:', error);
        if (isMounted) setError('Failed to fetch ongoing maintenance');
      }
    };

    // Only run these fetch requests when component mounts or user changes
    if (user) {
      fetchOngoingMaintenance();
      fetchBuses();
    }
    
    // Cleanup function to prevent state updates after unmount
    return () => {
      isMounted = false;
    };
  }, [user]); // Only depend on user changes

  const handleMaintenanceSubmit = async (e) => {
    e.preventDefault();
    try {
      const finalDescription = description === 'Custom' ? customDescription : description;
      
      const response = await fetch("http://localhost:5000/api/maintenance", { // Remove hardcoded localhost
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          driverId: user._id,
          busNo: selectedBus,
          description: finalDescription,
          status: 'ongoing'
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to submit maintenance log");
      }

      // Reset form fields
      setSelectedBus('');
      setDescription('');
      setCustomDescription('');
      setSuccess('Maintenance log submitted successfully');
      
      // Also update ongoing maintenance and available buses (adding the full URL with localhost:5000)
      const ongoingResponse = await fetch('http://localhost:5000/api/maintenance/ongoing');
      if (ongoingResponse.ok) {
        const ongoingData = await ongoingResponse.json();
        setOngoingMaintenance(ongoingData);
      }
      
      const busesResponse = await fetch('http://localhost:5000/api/buses/available');
      if (busesResponse.ok) {
        const busesData = await busesResponse.json();
        setBuses(busesData);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleComplete = async (maintenanceId) => {
    setSelectedMaintenanceId(maintenanceId);
    setShowCostForm(true);
  };

  const handleCostSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('cost', maintenanceCost);
      if (selectedReceipt) {
        formData.append('receipt', selectedReceipt);
      }

      const response = await fetch(`http://localhost:5000/api/maintenance/${selectedMaintenanceId}/complete`, {
        method: 'PUT',
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to complete maintenance");
      }

      setSuccess('Maintenance completed successfully');
      setShowCostForm(false);
      setMaintenanceCost('');
      setSelectedReceipt(null);
      
      // Update all data at once
      const [ongoingData, busesData, logsData] = await Promise.all([
        fetch('http://localhost:5000/api/maintenance/ongoing').then(res => res.ok ? res.json() : []),
        fetch('http://localhost:5000/api/buses/available').then(res => res.ok ? res.json() : []),
        fetch(`http://localhost:5000/api/maintenance/driver/${user.credentialId || user._id}`).then(res => res.ok ? res.json() : [])
      ]);
      
      setOngoingMaintenance(ongoingData);
      setBuses(busesData);
      setMaintenanceLogs(logsData);
    } catch (error) {
      setError(error.message || 'Failed to complete maintenance');
    }
  };

  return (
    <div className="background">
      <div className="wrapper">
        <button 
          className="back-button"
          onClick={() => navigate("/DrvDash")}
          style={{ position: 'absolute', bottom: '20px', right: '20px' }}
        >
          ← Back to Dashboard
        </button>

        <div className="maintenance-log">
          <h2>Maintenance Log 🔧</h2>
          <form onSubmit={handleMaintenanceSubmit} className="maintenance-form">
            <div className="form-group">
              <select 
                value={selectedBus} 
                onChange={(e) => setSelectedBus(e.target.value)}
                required
              >
                <option value="">Select a bus</option>
                {buses.map(bus => (
                  <option key={bus._id} value={bus.busNo}>
                    {bus.busNo}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <select 
                value={description} 
                onChange={(e) => setDescription(e.target.value)}
                required
              >
                <option value="">Select maintenance type</option>
                {maintenanceTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            {description === 'Custom' && (
              <div className="form-group">
                <input
                  type="text"
                  value={customDescription}
                  onChange={(e) => setCustomDescription(e.target.value)}
                  required
                />
              </div>
            )}

            <button type="submit" className="button" onClick={handleMaintenanceSubmit}>Submit Maintenance Log</button>
          </form>

          <div className="ongoing-maintenance">
            <h3>Ongoing Maintenance</h3>
            {ongoingMaintenance.length === 0 ? (
              <p>No ongoing maintenance</p>
            ) : (
              <div className="maintenance-list">
                {ongoingMaintenance.map(maintenance => (
                  <div key={maintenance._id} className="maintenance-item">
                    <p><strong>Bus:</strong> {maintenance.busNo}</p>
                    <p><strong>Description:</strong> {maintenance.description}</p>
                    <button 
                      onClick={() => handleComplete(maintenance._id)}
                      className="complete-btn"
                    >
                      Complete Maintenance
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {showCostForm && (
            <div className="modal">
              <div className="modal-content">
                <h3>Enter Maintenance Details</h3>
                <form onSubmit={handleCostSubmit}>
                  <div className="form-group">
                    <label>Maintenance Cost:</label>
                    <input
                      type="number"
                      value={maintenanceCost}
                      onChange={(e) => setMaintenanceCost(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Upload Receipt:</label>
                    <input
                      type="file"
                      onChange={(e) => setSelectedReceipt(e.target.files[0])}
                      accept="image/*"
                    />
                  </div>
                  <div className="button-group">
                    <button type="submit">Submit</button>
                    <button 
                      type="button" 
                      onClick={() => setShowCostForm(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          

          {success && <div className="success-message">{success}</div>}
        </div>
      </div>
    </div>
  );
}

export default DrvMaintenance;
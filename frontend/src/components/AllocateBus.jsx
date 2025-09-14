import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../index.css";

function AllocateBus() {
  const navigate = useNavigate();
  const [buses, setBuses] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [selectedBus, setSelectedBus] = useState("");
  const [selectedDriver, setSelectedDriver] = useState("");
  const [selectedRoute, setSelectedRoute] = useState("");
  const [startingTime, setStartingTime] = useState("");
  const [automationStatus, setAutomationStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const responses = await Promise.all([
        fetch("http://localhost:5000/api/buses/available"),
        fetch("http://localhost:5000/api/drivers/available"),
        fetch("http://localhost:5000/api/routes"),
        fetch("http://localhost:5000/api/allocations"),
      ]);

      const failedResponse = responses.find(response => !response.ok);
      if (failedResponse) {
        throw new Error(`Failed to fetch: ${failedResponse.status}`);
      }

      const [busData, driverData, routeData, allocationData] = await Promise.all(responses.map(r => r.json()));
      setBuses(busData);
      setDrivers(driverData);
      setRoutes(routeData);
      setAllocations(allocationData);
    } catch (err) {
      console.error("❌ Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAllocateBus = async (e) => {
    e.preventDefault();

    if (!selectedBus || !selectedDriver || !selectedRoute || !startingTime) {
      alert("Please fill all fields");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/allocations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          busNo: selectedBus,
          driverName: selectedDriver,
          route: selectedRoute,
          startingTime: startingTime
        }),
      });

      if (!response.ok) throw new Error("Failed to allocate bus");

      setSelectedBus("");
      setSelectedDriver("");
      setSelectedRoute("");
      setStartingTime("");
      fetchData(); // Refresh all data
    } catch (err) {
      console.error("❌ Error allocating bus:", err);
      alert("Failed to allocate bus.");
    }
  };

  const deleteAllocation = async (id) => {
    if (!window.confirm("Are you sure you want to delete this allocation?")) return;

    try {
      await fetch(`http://localhost:5000/api/allocations/${id}`, { method: "DELETE" });
      alert("Allocation deleted successfully!");
      fetchData(); // Refresh data
    } catch (err) {
      console.error("❌ Error deleting allocation:", err);
      alert("Failed to delete allocation.");
    }
  };

  const updateStartingTime = async (id, newTime) => {
    if (!window.confirm("Are you sure you want to update the starting time?")) return;

    try {
      const response = await fetch(`http://localhost:5000/api/allocations/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ startingTime: newTime })
      });

      if (!response.ok) throw new Error("Failed to update starting time");

      alert("Starting time updated successfully!");
      setEditingId(null); // Exit editing mode
      fetchData(); // Refresh data
    } catch (err) {
      console.error("❌ Error updating starting time:", err);
      alert("Failed to update starting time.");
    }
  };

  const triggerAutomatedAllocation = async (timeSlot) => {
    try {
      const response = await fetch("http://localhost:5000/api/allocations/automated", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timeSlot })
      });

      if (!response.ok) throw new Error("Failed to trigger automated allocation");
      
      const result = await response.json();
      setAutomationStatus(`${result.allocations.length} buses allocated for ${timeSlot} shift`);
      fetchData(); // Refresh the allocations list
    } catch (error) {
      console.error("Error in automated allocation:", error);
      setAutomationStatus(`Failed to complete automated allocation: ${error.message}`);
    }
  };

  return (
    <div className="background">
      <div className="content-wrapper" style={{ position: 'relative', zIndex: 1 }}>
        <div className="section">
        <h1>Allocate a Bus</h1>
        <form onSubmit={handleAllocateBus}>
          <select 
            value={selectedBus} 
            onChange={(e) => setSelectedBus(e.target.value)} 
            required
          >
            <option value="">Select a Bus</option>
            {buses.map((bus) => (
              <option key={bus.busNo} value={bus.busNo}>
                {bus.busNo} (Seats: {bus.seatCapacity})
              </option>
            ))}
          </select>
          <select 
            value={selectedDriver} 
            onChange={(e) => setSelectedDriver(e.target.value)}
            required
          >
            <option value="">Select Driver</option>
            {drivers.map((driver) => (
              <option key={driver._id} value={driver.fullName}>
                {driver.fullName}
              </option>
            ))}
          </select>
          <select 
            value={selectedRoute} 
            onChange={(e) => setSelectedRoute(e.target.value)}
            required
          >
            <option value="">Select Route</option>
            {routes.map((route) => (
              <option key={route._id} value={route._id}>
                {route.startingPlace} → {route.destination}
              </option>
            ))}
          </select>
          <input 
            type="time" 
            value={startingTime} 
            onChange={(e) => setStartingTime(e.target.value)}
            required 
          />
          <button type="submit">Allocate Bus</button>
        </form>

        {/* Automated Allocation Section */}
        <div>
          <h2>Automated Allocation</h2>
          <button onClick={() => triggerAutomatedAllocation('morning')}>Run Morning Allocation</button>
          <button onClick={() => triggerAutomatedAllocation('evening')}>Run Evening Allocation</button>
          {automationStatus && <p>{automationStatus}</p>}
        </div>

        {/* Current Allocations Section */}
        <div className="section" style={{ position: 'relative', zIndex: 2 }}>
          <h2>Current Allocations</h2>
          {loading ? (
            <p>Loading allocations...</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Bus No</th>
                  <th>Driver</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Starting Time</th>
                  <th>Passenger Count</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {allocations.map((alloc) => (
                  <tr key={alloc._id}>
                    <td>{alloc.busNo}</td>
                    <td>{alloc.driverName}</td>
                    <td>{alloc.from}</td>
                    <td>{alloc.destination}</td>
                    <td>
                      {editingId === alloc._id ? (
                        <input 
                          type="time" 
                          value={alloc.startingTime} 
                          onChange={(e) => updateStartingTime(alloc._id, e.target.value)}
                          onBlur={() => setEditingId(null)} // Exit editing mode on blur
                        />
                      ) : (
                        <span onClick={() => setEditingId(alloc._id)}>{alloc.startingTime}</span>
                      )}
                    </td>
                    <td>{alloc.numberOfStudents}</td>
                    <td>
                      <button onClick={() => deleteAllocation(alloc._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        </div>
      </div>
    </div>
  );
}

export default AllocateBus;
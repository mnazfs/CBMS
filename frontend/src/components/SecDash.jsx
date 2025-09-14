import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf"; // Import jsPDF
import "../index.css";
import "../dashboard.css";

function SecDash() {
  const navigate = useNavigate();

  // State declarations
  const [notifications, setNotifications] = useState([]);
  const [newNotification, setNewNotification] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  // State for buses, drivers, routes, and allocations
  const [buses, setBuses] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [allocations, setAllocations] = useState([]);

  // Form state
  const [selectedBus, setSelectedBus] = useState("");
  const [selectedDriver, setSelectedDriver] = useState("");
  const [selectedRoute, setSelectedRoute] = useState("");
  const [startingTime, setStartingTime] = useState("");

  // Pass validity state
  const [passValidity, setPassValidity] = useState("");
  const [currentValidity, setCurrentValidity] = useState(null);

  // Add these states
  const [automationStatus, setAutomationStatus] = useState(null);
  const [manualAllocation, setManualAllocation] = useState(false);

  // State for bus passes
  const [busPasses, setBusPasses] = useState([]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('Starting data fetch...');

      const responses = await Promise.all([
        fetch("http://localhost:5000/api/notifications"),
        fetch("http://localhost:5000/api/buses/available"),
        fetch("http://localhost:5000/api/drivers/available"),
        fetch("http://localhost:5000/api/routes"),
        fetch("http://localhost:5000/api/allocations"),
        fetch("http://localhost:5000/api/pass-validity"),
        fetch("http://localhost:5000/api/buspasses") // Fetch bus passes
      ]);

      // Log responses
      responses.forEach((response, index) => {
        const endpoints = [
          "notifications",
          "buses",
          "drivers",
          "routes",
          "allocations",
          "pass-validity",
          "buspasses" // New endpoint
        ];
        console.log(`${endpoints[index]} response status:`, response.status);
      });

      // Check if any response failed
      const failedResponse = responses.find(response => !response.ok);
      if (failedResponse) {
        throw new Error(`Failed to fetch: ${failedResponse.status}`);
      }

      const [
        notifData,
        busData,
        driverData,
        routeData,
        allocationData,
        validityData,
        busPassData // New data
      ] = await Promise.all(responses.map(r => r.json()));

      console.log('Data fetched successfully:', {
        notifications: notifData.length,
        buses: busData.length,
        drivers: driverData.length,
        routes: routeData.length,
        allocations: allocationData.length,
        validity: validityData,
        busPasses: busPassData.length // Log bus passes
      });

      setNotifications(notifData);
      setBuses(busData);
      setDrivers(driverData);
      setRoutes(routeData);
      setAllocations(allocationData);
      setCurrentValidity(validityData?.validUpto);
      setBusPasses(busPassData); // Set bus passes

    } catch (err) {
      console.error("❌ Error fetching data:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Download PDF function
  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(12);
    doc.text("Bus Pass Details", 10, 10);
    busPasses.forEach((pass, index) => {
      doc.text(`Name: ${pass.firstName} ${pass.lastName}`, 10, 20 + index * 10);
      doc.text(`University Reg No: ${pass.universityRegNo}`, 10, 25 + index * 10);
      doc.text(`Admission No: ${pass.admissionNo}`, 10, 30 + index * 10);
      doc.text("------------------------------------------------", 10, 35 + index * 10);
    });
    doc.save("bus_passes.pdf");
  };

  // Add notification
  const handleAddNotification = async () => {
    if (!newNotification.trim()) {
      alert("Notification message cannot be empty.");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: newNotification }),
      });

      if (!response.ok) throw new Error("Failed to add notification");

      setNewNotification("");
      fetchData(); // Refresh all data
    } catch (err) {
      console.error("❌ Error adding notification:", err);
      alert("Failed to add notification.");
    }
  };

  // Delete notification
  const deleteNotification = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/notifications/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) throw new Error("Failed to delete notification");

      fetchData(); // Refresh all data
    } catch (err) {
      console.error("❌ Error deleting notification:", err);
      alert("Failed to delete notification.");
    }
  };

  // Allocate bus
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

  // Delete Allocation
  const deleteAllocation = async (id) => {
    if (!window.confirm("Are you sure you want to delete this allocation?")) return;

    try {
      await fetch(`http://localhost:5000/api/allocations/${id}`, { method: "DELETE" });
      alert("Allocation deleted successfully!");
      
      // Refresh data
      fetchData();
    } catch (err) {
      console.error("❌ Error deleting allocation:", err);
      alert("Failed to delete allocation.");
    }
  };

  // Set Pass Validity
  const handleSetPassValidity = async () => {
    if (!passValidity) {
      alert("Please select a validity date");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/pass-validity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ validUpto: passValidity }),
      });

      if (!response.ok) throw new Error("Failed to set pass validity");

      alert("Pass validity updated successfully!");
      fetchData(); // Refresh data
      setPassValidity(""); // Reset input
    } catch (err) {
      console.error("❌ Error setting pass validity:", err);
      alert("Failed to set pass validity");
    }
  };

  // Add this function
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
        <h1 className="title">Secretary Dashboard</h1>
        <div className="dashboard-container">
          {/* Bus Passes Section */}
          <div className="click-section" onClick={() => navigate("/BusPassRequests")}>
            <h2>Bus Pass Requests</h2>
          </div>

          {/* Bus Allocation Section */}
          <div className="click-section" onClick={() => navigate("/AllocateBus")}>
            <h2>Bus Allocation</h2>
          </div>

          {/* Notifications Section */}
          <div className="click-section" onClick={() => navigate("/SecNotifications")}>
            <h2>Notifications</h2>
          </div>

          <div className="click-section" onClick={() => navigate("/PassValidity")}>
            <h2>Pass Validity</h2>
          </div>

          <div className="click-section" onClick={() => navigate("/MaintenanceLogs")}>
            <h2>Maintenance Logs</h2>
          </div>

          <div className="click-section" onClick={() => navigate("/FuelBills")}>
            <h2>Fuel Bills</h2>
          </div>

          <div className="click-section" onClick={() => navigate("/ManageDailyTickets")}>
            <h2>Manage Daily Tickets</h2>
          </div>
        </div>

        <button 
          onClick={() => navigate("/")} 
          className="logout-btn"
          style={{ position: 'fixed', zIndex: 10 }}
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default SecDash;
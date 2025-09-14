import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function ManageDailyTickets() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/daily-tickets");
      if (!response.ok) throw new Error("Failed to fetch requests");
      const data = await response.json();
      setRequests(data);
    } catch (error) {
      console.error("Error fetching requests:", error);
      setErrorMsg("Failed to fetch requests.");
    }
  };

  const handleApprove = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/daily-tickets/${id}/approve`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) throw new Error("Failed to approve request");

      alert("Request approved successfully!");
      fetchRequests(); // Refresh the list
    } catch (error) {
      console.error("Error approving request:", error);
      setErrorMsg("Failed to approve request.");
    }
  };

  return (
    <div className="background">
      <div className="content-wrapper">
        <h2>Manage Daily Ticket Requests</h2>
        {errorMsg && <p className="error-text">{errorMsg}</p>}
        <table>
          <thead>
            <tr>
              <th>Staff Name</th>
              <th>Designation</th>
              <th>Date</th>
              <th>Receipt</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request._id}>
                <td>{request.staffId ? `${request.staffId.firstName} ${request.staffId.lastName}` : 'Unknown'}</td>
                <td>{request.staffId ? request.staffId.designation : 'Unknown'}</td>
                <td>{new Date(request.date).toLocaleDateString()}</td>
                <td>
                  <a href={`http://localhost:5000/api/daily-tickets/${request._id}/receipt`} download>
                    Download Receipt
                  </a>
                </td>
                <td>
                  {request.confirmed ? (
                    "Approved"
                  ) : (
                    <button onClick={() => handleApprove(request._id)}>Approve</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ManageDailyTickets;

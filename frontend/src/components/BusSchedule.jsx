import React, { useState, useEffect } from 'react';

function BusSchedule() {
    const [allocations, setAllocations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const response = await fetch("http://localhost:5000/api/allocations");
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            const allocationsWithStatus = await Promise.all(data.map(async (alloc) => {
                const statusResponse = await fetch(`http://localhost:5000/api/tracking/${alloc._id}`);
                const statusData = await statusResponse.json();
                return {
                    ...alloc,
                    status: statusData ? statusData.status : 'standby',
                    currentStop: statusData ? statusData.currentStop : null
                };
            }));
            setAllocations(allocationsWithStatus);
            setError(null);
        } catch (err) {
            console.error("❌ Error fetching data:", err);
            setError("Failed to load data. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    const markAttendance = async (allocationId) => {
        try {
            const response = await fetch(`http://localhost:5000/api/mark-attendance/${allocationId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ studentId: user.email }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            alert("Attendance marked successfully!");
            fetchData(); // Refresh the data
        } catch (error) {
            console.error("Error marking attendance:", error);
            alert("Failed to mark attendance. Please try again.");
        }
    };

    return (
        <div className='background'>
            <div className="schedule-section">
                <h2>Bus Schedule</h2>
                {loading ? (
                    <p>Loading...</p>
                ) : error ? (
                    <p className="error">{error}</p>
                ) : (
                    <>
                        {allocations.length > 0 ? (
                            <table>
                                <thead>
                                    <tr>
                                        <th>Bus No</th>
                                        <th>Driver</th>
                                        <th>From</th>
                                        <th>To</th>
                                        <th>Starting Time</th>
                                        <th>Students</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {allocations.map((alloc) => (
                                        <tr key={alloc._id}>
                                            <td>{alloc.busNo}</td>
                                            <td>{alloc.driverName}</td>
                                            <td>{alloc.from}</td>
                                            <td>{alloc.destination}</td>
                                            <td>{alloc.startingTime}</td>
                                            <td>{alloc.numberOfStudents}</td>
                                            <td>
                                                {alloc.status === 'in_progress' ? (
                                                    `In Transit${alloc.currentStop ? ` - Current Stop: ${alloc.currentStop}` : ''}`
                                                ) : alloc.status === 'completed' ? (
                                                    'Completed'
                                                ) : (
                                                    'Standby'
                                                )}
                                            </td>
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
        </div>
    );
}

export default BusSchedule;


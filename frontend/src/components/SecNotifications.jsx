import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import "../index.css";

function SecNotifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [newNotification, setNewNotification] = useState('');

    // Fetch notifications from the server
    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            console.log('Starting data fetch...');

            const response = await fetch("http://localhost:5000/api/notifications");
            if (!response.ok) throw new Error(`Failed to fetch: ${response.status}`);

            const notifData = await response.json();
            console.log('Data fetched successfully:', notifData.length);

            setNotifications(notifData);
        } catch (err) {
            console.error("❌ Error fetching data:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        console.log("SecNotifications component mounted");
        fetchData();
    }, [fetchData]);

    // Add notification
    const handleAddNotification = async () => {
        if (!newNotification.trim()) {
            setError("Notification message cannot be empty.");
            return;
        }

        try {
            const response = await fetch("http://localhost:5000/api/notifications", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: newNotification }),
            });

            if (!response.ok) throw new Error("Failed to add notification");

            const newNotif = await response.json(); // Get the newly created notification
            setNotifications((prev) => [...prev, newNotif]); // Update state
            setNewNotification(""); // Clear input
        } catch (err) {
            console.error("❌ Error adding notification:", err);
            setError("Failed to add notification.");
        }
    };

    // Delete notification
    const deleteNotification = async (id) => {
        try {
            const response = await fetch(`http://localhost:5000/api/notifications/${id}`, {
                method: "DELETE"
            });

            if (!response.ok) throw new Error("Failed to delete notification");

            setNotifications((prev) => prev.filter((notif) => notif._id !== id)); // Update state
        } catch (err) {
            console.error("❌ Error deleting notification:", err);
            setError("Failed to delete notification.");
        }
    };

    return (
        <div className='background'>
            <div className="notifications-section" style={{ position: 'relative', zIndex: 2 }}>
                <h2>Notifications</h2>

                {loading ? (
                    <p>Loading notifications...</p>
                ) : error ? (
                    <p className="error-message">Error: {error}</p>
                ) : (
                    <>
                        {notifications.length > 0 ? (
                            <ul>
                                {notifications.map((notif) => (
                                    <li key={notif._id}>
                                        {notif.message}{" "}
                                        <button 
                                            onClick={() => deleteNotification(notif._id)}
                                            style={{ position: 'relative', zIndex: 3 }}
                                        >
                                            Delete
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="no-data-message">
                                <p>No notifications</p>
                            </div>
                        )}
                    </>
                )}

                <div style={{ position: 'relative', zIndex: 2 }}>
                    <input
                        className="input-field"
                        type="text"
                        value={newNotification}
                        onChange={(e) => setNewNotification(e.target.value)}
                        placeholder="Enter notification message"
                    />
                    <button onClick={handleAddNotification}>Add Notification</button>
                </div>
            </div>
        </div>
    );
}

export default SecNotifications;

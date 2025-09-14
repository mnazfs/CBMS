import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function ForgotPassword() {
    const [contact, setContact] = useState("");
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

     handlePasswconstordResetRequest = async () => {
        try {
            const response = await fetch("http://localhost:5000/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ contact }),
            });

            const data = await response.json();

            if (response.ok) {
                setMessage("Password reset link sent to your contact details.");
            } else {
                setMessage(data.error || "Failed to send password reset link.");
            }
        } catch (error) {
            console.error("Error:", error);
            setMessage("Server is unreachable. Please try again later.");
        }
    };

    return (
        <div className="background">
            <h1 className="title">Forgot Password</h1>
            <div className="container">
                <input
                    type="text"
                    className="input-field"
                    placeholder="Enter your email"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                />
                <button onClick={handlePasswordResetRequest}>Send Reset Link</button>
                {message && <p className="message-text">{message}</p>}
            </div>
        </div>
    );
}

export default ForgotPassword;
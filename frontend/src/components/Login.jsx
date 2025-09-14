import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../index.css";

function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [errorMsg, setErrorMsg] = useState("");

    const navigate = useNavigate();

    const validateLogin = async () => {
        if (!username || !password) {
            setErrorMsg("Please fill all fields");
            return;
        }

        try {
            const response = await fetch("http://localhost:5000/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();

            if (response.ok) {
                console.log("Login successful:", data);

                // ✅ Store user data in localStorage
                localStorage.setItem("user", JSON.stringify(data.user));
                localStorage.setItem("role", data.role);

                navigateToDash(data.role, data.user);
            } else {
                setErrorMsg(data.error || "Invalid username or password");
            }
        } catch (error) {
            console.error("Error:", error);
            setErrorMsg("Server is unreachable. Please try again later.");
        }
    };

    const navigateToDash = (role, user) => {
        if (role === 'student') {
            navigate('/StdDash', { state: { user } });
        } else if (role === 'staff') {
            navigate('/StfDash', { state: { user } });
        } else if (role === 'driver') {
            navigate('/DrvDash', { state: { user } });
        } else if (role === 'secretary') {
            navigate('/SecDash', { state: { user: user || {} } });
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            validateLogin();
        }
    };

    const navigateToReg = () => {
        navigate("/Select");
    };

    const navigateToForgotPassword = () => {
        navigate("/ForgotPassword");
    };

    return (
        <div className="background">
            <h1 className="title">College Bus Management System</h1>
            <div className="container">
                <input
                    type="text"
                    className="input-field"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onKeyDown={handleKeyDown}
                />
                <input
                    type="password"
                    className="input-field"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={handleKeyDown}
                />
                {errorMsg && <p className="error-text">{errorMsg}</p>}
                <button onClick={validateLogin}>Login</button>
                <button onClick={navigateToReg}>Sign Up</button>
                <button onClick={navigateToForgotPassword}>Forgot Password?</button>
            </div>
        </div>
    );
}

export default Login;

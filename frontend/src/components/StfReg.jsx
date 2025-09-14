import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../index.css";

function StfReg() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        fName: "",
        lName: "",
        designation: "",
        username: "",
        password: "",
        password2: "",
        phone: "",
        email: "",
        busStop: "",
        hasEPass: false,
        photo: null
    });

    const [errorMsg, setErrorMsg] = useState("");
    const [busStops, setBusStops] = useState([]);
    const [passwordRequirements, setPasswordRequirements] = useState({
        length: false,
        uppercase: false,
        lowercase: false,
        special: false
    });
    const [showPasswordHelp, setShowPasswordHelp] = useState(false);

    useEffect(() => {
        fetchBusStops();
    }, []);

    const fetchBusStops = async () => {
        try {
            const response = await fetch("http://localhost:5000/api/busstops");
            if (!response.ok) throw new Error("Failed to fetch bus stops");
            const data = await response.json();
            setBusStops(data);
        } catch (err) {
            console.error("Error fetching bus stops:", err);
            setErrorMsg(err.message);
        }
    };

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'photo') {
            setFormData({ ...formData, photo: files[0] });
        } else {
            setFormData({ ...formData, [name]: value });
        }
        if (name === 'password') {
            checkPasswordRequirements(value);
        }
    };

    const checkPasswordRequirements = (password) => {
        setPasswordRequirements({
            length: password.length >= 8,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            special: /[!@#$%^&*,.?":|]/.test(password)
        });
    };

    const validateReg = async () => {
        const { fName, lName, designation, username, password, password2, phone, email, busStop, photo } = formData;

        if (
            !fName.trim() || !lName.trim() || !designation.trim() ||
            !username.trim() || !password.trim() || !password2.trim() || 
            !phone.trim() || !email.trim() || !busStop.trim()
        ) {
            setErrorMsg("Fields cannot be empty");
        } else if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
            setErrorMsg("Please enter a valid email address");
        } else if (!passwordRequirements.length || 
                   !passwordRequirements.uppercase || 
                   !passwordRequirements.lowercase || 
                   !passwordRequirements.special) {
            setErrorMsg("Password does not meet requirements");
        } else if (password !== password2) {
            setErrorMsg("Passwords do not match");
        } else if (!photo) {
            setErrorMsg("Photo upload is required");
        } else {
            try {
                const formDataObj = new FormData();
                formDataObj.append('fName', fName);
                formDataObj.append('lName', lName);
                formDataObj.append('designation', designation);
                formDataObj.append('username', username);
                formDataObj.append('password', password);
                formDataObj.append('phone', phone);
                formDataObj.append('email', email);
                formDataObj.append('busStop', busStop);
                formDataObj.append('hasEPass', formData.hasEPass);
                formDataObj.append('photo', photo);

                const response = await fetch("http://localhost:5000/api/register-staff", {
                    method: "POST",
                    body: formDataObj
                });

                if (!response.ok) throw new Error("Failed to register staff");

                alert("Staff registered successfully!");
                setErrorMsg("");
                setFormData({
                    fName: "",
                    lName: "",
                    designation: "",
                    username: "",
                    password: "",
                    password2: "",
                    phone: "",
                    email: "",
                    busStop: "",
                    hasEPass: false,
                    photo: null
                });
                navigate("/");
            } catch (error) {
                console.error("Error during registration:", error);
                setErrorMsg("Failed to register staff.");
            }
        }

        setTimeout(() => {
            setErrorMsg("");
        }, 5000);
    };

    return (
        <div className="background">
            <div className="reg-section">
                <h2>Staff Registration : Enter Your Details</h2>
                <label>Upload Photo: </label>
                <input 
                        type="file" 
                        name="photo" 
                        placeholder="Upload Photo"
                        className="input-field" 
                        onChange={handleChange} 
                    />
                <div className="reg-form-grid">
                    <input 
                        type="text" 
                        name="fName" 
                        placeholder="First Name" 
                        className="input-field" 
                        value={formData.fName} 
                        onChange={handleChange} 
                    />
                    <input 
                        type="text" 
                        name="lName" 
                        placeholder="Last Name" 
                        className="input-field" 
                        value={formData.lName} 
                        onChange={handleChange} 
                    />
                    <select 
                        name="designation" 
                        value={formData.designation} 
                        onChange={handleChange} 
                        className="input-field"
                    >
                        <option value="">Select Designation</option>
                        <option value="Professor">Professor</option>
                        <option value="Associate Professor">Associate Professor</option>
                        <option value="Assistant Professor">Assistant Professor</option>
                        <option value="Lab Assistant">Lab Assistant</option>
                        <option value="Office Staff">Office Staff</option>
                    </select>
                    <input 
                        type="tel" 
                        name="phone" 
                        placeholder="Phone No" 
                        className="input-field" 
                        value={formData.phone} 
                        onChange={handleChange} 
                    />
                    <input 
                        type="email" 
                        name="email" 
                        placeholder="Email Address" 
                        className="input-field" 
                        value={formData.email} 
                        onChange={handleChange} 
                    />
                    <input 
                        type="text" 
                        name="username" 
                        placeholder="Enter Username" 
                        className="input-field" 
                        value={formData.username} 
                        onChange={handleChange} 
                    />
                    <select 
                        name="busStop" 
                        value={formData.busStop} 
                        onChange={handleChange} 
                        className="input-field"
                    >
                        <option value="">Select Bus Stop</option>
                        {busStops.map((stop) => (
                            <option key={stop._id} value={stop.stopName}>
                                {stop.stopName}
                            </option>
                        ))}
                    </select>
                    <div className="password-container" style={{ position: 'relative' }}>
                        <input 
                            type="password" 
                            name="password" 
                            placeholder="Enter Password" 
                            className="input-field" 
                            value={formData.password} 
                            onChange={handleChange}
                            onFocus={() => setShowPasswordHelp(true)}
                            onBlur={() => setShowPasswordHelp(false)}
                        />
                        {showPasswordHelp && (
                            <div className="password-requirements" style={{
                                position: 'absolute',
                                top: '100%',
                                left: '0',
                                backgroundColor: 'white',
                                padding: '10px',
                                borderRadius: '5px',
                                boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
                                zIndex: 1000,
                                width: '250px',
                                fontSize: '0.9em'
                            }}>
                                <h4 style={{ margin: '0 0 5px 0' }}>Password Requirements:</h4>
                                <ul style={{ margin: 0, paddingLeft: '20px' }}>
                                    <li style={{ color: passwordRequirements.length ? 'green' : 'red' }}>
                                        ✓ At least 8 characters
                                    </li>
                                    <li style={{ color: passwordRequirements.uppercase ? 'green' : 'red' }}>
                                        ✓ One uppercase letter
                                    </li>
                                    <li style={{ color: passwordRequirements.lowercase ? 'green' : 'red' }}>
                                        ✓ One lowercase letter
                                    </li>
                                    <li style={{ color: passwordRequirements.special ? 'green' : 'red' }}>
                                        ✓ One special character (!@#$%^&*,.?":|)
                                    </li>
                                </ul>
                            </div>
                        )}
                    </div>
                    <input 
                        type="password" 
                        name="password2" 
                        placeholder="Re-Enter Password" 
                        className="input-field" 
                        value={formData.password2} 
                        onChange={handleChange} 
                    />
                </div>

                {errorMsg && <p className="error-text">{errorMsg}</p>}
                <button onClick={validateReg}>Apply</button>
            </div>
        </div>
    );
}

export default StfReg;
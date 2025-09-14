import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../index.css";

function StdReg() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        fName: "",
        lName: "",
        admNo: "",
        branch: "",
        yrStd: "",
        uniReg: "",
        username: "",
        password: "",
        password2: "",
        phone: "",
        busStop: "",
        email: "",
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

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (e.target.name === 'password') {
            checkPasswordRequirements(e.target.value);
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

    useEffect(() => {
        fetchBusStops();
    }, []);

    const validateReg = async () => {
        const { fName, lName, admNo, branch, yrStd, uniReg, username, password, password2, phone, busStop, email } = formData;

        if (
            !fName.trim() || !lName.trim() || !admNo.trim() || !branch.trim() || 
            !yrStd.trim() || !uniReg.trim() || !username.trim() || 
            !password.trim() || !password2.trim() || !phone.trim() || 
            !busStop.trim() || !email.trim()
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
        } else {
            try {
                const response = await fetch("http://localhost:5000/api/register", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        fName,
                        lName,
                        admNo,
                        branch,
                        yrStd,
                        uniReg,
                        username,
                        password,
                        phone,
                        busStop,
                        email,
                    }),
                });

                if (!response.ok) throw new Error("Failed to register student");

                alert("Your profile has been created successfully. Log in to continue.");
                setErrorMsg("");
                setFormData({
                    fName: "",
                    lName: "",
                    admNo: "",
                    branch: "",
                    yrStd: "",
                    uniReg: "",
                    username: "",
                    password: "",
                    password2: "",
                    phone: "",
                    busStop: "",
                    email: "",
                });
                navigate("/");
            } catch (error) {
                console.error("Error during registration:", error);
                setErrorMsg("Failed to register student.");
            }
            return;
        }

        setTimeout(() => {
            setErrorMsg("");
        }, 5000);
    };

    return (
        <div className="background">
            <div className="reg-section">
                <h2>Student Registration : Enter Your Details</h2>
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
                    <input 
                        type="text" 
                        name="admNo" 
                        placeholder="Admission No" 
                        className="input-field" 
                        value={formData.admNo} 
                        onChange={handleChange} 
                    />
                    <select 
                        name="branch" 
                        value={formData.branch} 
                        onChange={handleChange} 
                        className="input-field"
                    >
                        <option value="">Branch</option>
                        <option value="CSE">CSE</option>
                        <option value="Mech">Mech</option>
                        <option value="ECE">ECE</option>
                        <option value="EEE">EEE</option>
                        <option value="IT">IT</option>
                    </select>
                    <select 
                        name="yrStd" 
                        value={formData.yrStd} 
                        onChange={handleChange} 
                        className="input-field"
                    >
                        <option value="">Year Of Study</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                    </select>
                    <input 
                        type="text" 
                        name="uniReg" 
                        placeholder="University Reg No" 
                        className="input-field" 
                        value={formData.uniReg} 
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

export default StdReg;
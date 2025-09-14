import React from "react";
import { useNavigate } from "react-router-dom";
import "../index.css";

function Select() {
    const navigate = useNavigate();

    const navigateToStdReg = () => {
        navigate("/StdReg");
    };

    const navigateToStfReg = () => {
        navigate("/StfReg");
    };

    return (
        <div className="background">
            <div className="container">
                <h2>Select Role</h2>
                <button onClick={navigateToStdReg}>Student</button>
                <button onClick={navigateToStfReg}>Staff</button>
            </div>
        </div>
    );
}

export default Select;
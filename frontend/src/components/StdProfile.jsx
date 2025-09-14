import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from "react-router-dom";
import "../index.css";

function StdProfile() {
    const navigate = useNavigate();
    const storedUser = localStorage.getItem("user");
    const user = storedUser ? JSON.parse(storedUser) : null;
    
    const [isEditing, setIsEditing] = useState(false);
    const [editedEmail, setEditedEmail] = useState(user?.email || '');
    const [editedPhone, setEditedPhone] = useState(user?.phoneNo || '');
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [selectedPhoto, setSelectedPhoto] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(null);

    useEffect(() => {
        console.log("Current user:", user); // Debug log
    }, [user]);

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            console.log("Selected file:", file); // Debug log
            setSelectedPhoto(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handlePhotoUpload = async () => {
        if (!selectedPhoto) {
            setError('Please select a photo first');
            return;
        }

        try {
            const formData = new FormData();
            formData.append('photo', selectedPhoto);

            console.log("Uploading photo for user:", user.credentialId); // Debug log

            const response = await fetch(`http://localhost:5000/api/students/photo/${user.credentialId}`, {
                method: 'PUT',
                body: formData,
            });

            console.log("Upload response:", response); // Debug log

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to upload photo');
            }

            const data = await response.json();
            setSuccess('Photo uploaded successfully!');
            setError(null);
            setSelectedPhoto(null);
            const fileInput = document.getElementById('photo-input');
            if (fileInput) fileInput.value = '';
        } catch (err) {
            console.error('Error uploading photo:', err);
            setError('Failed to upload photo. Please try again.');
        }
    };

    const handleEdit = () => {
        setIsEditing(true);
    };

    const handleSave = async () => {
        try {
            console.log("Updating details for user:", user.credentialId); // Debug log

            const response = await fetch(`http://localhost:5000/api/students/update/${user.credentialId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: editedEmail,
                    phoneNo: editedPhone
                })
            });

            console.log("Update response:", response); // Debug log

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to update contact details');
            }

            const updatedUser = await response.json();
            localStorage.setItem('user', JSON.stringify({
                ...user,
                email: editedEmail,
                phoneNo: editedPhone
            }));

            setSuccess('Contact details updated successfully!');
            setIsEditing(false);
            setError(null);
        } catch (err) {
            console.error('Error updating details:', err);
            setError('Failed to update contact details. Please try again.');
        }
    };

    const handleCancel = () => {
        setEditedEmail(user.email);
        setEditedPhone(user.phoneNo);
        setIsEditing(false);
        setError(null);
        setSuccess(null);
    };

    if (!user) {
        return (
            <div className="background">
                <div className="no-data-message">
                    No user data found. Please{" "}
                    <button onClick={() => navigate("/")}>log in again</button>.
                </div>
            </div>
        );
    }

    return (
        <div className="background">
            <div className="content-wrapper">
                <div className="e-pass-container">
                    <h2>Student Profile</h2>
                    <div className="e-pass-box">
                        <div className="photo-section">
                            <div className="photo">
                                <img 
                                    src={photoPreview || "../person-vector.jpg"} 
                                    alt="Profile Photo" 
                                    className="profile-photo"
                                />
                            </div>
                            <div className="photo-upload">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handlePhotoChange}
                                    className="photo-input"
                                    id="photo-input"
                                />
                                <label htmlFor="photo-input" className="photo-label">
                                    Choose Photo
                                </label>
                                {selectedPhoto && (
                                    <button 
                                        onClick={handlePhotoUpload}
                                        className="upload-button"
                                    >
                                        Upload Photo
                                    </button>
                                )}
                            </div>
                        </div>
                        <div className="detail">
                            <label>Name:</label>
                            <span>{user.firstName} {user.lastName}</span>
                        </div>
                        <div className="detail">
                            <label>Admission Number:</label>
                            <span>{user.admissionNo}</span>
                        </div>
                        <div className="detail">
                            <label>University Registration Number:</label>
                            <span>{user.universityRegNo}</span>
                        </div>
                        <div className="detail">
                            <label>Branch:</label>
                            <span>{user.branch}</span>
                        </div>
                        <div className="detail">
                            <label>Bus Stop:</label>
                            <span>{user.busStop}</span>
                        </div>
                        <div className="detail">
                            <label>Email:</label>
                            {isEditing ? (
                                <input
                                    type="email"
                                    value={editedEmail}
                                    onChange={(e) => setEditedEmail(e.target.value)}
                                    className="edit-input"
                                />
                            ) : (
                                <span>{user.email}</span>
                            )}
                        </div>
                        <div className="detail">
                            <label>Phone Number:</label>
                            {isEditing ? (
                                <input
                                    type="tel"
                                    value={editedPhone}
                                    onChange={(e) => setEditedPhone(e.target.value)}
                                    className="edit-input"
                                />
                            ) : (
                                <span>{user.phoneNo}</span>
                            )}
                        </div>
                    </div>
                    {error && <div className="error-message">{error}</div>}
                    {success && <div className="success-message">{success}</div>}
                    <div className="button-group">
                        {isEditing ? (
                            <>
                                <button onClick={handleSave} className="save-button">Save Changes</button>
                                <button onClick={handleCancel} className="cancel-button">Cancel</button>
                            </>
                        ) : (
                            <button onClick={handleEdit} className="edit-button">Edit Contact Details</button>
                        )}
                        <button onClick={() => navigate(-1)} className="back-button">
                            Back to Dashboard
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default StdProfile;

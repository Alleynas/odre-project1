import React, { useState } from "react";

export default function CameraUpload({ onImagesSelected }) {
  const [userImage, setUserImage] = useState(null);
  const [itemImage, setItemImage] = useState(null);

  const handleUserChange = e => {
    setUserImage(e.target.files[0]);
  };

  const handleItemChange = e => {
    setItemImage(e.target.files[0]);
  };

  const handleSubmit = () => {
    if (!userImage) {
      alert("Please upload your photo");
      return;
    }
    // For avatar model, itemImage is optional
    onImagesSelected(userImage, itemImage);
  };

  return (
    <div style={{ margin: "20px", padding: "20px" }}>
      <div style={{ marginBottom: "15px" }}>
        <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
          Upload Your Photo:
        </label>
        <input 
          type="file" 
          onChange={handleUserChange} 
          accept="image/*" 
          style={{ marginBottom: "10px" }}
        />
      </div>
      <div style={{ marginBottom: "15px" }}>
        <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
          Upload Item Image:
        </label>
        <input 
          type="file" 
          onChange={handleItemChange} 
          accept="image/*" 
          style={{ marginBottom: "10px" }}
        />
      </div>
      <button 
        onClick={handleSubmit}
        style={{
          padding: "10px 20px",
          backgroundColor: "#007bff",
          color: "white",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
          fontSize: "16px"
        }}
      >
        Try On
      </button>
    </div>
  );
}


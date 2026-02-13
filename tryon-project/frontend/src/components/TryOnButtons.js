import React from "react";

export default function TryOnButtons({ onSelectModel }) {
  return (
    <div style={{ margin: "20px", display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
      <button 
        onClick={() => onSelectModel("glasses")}
        style={{
          padding: "10px 20px",
          backgroundColor: "#28a745",
          color: "white",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
          fontSize: "16px"
        }}
      >
        Try Glasses
      </button>
      <button 
        onClick={() => onSelectModel("jewellery")}
        style={{
          padding: "10px 20px",
          backgroundColor: "#ffc107",
          color: "black",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
          fontSize: "16px"
        }}
      >
        Try Jewellery
      </button>
      <button 
        onClick={() => onSelectModel("dress")}
        style={{
          padding: "10px 20px",
          backgroundColor: "#dc3545",
          color: "white",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
          fontSize: "16px"
        }}
      >
        Try Dress
      </button>
      <button 
        onClick={() => onSelectModel("shoes")}
        style={{
          padding: "10px 20px",
          backgroundColor: "#17a2b8",
          color: "white",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
          fontSize: "16px"
        }}
      >
        Try Shoes
      </button>
      <button 
        onClick={() => onSelectModel("avatar")}
        style={{
          padding: "10px 20px",
          backgroundColor: "#6f42c1",
          color: "white",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
          fontSize: "16px"
        }}
      >
        Try Bitmoji Body
      </button>
    </div>
  );
}


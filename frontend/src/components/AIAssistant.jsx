import React, { useState, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { extractDataFromDocument } from "../store/complaintSlice";

const AIAssistant = () => {
  const { progress, isExtracting, messages } = useSelector(
    (state) => state.complaint.aiState,
  );
  const dispatch = useDispatch();
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleFileUpload = (file) => {
    // Dispatch the action to send the file to the backend
    dispatch(extractDataFromDocument(file));
  };

  return (
    <div className="pane ai-pane">
      <div className="header">
        <h2>✨ AI Complaint Intake Assistant</h2>
        <span className="badge beta">BETA</span>
      </div>

      <div
        className={`upload-zone ${isDragging ? "dragging" : ""}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current.click()}
        style={{
          cursor: "pointer",
          border: isDragging ? "2px dashed #3b82f6" : "2px dashed #d1d5db",
        }}
      >
        <p>☁️ Drag & drop complaint document here</p>
        <p>
          or{" "}
          <span style={{ color: "#3b82f6", textDecoration: "underline" }}>
            click to browse
          </span>
        </p>
        <input
          type="file"
          ref={fileInputRef}
          style={{ display: "none" }}
          onChange={(e) => handleFileUpload(e.target.files[0])}
          accept=".pdf,.docx,.txt,.eml"
        />
      </div>

      <div
        className="divider"
        style={{ textAlign: "center", margin: "16px 0" }}
      >
        OR
      </div>

      <button className="btn-outline">📄 Paste Complaint Text / Email</button>

      {isExtracting && (
        <div className="progress-section" style={{ marginTop: "24px" }}>
          <label style={{ fontSize: "0.75rem", fontWeight: "bold" }}>
            EXTRACTION PROGRESS
          </label>
          <div
            className="progress-bar-container"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginTop: "8px",
            }}
          >
            <div
              style={{
                flex: 1,
                background: "#e5e7eb",
                height: "8px",
                borderRadius: "4px",
              }}
            >
              <div
                style={{
                  width: `${progress}%`,
                  background: "#3b82f6",
                  height: "100%",
                  borderRadius: "4px",
                  transition: "width 0.3s",
                }}
              ></div>
            </div>
            <span style={{ fontSize: "0.875rem" }}>{progress}%</span>
          </div>
          <p
            style={{ fontSize: "0.875rem", color: "#6b7280", marginTop: "8px" }}
          >
            Analyzing document content and extracting key details...
          </p>
        </div>
      )}

      <div className="chat-section" style={{ marginTop: "24px" }}>
        <label style={{ fontSize: "0.75rem", fontWeight: "bold" }}>
          AI ASSISTANT
        </label>
        <div
          className="chat-window"
          style={{
            background: "#f9fafb",
            padding: "16px",
            borderRadius: "8px",
            marginTop: "8px",
            minHeight: "150px",
          }}
        >
          {messages.map((msg, idx) => (
            <div
              key={idx}
              style={{ marginBottom: "12px", fontSize: "0.875rem" }}
            >
              🤖 {msg.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;

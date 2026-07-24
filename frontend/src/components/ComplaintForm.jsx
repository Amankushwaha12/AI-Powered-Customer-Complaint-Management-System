import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateFormField, resetForm } from "../store/complaintSlice";

const ComplaintForm = () => {
  const formData = useSelector((state) => state.complaint.formData);
  const dispatch = useDispatch();

  const handleChange = (e) => {
    dispatch(updateFormField({ field: e.target.name, value: e.target.value }));
  };

  // 1. Add this function inside your ComplaintForm component
  const handleSave = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/complaints", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert("Complaint successfully logged in the system!");
        dispatch(resetForm());
      } else {
        alert("Failed to save the complaint.");
      }
    } catch (error) {
      console.error("Error saving complaint:", error);
    }
  };

  const InputGroup = ({
    label,
    name,
    type = "text",
    placeholder = "Awaiting AI extraction...",
  }) => (
    <div className="input-group">
      <label>{label}</label>
      <input
        type={type}
        name={name}
        value={formData[name]}
        onChange={handleChange}
        placeholder={placeholder}
      />
    </div>
  );

  return (
    <div className="pane form-pane">
      <div className="header">
        <div>
          <h2>Log Customer Complaint</h2>
          <p className="subtitle">API & FDF Quality Assurance Module</p>
        </div>
        <span className="badge warning">Pending Triage</span>
      </div>

      <div className="section">
        <h3>1. ORIGIN & CUSTOMER DETAILS</h3>
        <div className="grid-2">
          <InputGroup label="Complaint Source" name="complaintSource" />
          <InputGroup label="Customer Name" name="customerName" />
        </div>
      </div>

      <div className="section">
        <h3>2. PRODUCT & BATCH IDENTIFICATION</h3>
        <div className="grid-2">
          <InputGroup label="Product Name" name="productName" />
          <InputGroup label="Product Strength/Grade" name="productStrength" />
          <InputGroup label="Batch/Lot Number" name="batchNumber" />
          <InputGroup label="Manufacturing Date" name="mfgDate" type="date" />
          <InputGroup label="Expiry Date" name="expiryDate" type="date" />
          <div className="input-group">
            <label>Quantity Affected</label>
            <div className="input-with-suffix">
              <input
                type="number"
                name="quantityAffected"
                placeholder="Awaiting AI extraction..."
                onChange={handleChange}
              />
              <span>kg</span>
            </div>
          </div>
        </div>
      </div>

      <div className="section">
        <h3>3. COMPLAINT DETAILS</h3>
        <div className="grid-2">
          <InputGroup label="Complaint Type" name="complaintType" />
          <InputGroup label="Complaint Date" name="complaintDate" type="date" />
        </div>
        <div className="input-group full-width">
          <label>Detailed Complaint Description</label>
          <textarea
            name="complaintDescription"
            rows="3"
            placeholder="Awaiting AI extraction..."
            onChange={handleChange}
          ></textarea>
        </div>
      </div>

      <div className="section">
        <h3>4. INITIAL ASSESSMENT & PRIORITY</h3>
        <div className="grid-2">
          <InputGroup label="Initial Severity" name="initialSeverity" />
          <InputGroup label="Priority" name="priority" />
        </div>
      </div>

      <div className="form-actions">
        <button className="btn-secondary" onClick={() => dispatch(resetForm())}>
          ↺ Reset Form
        </button>
        <button className="btn-primary" onClick={handleSave}>
          💾 Save Complaint
        </button>
      </div>
    </div>
  );
};

export default ComplaintForm;

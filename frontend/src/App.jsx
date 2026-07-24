import React from "react";
import ComplaintForm from "./components/ComplaintForm";
import AIAssistant from "./components/AIAssistant";
import "./App.css";

function App() {
  return (
    <div className="app-container">
      <ComplaintForm />
      <AIAssistant />
    </div>
  );
}

export default App;

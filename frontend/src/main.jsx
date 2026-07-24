import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css"; // Or whatever your global CSS file is named

// 1. Import the Provider from react-redux
import { Provider } from "react-redux";

// 2. Import the store you created earlier
import { store } from "./store/store";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {/* 3. Wrap your App with the Provider and pass the store */}
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>,
);

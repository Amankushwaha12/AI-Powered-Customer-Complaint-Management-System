import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// This will eventually call your FastAPI backend
export const extractDataFromDocument = createAsyncThunk(
  "complaint/extractData",
  async (file, { dispatch }) => {
    // Start progress
    dispatch(setExtractionProgress(15));

    // Prepare the file to be sent to FastAPI
    const formData = new FormData();
    formData.append("file", file);

    try {
      // Simulate reading progress for a smooth UI experience
      setTimeout(() => dispatch(setExtractionProgress(45)), 1000);
      setTimeout(() => dispatch(setExtractionProgress(85)), 2500);

      // Call your actual FastAPI backend
      const response = await fetch("http://127.0.0.1:8000/api/extract", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Server responded with an error");
      }

      const extractedData = await response.json();

      // Complete progress and return data to the Redux state
      dispatch(setExtractionProgress(100));
      return extractedData;
    } catch (error) {
      console.error("Failed to extract document:", error);
      // Fallback or error handling can go here
      throw error;
    }
  },
);

const initialState = {
  formData: {
    complaintSource: "",
    customerName: "",
    productName: "",
    productStrength: "",
    batchNumber: "",
    mfgDate: "",
    expiryDate: "",
    quantityAffected: "",
    complaintType: "",
    complaintDate: "",
    complaintDescription: "",
    initialSeverity: "",
    priority: "",
  },
  aiState: {
    progress: 0,
    isExtracting: false,
    messages: [
      {
        sender: "ai",
        text: "Upload a complaint document or paste text above. I will automatically extract the details and populate the form for you.",
      },
    ],
  },
};

export const complaintSlice = createSlice({
  name: "complaint",
  initialState,
  reducers: {
    updateFormField: (state, action) => {
      const { field, value } = action.payload;
      state.formData[field] = value;
    },
    resetForm: (state) => {
      state.formData = initialState.formData;
      state.aiState.progress = 0;
      state.aiState.isExtracting = false;
    },
    setExtractionProgress: (state, action) => {
      state.aiState.progress = action.payload;
    },
    addChatMessage: (state, action) => {
      state.aiState.messages.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(extractDataFromDocument.pending, (state) => {
        state.aiState.isExtracting = true;
        state.aiState.progress = 10;
      })
      .addCase(extractDataFromDocument.fulfilled, (state, action) => {
        state.aiState.isExtracting = false;
        // Merge the AI extracted data into our form data
        state.formData = { ...state.formData, ...action.payload };
        state.aiState.messages.push({
          sender: "ai",
          text: "Extraction complete! I have populated the form with the available details. Please review them.",
        });
      });
  },
});

export const {
  updateFormField,
  resetForm,
  setExtractionProgress,
  addChatMessage,
} = complaintSlice.actions;
export default complaintSlice.reducer;

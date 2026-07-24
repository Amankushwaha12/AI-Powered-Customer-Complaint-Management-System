from fastapi import FastAPI, UploadFile, File, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import io
import pdfplumber

import models
from database import engine, get_db
from ai_agent import process_document

# Create DB tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="AIVOA Complaint API")

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"status": "API is running"}

@app.post("/api/extract", response_model=models.ComplaintResponse)
async def extract_complaint_data(file: UploadFile = File(...)):
    """
    Receives the uploaded PDF/Email from the frontend, parses the text, 
    and uses LangGraph + Groq to extract structured QMS data.
    """
    try:
        content = await file.read()
        extracted_text = ""

        # Handle PDF parsing
        if file.filename.lower().endswith(".pdf"):
            with pdfplumber.open(io.BytesIO(content)) as pdf:
                extracted_text = "\n".join(
                    page.extract_text() for page in pdf.pages if page.extract_text()
                )
        # Handle standard text files / EMLs
        else:
            extracted_text = content.decode("utf-8", errors="ignore")

        if not extracted_text.strip():
            raise HTTPException(status_code=400, detail="Could not extract text from the document.")

        print(f"Processing document: {file.filename}...")
        
        # Pass the extracted text to our LangGraph AI Agent
        ai_extracted_data = process_document(extracted_text)
        
        # Return the AI structured JSON back to the React frontend
        return models.ComplaintResponse(**ai_extracted_data)

    except Exception as e:
        print(f"Error processing file: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/complaints", response_model=models.ComplaintResponse)
def save_complaint(complaint: models.ComplaintResponse, db: Session = Depends(get_db)):
    """
    Receives the verified form data from the React frontend 
    and saves it permanently to the MySQL database.
    """
    try:
        # Convert the Pydantic schema to a SQLAlchemy model
        db_complaint = models.Complaint(
            complaint_source=complaint.complaintSource,
            customer_name=complaint.customerName,
            product_name=complaint.productName,
            product_strength=complaint.productStrength,
            batch_number=complaint.batchNumber,
            mfg_date=complaint.mfgDate if complaint.mfgDate else None,
            expiry_date=complaint.expiryDate if complaint.expiryDate else None,
            quantity_affected=float(complaint.quantityAffected) if complaint.quantityAffected else None,
            complaint_type=complaint.complaintType,
            complaint_date=complaint.complaintDate if complaint.complaintDate else None,
            complaint_description=complaint.complaintDescription,
            initial_severity=complaint.initialSeverity,
            priority=complaint.priority
        )
        
        # Save to MySQL
        db.add(db_complaint)
        db.commit()
        db.refresh(db_complaint)
        
        print(f"Successfully saved complaint from {complaint.customerName} to database.")
        return complaint
        
    except Exception as e:
        print(f"Database error: {e}")
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to save complaint to database.")
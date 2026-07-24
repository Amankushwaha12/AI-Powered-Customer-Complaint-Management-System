from sqlalchemy import Column, Integer, String, Date, Text, Float
from database import Base
from pydantic import BaseModel
from typing import Optional

# --- SQLAlchemy DB Model ---
class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(Integer, primary_key=True, index=True)
    complaint_source = Column(String(50))
    customer_name = Column(String(100))
    product_name = Column(String(100))
    product_strength = Column(String(50))
    batch_number = Column(String(50))
    mfg_date = Column(Date, nullable=True)
    expiry_date = Column(Date, nullable=True)
    quantity_affected = Column(Float, nullable=True)
    complaint_type = Column(String(50))
    complaint_date = Column(Date, nullable=True)
    complaint_description = Column(Text)
    initial_severity = Column(String(50))
    priority = Column(String(50))

# --- Pydantic Schema (for API responses) ---
class ComplaintResponse(BaseModel):
    complaintSource: Optional[str] = ""
    customerName: Optional[str] = ""
    productName: Optional[str] = ""
    productStrength: Optional[str] = ""
    batchNumber: Optional[str] = ""
    mfgDate: Optional[str] = ""
    expiryDate: Optional[str] = ""
    quantityAffected: Optional[str] = ""
    complaintType: Optional[str] = ""
    complaintDate: Optional[str] = ""
    complaintDescription: Optional[str] = ""
    initialSeverity: Optional[str] = ""
    priority: Optional[str] = ""

    class Config:
        from_attributes = True
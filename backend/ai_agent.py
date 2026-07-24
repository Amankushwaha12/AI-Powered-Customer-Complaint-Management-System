import os
import json
from typing import TypedDict
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langgraph.graph import StateGraph, END

# Load environment variables (like GROQ_API_KEY)
load_dotenv()

# 1. Define the State for LangGraph
class AgentState(TypedDict):
    document_text: str
    extracted_data: dict

# 2. Configure the required Groq Model
llm = ChatGroq(
    model="llama-3.3-70b-versatile", # Swapped to the working Llama model
    temperature=0, 
)

# 3. Create the Prompt Template
prompt = ChatPromptTemplate.from_messages([
    ("system", """You are a highly accurate AI Quality Assurance assistant for a pharmaceutical manufacturing Quality Management System (QMS). 
    Your job is to extract customer complaint data from raw emails and documents into a structured JSON format.
    
    Extract the following fields based on the text. If a field is missing, return an empty string "".
    - complaintSource (e.g., Email, PDF, Phone)
    - customerName
    - productName
    - productStrength (e.g., 500mg, 10%)
    - batchNumber (or Lot Number)
    - mfgDate (YYYY-MM-DD format)
    - expiryDate (YYYY-MM-DD format)
    - quantityAffected (extract just the number)
    - complaintType (e.g., Quality Defect, Adverse Event, Packaging Issue)
    - complaintDate (YYYY-MM-DD format)
    - complaintDescription (A concise 1-3 sentence summary of the issue)
    - initialSeverity (Classify as: Low, Medium, High, or Critical)
    - priority (Classify as: Low, Medium, or High)
    
    Return ONLY valid JSON matching these exact keys. Do not include markdown blocks like ```json or any other text."""),
    ("human", "Here is the complaint document:\n\n{document_text}")
])

# 4. Define the Extraction Node
def extract_information(state: AgentState):
    chain = prompt | llm
    response = chain.invoke({"document_text": state["document_text"]})
    
    # Clean up the response to ensure it's pure JSON
    raw_content = response.content.strip()
    if raw_content.startswith("```json"):
        raw_content = raw_content[7:-3].strip()
    elif raw_content.startswith("```"):
        raw_content = raw_content[3:-3].strip()
        
    try:
        extracted_json = json.loads(raw_content)
    except json.JSONDecodeError:
        print("Failed to decode JSON from AI response:", raw_content)
        extracted_json = {} 
        
    return {"extracted_data": extracted_json}

# 5. Build and Compile the LangGraph
workflow = StateGraph(AgentState)
workflow.add_node("extract", extract_information)
workflow.set_entry_point("extract")
workflow.add_edge("extract", END)

complaint_agent = workflow.compile()

# Helper function to trigger the graph from FastAPI
def process_document(text: str) -> dict:
    initial_state = {"document_text": text, "extracted_data": {}}
    result = complaint_agent.invoke(initial_state)
    return result["extracted_data"]
from fastapi import FastAPI, APIRouter, UploadFile, File, Form, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone

# Import code analysis modules
from analyzer.ast_analyzer import analyze_code
from analyzer.complexity import calculate_complexity
from ml.model import predict_bug
from utils.ai_suggestions import get_ai_suggestions
from utils.quality_score import calculate_quality_score
from utils.file_reader import read_uploaded_file, validate_file_extension


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# Code Review Models
class CodeReviewRequest(BaseModel):
    code: str
    language: str = "python"

class CodeReviewResponse(BaseModel):
    quality_score: int
    complexity: int
    bugs_prediction: str
    bugs_confidence: float
    analysis: dict
    ai_suggestions: str
    improved_code: Optional[str] = None

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    # Exclude MongoDB's _id field from the query results
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks


# Code Review Endpoints
@api_router.post("/review", response_model=CodeReviewResponse)
async def review_code(request: CodeReviewRequest):
    """
    Analyze code and provide quality score, bugs, optimizations, and AI suggestions
    """
    try:
        code = request.code
        language = request.language.lower()
        
        # Only perform AST analysis for Python
        if language == "python":
            analysis = analyze_code(code)
            complexity = calculate_complexity(code)
        else:
            # For other languages, provide basic metrics
            analysis = {
                "functions": [],
                "num_functions": code.count("function") + code.count("def"),
                "loops": code.count("for") + code.count("while"),
                "conditionals": code.count("if")
            }
            complexity = analysis["loops"] + analysis["conditionals"] + 1
        
        # Calculate quality score
        score = calculate_quality_score(analysis, complexity)
        
        # Prepare features for ML prediction
        features = {
            "num_functions": analysis.get("num_functions", 0),
            "loops": analysis.get("loops", 0),
            "conditionals": analysis.get("conditionals", 0),
            "complexity": complexity
        }
        
        # Predict bugs
        prediction, probability = predict_bug(features)
        
        # Get AI suggestions
        ai_suggestions = get_ai_suggestions(code, language)
        
        # Parse AI suggestions to extract improved code if present
        improved_code = None
        if "```" in ai_suggestions:
            # Try to extract code block from AI response
            parts = ai_suggestions.split("```")
            if len(parts) >= 3:
                improved_code = parts[1].strip()
                # Remove language identifier if present
                if "\n" in improved_code:
                    lines = improved_code.split("\n")
                    if lines[0].strip() in ["python", "javascript", "java", "cpp", "c++"]:
                        improved_code = "\n".join(lines[1:])
        
        return CodeReviewResponse(
            quality_score=score,
            complexity=complexity,
            bugs_prediction="Potential Issues Detected" if prediction == 1 else "No Major Issues",
            bugs_confidence=round(probability * 100, 2),
            analysis=analysis,
            ai_suggestions=ai_suggestions,
            improved_code=improved_code
        )
    
    except Exception as e:
        logger.error(f"Error in code review: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error analyzing code: {str(e)}")


@api_router.post("/review/upload")
async def review_uploaded_file(
    file: UploadFile = File(...),
    language: str = Form(...)
):
    """
    Accept file upload and analyze the code
    """
    try:
        # Validate file extension
        allowed_extensions = [".py", ".js", ".java", ".cpp", ".c", ".ts", ".jsx", ".tsx"]
        if not validate_file_extension(file.filename, allowed_extensions):
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported file type. Allowed: {', '.join(allowed_extensions)}"
            )
        
        # Read file content
        content = await file.read()
        code = read_uploaded_file(content, file.filename)
        
        # Create request and analyze
        request = CodeReviewRequest(code=code, language=language)
        return await review_code(request)
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error processing uploaded file: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
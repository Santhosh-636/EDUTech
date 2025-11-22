from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


class Student(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    name: str
    email: str


class Course(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    title: str
    description: Optional[str] = None


class AttentionMetric(BaseModel):
    timestamp: datetime
    attention_score: float


class AttentionSessionCreate(BaseModel):
    student_id: str
    course_id: Optional[str] = None
    metrics: List[AttentionMetric]


class PomodoroStart(BaseModel):
    student_id: str
    course_id: Optional[str] = None
    duration_minutes: int = 25


class PomodoroEnd(BaseModel):
    session_id: str
    average_attention: float


class DashboardSummary(BaseModel):
    student_id: str
    total_focus_minutes: float
    average_attention: float


class RAGIngestRequest(BaseModel):
    student_id: Optional[str] = None
    course_id: Optional[str] = None
    content: str


class RAGQueryRequest(BaseModel):
    student_id: Optional[str] = None
    course_id: Optional[str] = None
    question: str

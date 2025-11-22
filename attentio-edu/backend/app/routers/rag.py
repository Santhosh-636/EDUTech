from typing import Any, List, Optional
from io import BytesIO

from fastapi import APIRouter, Depends, UploadFile, File, Form
from pydantic import BaseModel
from openai import OpenAI
import PyPDF2
from docx import Document

from ..config import OPENAI_API_KEY
from ..db import get_db

router = APIRouter(prefix="/rag", tags=["rag"])

client = OpenAI(api_key=OPENAI_API_KEY or None)


class RAGIngestPayload(BaseModel):
    student_id: str | None = None
    course_id: str | None = None
    content: str


class RAGQueryPayload(BaseModel):
    student_id: str | None = None
    course_id: str | None = None
    question: str


def _clean_text(text: str) -> str:
    """Remove problematic surrogate characters and ensure UTF-8 safe string."""
    if not isinstance(text, str):
        text = str(text)
    # Encode/decode ignoring characters that can't be represented in UTF-8
    return text.encode("utf-8", errors="ignore").decode("utf-8", errors="ignore")


async def embed_text(texts: List[str]) -> List[List[float]]:
    # Using synchronous client call inside async endpoint (fast enough for this use case)
    safe_inputs = [_clean_text(t) for t in texts]
    resp = client.embeddings.create(model="text-embedding-3-small", input=safe_inputs)
    return [item.embedding for item in resp.data]


def _extract_text_from_pdf(data: bytes) -> str:
    reader = PyPDF2.PdfReader(BytesIO(data))
    parts: List[str] = []
    for page in reader.pages:
        text = page.extract_text() or ""
        parts.append(text)
    return "\n".join(parts)


def _extract_text_from_docx(data: bytes) -> str:
    document = Document(BytesIO(data))
    return "\n".join(p.text for p in document.paragraphs)


@router.post("/ingest")
async def ingest_material(payload: RAGIngestPayload, db=Depends(get_db)) -> Any:
    embeddings = await embed_text([payload.content])
    doc = payload.dict()
    doc["embedding"] = embeddings[0]
    result = await db["rag_docs"].insert_one(doc)
    return {"doc_id": str(result.inserted_id)}


@router.post("/ingest-file")
async def ingest_file(
    student_id: Optional[str] = Form(None),
    course_id: Optional[str] = Form(None),
    file: UploadFile = File(...),
    db=Depends(get_db),
) -> Any:
    raw = await file.read()
    filename = file.filename or ""
    name_lower = filename.lower()

    if name_lower.endswith(".pdf"):
        content = _extract_text_from_pdf(raw)
    elif name_lower.endswith(".docx") or name_lower.endswith(".doc"):
        content = _extract_text_from_docx(raw)
    else:
        # Fallback: treat as plain text
        content = raw.decode("utf-8", errors="ignore")

    embeddings = await embed_text([_clean_text(content)])
    doc = {
        "student_id": student_id,
        "course_id": course_id,
        "content": content,
        "filename": filename,
        "embedding": embeddings[0],
    }
    result = await db["rag_docs"].insert_one(doc)
    return {"doc_id": str(result.inserted_id)}


@router.post("/ask")
async def ask_question(payload: RAGQueryPayload, db=Depends(get_db)) -> Any:
    docs = await db["rag_docs"].find({}).to_list(length=20)
    context = "\n\n".join(_clean_text(d.get("content", "")) for d in docs)
    completion = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": "You are a helpful study assistant that answers using the provided context."},
            {"role": "user", "content": f"Context:\n{context}\n\nQuestion: {payload.question}"},
        ],
    )
    answer = completion.choices[0].message.content
    return {"answer": answer}

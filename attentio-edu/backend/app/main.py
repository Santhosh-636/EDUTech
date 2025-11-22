from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers import attention, dashboard, rag, auth

app = FastAPI(title="AttentioEdu API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(attention.router)
app.include_router(dashboard.router)
app.include_router(rag.router)
app.include_router(auth.router)


@app.get("/health")
async def health_check():
    return {"status": "ok"}

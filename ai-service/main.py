"""
Bharat Yatra — Multi-agent AI service for India travel planning.
Coordinates specialized agents: transport, stays, attractions, budget, weather.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
from agents.orchestrator import run_plan_agents, run_recommend_agents

app = FastAPI(title="Bharat Yatra AI", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class PlanRequest(BaseModel):
    name: str
    destination: str
    total_budget: float = Field(..., alias="totalBudget")
    from_city: str = Field(default="New Delhi", alias="from")

    class Config:
        populate_by_name = True


class RecommendRequest(BaseModel):
    name: Optional[str] = None
    travel_history: list = Field(default_factory=list, alias="travelHistory")
    preferences: Optional[dict] = None
    last_destination: Optional[str] = Field(None, alias="lastDestination")

    class Config:
        populate_by_name = True


@app.get("/health")
def health():
    return {"status": "ok", "service": "bharat-yatra-ai"}


@app.post("/agents/plan")
def agents_plan(req: PlanRequest):
    result = run_plan_agents(
        name=req.name,
        destination=req.destination,
        total_budget=req.total_budget,
        from_city=req.from_city,
    )
    return result


@app.post("/agents/recommend")
def agents_recommend(req: RecommendRequest):
    profile = {
        "name": req.name,
        "travel_history": req.travel_history,
        "preferences": req.preferences or {},
        "last_destination": req.last_destination,
    }
    return run_recommend_agents(profile)

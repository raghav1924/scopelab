from typing import List
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="ScopeLab Cascade API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class ScopePreset(BaseModel):
    id: str = Field(..., min_length=1)
    name: str = Field(..., min_length=1)
    mode: str = Field(..., pattern="^(donut|layer|audit)$")
    rootSelector: str = Field(..., min_length=1)
    limitSelector: str = Field(..., min_length=1)
    targetSelector: str = Field(..., min_length=1)
    enableDonutLimit: bool = True
    useCascadeLayer: bool = True
    layerOrder: List[str] = ["reset", "base", "components", "utilities"]
    activeLayer: str = "components"


SCOPES: List[ScopePreset] = [
    ScopePreset(
        id="card-donut-slot",
        name="Card Donut Scope (.card to .slot)",
        mode="donut",
        rootSelector=".card",
        limitSelector=".card-slot",
        targetSelector="h3, p",
        enableDonutLimit=True,
        useCascadeLayer=True,
        layerOrder=["reset", "base", "components", "utilities"],
        activeLayer="components",
    ),
    ScopePreset(
        id="modal-layer-priority",
        name="Cascade Layer Override",
        mode="layer",
        rootSelector=".dialog",
        limitSelector=".dialog-body",
        targetSelector=".label",
        enableDonutLimit=True,
        useCascadeLayer=True,
        layerOrder=["reset", "tokens", "components", "overrides"],
        activeLayer="overrides",
    ),
]


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "scopelab-api", "scopes": len(SCOPES)}


@app.get("/api/scopes", response_model=List[ScopePreset])
def list_scopes():
    return SCOPES


@app.post("/api/scopes", response_model=ScopePreset, status_code=201)
def create_scope(preset: ScopePreset):
    SCOPES.insert(0, preset)
    return preset


@app.delete("/api/scopes/{scope_id}")
def delete_scope(scope_id: str):
    for idx, item in enumerate(SCOPES):
        if item.id == scope_id:
            SCOPES.pop(idx)
            return {"deleted": scope_id}
    raise HTTPException(status_code=404, detail="Scope preset not found")

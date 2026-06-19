from fastapi import APIRouter

from app.api.deps import DashboardServiceDep
from app.schemas.dashboard import DashboardSummary

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/summary", response_model=DashboardSummary)
async def dashboard_summary(svc: DashboardServiceDep) -> DashboardSummary:
    return await svc.summary()

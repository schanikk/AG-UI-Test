from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()


class HelloResponse(BaseModel):
    message: str


@router.get("", operation_id="hello", summary="Hello from this Mistral App")
async def hello(name: str = "world") -> HelloResponse:
    return HelloResponse(message=f"Hello, {name}! Served by your first Mistral App.")

from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum


class QuantizationMode(str, Enum):
    NONE = "none"
    INT8 = "8bit"
    INT4 = "4bit"


class GenerateRequest(BaseModel):
    prompt: str = Field(..., min_length=1, description="Text prompt for generation")
    images: Optional[List[str]] = Field(None, description="Base64 encoded images for I2I mode")
    width: int = Field(1024, ge=256, le=2048, description="Image width (must be divisible by 32)")
    height: int = Field(1024, ge=256, le=2048, description="Image height (must be divisible by 32)")
    num_inference_steps: int = Field(50, ge=1, le=100, description="Number of inference steps")
    guidance_scale: float = Field(1.5, ge=0.1, le=20.0, description="Guidance scale")
    seed: Optional[int] = Field(None, description="Random seed (None for random)")
    quantization: QuantizationMode = Field(QuantizationMode.INT8, description="Quantization mode")


class GenerateResponse(BaseModel):
    task_id: str
    status: str
    image: Optional[str] = None
    error: Optional[str] = None
    progress: float = 0.0
    current_step: int = 0
    total_steps: int = 0


class GalleryItem(BaseModel):
    id: str
    image: str
    prompt: str
    mode: str
    width: int
    height: int
    steps: int
    guidance_scale: float
    seed: int
    created_at: str

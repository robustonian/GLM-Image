import uuid
import asyncio
import json
from datetime import datetime
from typing import Dict, Any
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from sse_starlette.sse import EventSourceResponse

from .models import GenerateRequest, GenerateResponse, GalleryItem, QuantizationMode
from .pipeline import pipeline_manager, image_to_base64, base64_to_image

app = FastAPI(title="GLM-Image Web UI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

tasks: Dict[str, Dict[str, Any]] = {}
gallery: Dict[str, GalleryItem] = {}


@app.post("/api/generate", response_model=GenerateResponse)
async def generate(request: GenerateRequest):
    if request.width % 32 != 0:
        raise HTTPException(400, "Width must be divisible by 32")
    if request.height % 32 != 0:
        raise HTTPException(400, "Height must be divisible by 32")

    task_id = str(uuid.uuid4())
    tasks[task_id] = {
        "status": "pending",
        "progress": 0.0,
        "current_step": 0,
        "total_steps": request.num_inference_steps,
        "image": None,
        "error": None,
        "request": request,
    }

    asyncio.create_task(run_generation(task_id, request))

    return GenerateResponse(
        task_id=task_id,
        status="pending",
        progress=0.0,
        current_step=0,
        total_steps=request.num_inference_steps
    )


async def run_generation(task_id: str, request: GenerateRequest):
    try:
        tasks[task_id]["status"] = "running"

        images = None
        if request.images:
            images = [base64_to_image(img) for img in request.images]

        def progress_callback(step: int, total: int):
            tasks[task_id]["current_step"] = step
            tasks[task_id]["progress"] = step / total

        result_image, seed = await pipeline_manager.generate(
            prompt=request.prompt,
            images=images,
            width=request.width,
            height=request.height,
            num_inference_steps=request.num_inference_steps,
            guidance_scale=request.guidance_scale,
            seed=request.seed,
            quantization=request.quantization,
            progress_callback=progress_callback
        )

        image_b64 = image_to_base64(result_image)
        tasks[task_id]["image"] = image_b64
        tasks[task_id]["status"] = "completed"
        tasks[task_id]["progress"] = 1.0
        tasks[task_id]["seed"] = seed

        item_id = str(uuid.uuid4())
        gallery[item_id] = GalleryItem(
            id=item_id,
            image=image_b64,
            prompt=request.prompt,
            mode="i2i" if request.images else "t2i",
            width=request.width,
            height=request.height,
            steps=request.num_inference_steps,
            guidance_scale=request.guidance_scale,
            seed=seed,
            created_at=datetime.now().isoformat()
        )

    except Exception as e:
        tasks[task_id]["status"] = "error"
        tasks[task_id]["error"] = str(e)


@app.get("/api/progress/{task_id}")
async def get_progress(task_id: str):
    async def event_generator():
        while True:
            if task_id not in tasks:
                yield {"event": "error", "data": json.dumps({"error": "Task not found"})}
                break

            task = tasks[task_id]
            data = {
                "status": task["status"],
                "progress": task["progress"],
                "current_step": task["current_step"],
                "total_steps": task["total_steps"],
            }

            if task["status"] == "completed":
                data["image"] = task["image"]
                data["seed"] = task.get("seed")
                yield {"event": "complete", "data": json.dumps(data)}
                break
            elif task["status"] == "error":
                data["error"] = task["error"]
                yield {"event": "error", "data": json.dumps(data)}
                break
            else:
                yield {"event": "progress", "data": json.dumps(data)}

            await asyncio.sleep(0.5)

    return EventSourceResponse(event_generator())


@app.get("/api/gallery")
async def get_gallery():
    items = list(gallery.values())
    items.sort(key=lambda x: x.created_at, reverse=True)
    return items[:50]


@app.delete("/api/gallery/{item_id}")
async def delete_gallery_item(item_id: str):
    if item_id not in gallery:
        raise HTTPException(404, "Item not found")
    del gallery[item_id]
    return {"status": "deleted"}


@app.get("/api/status")
async def get_status():
    return {
        "status": "ready",
        "model_loaded": pipeline_manager._pipe is not None,
        "quantization": pipeline_manager._current_quantization
    }


frontend_path = Path(__file__).parent.parent / "frontend" / "dist"

if frontend_path.exists():
    app.mount("/assets", StaticFiles(directory=frontend_path / "assets"), name="assets")

    @app.get("/{full_path:path}")
    async def serve_frontend(full_path: str):
        file_path = frontend_path / full_path
        if file_path.exists() and file_path.is_file():
            return FileResponse(file_path)
        return FileResponse(frontend_path / "index.html")

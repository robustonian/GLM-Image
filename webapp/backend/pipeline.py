import torch
import asyncio
import base64
import io
from typing import Optional, List, Callable
from PIL import Image
from diffusers import PipelineQuantizationConfig
from diffusers.pipelines.glm_image import GlmImagePipeline
from diffusers.quantizers.quantization_config import BitsAndBytesConfig, TorchAoConfig

from .models import QuantizationMode


class GLMImagePipelineManager:
    _instance: Optional["GLMImagePipelineManager"] = None
    _pipe: Optional[GlmImagePipeline] = None
    _current_quantization: Optional[QuantizationMode] = None
    _model_path: str = "../models/zai-org/GLM-Image"
    _loading: bool = False

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    async def get_pipeline(self, quantization: QuantizationMode = QuantizationMode.FP8) -> GlmImagePipeline:
        if self._pipe is not None and self._current_quantization == quantization:
            return self._pipe

        if self._loading:
            while self._loading:
                await asyncio.sleep(0.5)
            return self._pipe

        self._loading = True
        try:
            if self._pipe is not None:
                del self._pipe
                torch.cuda.empty_cache()

            quantization_config = None
            if quantization == QuantizationMode.NF4:
                quantization_config = PipelineQuantizationConfig(
                    quant_mapping={
                        "transformer": BitsAndBytesConfig(
                            load_in_4bit=True,
                            bnb_4bit_quant_type="nf4",
                            bnb_4bit_compute_dtype=torch.bfloat16,
                        )
                    },
                )
            elif quantization == QuantizationMode.FP8:
                quantization_config = PipelineQuantizationConfig(
                    quant_mapping={
                        "transformer": TorchAoConfig(quant_type="float8_weight_only"),
                    },
                )

            self._pipe = GlmImagePipeline.from_pretrained(
                self._model_path,
                torch_dtype=torch.bfloat16,
                quantization_config=quantization_config
            )
            self._pipe.enable_model_cpu_offload()
            self._current_quantization = quantization
            return self._pipe
        finally:
            self._loading = False

    async def generate(
        self,
        prompt: str,
        images: Optional[List[Image.Image]] = None,
        width: int = 1024,
        height: int = 1024,
        num_inference_steps: int = 50,
        guidance_scale: float = 1.5,
        seed: Optional[int] = None,
        quantization: QuantizationMode = QuantizationMode.FP8,
        progress_callback: Optional[Callable[[int, int], None]] = None
    ) -> Image.Image:
        pipe = await self.get_pipeline(quantization)

        if seed is None:
            seed = torch.randint(0, 2**32 - 1, (1,)).item()

        generator = torch.Generator(device="cuda").manual_seed(seed)

        def callback_on_step_end(pipe, step_index, timestep, callback_kwargs):
            if progress_callback:
                progress_callback(step_index + 1, num_inference_steps)
            return callback_kwargs

        kwargs = {
            "prompt": prompt,
            "height": height,
            "width": width,
            "num_inference_steps": num_inference_steps,
            "guidance_scale": guidance_scale,
            "generator": generator,
            "callback_on_step_end": callback_on_step_end,
        }

        if images:
            kwargs["image"] = images

        def run_pipeline():
            # i2i: 必要なコンポーネントのフックを削除してCUDAに移動
            if images:
                from accelerate.hooks import remove_hook_from_module
                # VAEとvision_language_encoderのフックを削除してCUDAに移動
                remove_hook_from_module(pipe.vae, recurse=True)
                remove_hook_from_module(pipe.vision_language_encoder, recurse=True)
                pipe.vae.to("cuda")
                pipe.vision_language_encoder.to("cuda")
            return pipe(**kwargs).images[0]

        loop = asyncio.get_event_loop()
        result = await loop.run_in_executor(None, run_pipeline)

        return result, seed


def image_to_base64(image: Image.Image) -> str:
    buffer = io.BytesIO()
    image.save(buffer, format="PNG")
    return base64.b64encode(buffer.getvalue()).decode("utf-8")


def base64_to_image(b64_string: str) -> Image.Image:
    if "," in b64_string:
        b64_string = b64_string.split(",")[1]
    image_data = base64.b64decode(b64_string)
    return Image.open(io.BytesIO(image_data)).convert("RGB")


pipeline_manager = GLMImagePipelineManager()

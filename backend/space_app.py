import os

# Disable Gradio 5 Node SSR proxy so nothing collides on port 7860/7861
os.environ["GRADIO_SSR_MODE"] = "false"

import spaces
import gradio as gr
import uvicorn
from app.main import app as fastapi_app


@spaces.GPU
def health_check():
    return "iLoveDownload API is running!"


with gr.Blocks(title="iLoveDownload API") as demo:
    gr.Markdown(
        "# ⬇️ iLoveDownload Backend API\n"
        "FastAPI + yt-dlp + FFmpeg is **running**.\n\n"
        "- Swagger API Docs: [`/api/docs`](/api/docs)\n"
        "- Live Stats: [`/api/stats`](/api/stats)"
    )
    btn = gr.Button("Check Status")
    out = gr.Textbox(label="Status")
    btn.click(health_check, outputs=out)

# Mount Gradio at '/' while keeping all FastAPI '/api/*' routes active
app = gr.mount_gradio_app(fastapi_app, demo, path="/")

if __name__ == "__main__":
    _zero = getattr(spaces, "zero", None)
    if _zero is not None and hasattr(_zero, "startup") and not hasattr(_zero, "ZeroGPUMiddleware"):
        try:
            _zero.startup()
        except Exception as exc:
            print(f"ZeroGPU startup note: {exc}")

    uvicorn.run(app, host="0.0.0.0", port=7860)

import os
import gradio as gr
import uvicorn
from app.main import app as fastapi_app

with gr.Blocks(title="iLoveDownload API") as demo:
    gr.Markdown(
        "# ⬇️ iLoveDownload Backend API\n"
        "FastAPI + yt-dlp + FFmpeg is **running**.\n\n"
        "- Swagger API Docs: [`/api/docs`](/api/docs)\n"
        "- Live Stats: [`/api/stats`](/api/stats)"
    )

# Mount Gradio at '/' while keeping all FastAPI '/api/*' routes active
app = gr.mount_gradio_app(fastapi_app, demo, path="/")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=int(os.environ.get("PORT", 7860)))

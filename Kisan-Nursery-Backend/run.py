import uvicorn

if __name__ == "__main__":
    print("[KrushiLink] Starting FastAPI server on 0.0.0.0:8000 (accessible across local network)...")
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)

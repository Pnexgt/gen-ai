import uvicorn
import sys
import os

if __name__ == "__main__":
    # Add backend directory to path so we can import app.main
    sys.path.append(os.path.join(os.path.dirname(__file__), "backend"))

    uvicorn.run(
        "app.main:app",
        host="127.0.0.1",
        port=8000,
        reload=True,
        reload_dirs=["backend/app"],
        reload_excludes=["uploads/*", "__pycache__/*", "*.pyc", ".git/*", "*.csv"]
    )

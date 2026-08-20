import sys
import uvicorn
from app.main import app

if __name__ == "__main__":
    is_frozen = getattr(sys, 'frozen', False)
    uvicorn.run(app, host="127.0.0.1", port=8000, reload=not is_frozen)

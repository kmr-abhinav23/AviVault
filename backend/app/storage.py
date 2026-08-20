import os
from pathlib import Path

def get_data_dir() -> Path:
    """
    Returns the platform-dependent application data directory for AviVault.
    Priority:
    1. AVIVAULT_DATA_DIR env variable if set
    2. ~/.local/share/avivault (or ~/AviVault Data)
    """
    env_dir = os.getenv("AVIVAULT_DATA_DIR")
    if env_dir:
        data_path = Path(env_dir)
    else:
        home = Path.home()
        data_path = home / ".local" / "share" / "avivault"
    
    data_path.mkdir(parents=True, exist_ok=True)
    
    # Subdirectories
    (data_path / "uploads").mkdir(parents=True, exist_ok=True)
    (data_path / "backups").mkdir(parents=True, exist_ok=True)
    
    return data_path

def get_db_path() -> Path:
    return get_data_dir() / "avivault.db"

def get_key_path() -> Path:
    return get_data_dir() / "avivault.key"

def get_uploads_dir() -> Path:
    d = get_data_dir() / "uploads"
    d.mkdir(parents=True, exist_ok=True)
    return d

def get_backups_dir() -> Path:
    d = get_data_dir() / "backups"
    d.mkdir(parents=True, exist_ok=True)
    return d

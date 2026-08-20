import os
import base64
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from app.storage import get_key_path

_KEY: bytes | None = None

def get_or_create_key() -> bytes:
    global _KEY
    if _KEY is not None:
        return _KEY
    
    key_file = get_key_path()
    if key_file.exists():
        key_b64 = key_file.read_text().strip()
        _KEY = base64.urlsafe_b64decode(key_b64.encode('utf-8'))
    else:
        # Generate 256-bit key for AES-256-GCM
        _KEY = AESGCM.generate_key(bit_length=256)
        key_b64 = base64.urlsafe_b64encode(_KEY).decode('utf-8')
        key_file.write_text(key_b64)
        # Secure file permissions on Unix
        try:
            os.chmod(key_file, 0o600)
        except Exception:
            pass
    return _KEY

def encrypt_text(plaintext: str | None) -> str | None:
    if not plaintext:
        return None
    key = get_or_create_key()
    aesgcm = AESGCM(key)
    nonce = os.urandom(12)  # 96-bit nonce for GCM
    ciphertext = aesgcm.encrypt(nonce, plaintext.encode('utf-8'), None)
    # Combine nonce + ciphertext
    payload = nonce + ciphertext
    return base64.urlsafe_b64encode(payload).decode('utf-8')

def decrypt_text(encrypted_b64: str | None) -> str | None:
    if not encrypted_b64:
        return None
    try:
        key = get_or_create_key()
        aesgcm = AESGCM(key)
        payload = base64.urlsafe_b64decode(encrypted_b64.encode('utf-8'))
        nonce = payload[:12]
        ciphertext = payload[12:]
        decrypted = aesgcm.decrypt(nonce, ciphertext, None)
        return decrypted.decode('utf-8')
    except Exception:
        # Return fallback error indicator or original if corrupted
        return "[Decryption Failed]"

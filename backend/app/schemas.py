from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

# --- Custom Fields ---
class CustomFieldBase(BaseModel):
    field_name: str
    field_value: str
    is_secret: bool = False

class CustomFieldCreate(CustomFieldBase):
    pass

class CustomFieldResponse(CustomFieldBase):
    id: str

    class Config:
        from_attributes = True

# --- Attachments ---
class AttachmentResponse(BaseModel):
    id: str
    file_name: str
    file_size: int
    file_type: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

# --- Shortcut URLs ---
class ShortcutURLBase(BaseModel):
    title: str
    url: str
    is_primary: bool = False
    sort_order: int = 0

class ShortcutURLCreate(ShortcutURLBase):
    pass

class ShortcutURLResponse(ShortcutURLBase):
    id: str

    class Config:
        from_attributes = True

# --- Credentials ---
class CredentialBase(BaseModel):
    account_name: Optional[str] = None
    username: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = None  # Plaintext in API payload
    notes: Optional[str] = None

class CredentialCreate(CredentialBase):
    pass

class CredentialResponse(BaseModel):
    id: str
    account_name: Optional[str] = None
    username: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = None  # Decrypted in API response
    notes: Optional[str] = None

    class Config:
        from_attributes = True

# --- Labels ---
class LabelBase(BaseModel):
    name: str
    tab_id: str
    icon: str = "Tag"
    color: str = "#6366f1"
    description: Optional[str] = None
    sort_order: int = 0

class LabelCreate(LabelBase):
    pass

class LabelUpdate(BaseModel):
    name: Optional[str] = None
    tab_id: Optional[str] = None
    icon: Optional[str] = None
    color: Optional[str] = None
    description: Optional[str] = None
    sort_order: Optional[int] = None

class LabelResponse(LabelBase):
    id: str
    created_at: datetime
    updated_at: datetime
    shortcuts_count: int = 0

    class Config:
        from_attributes = True

# --- Shortcuts ---
class ShortcutBase(BaseModel):
    tab_id: str
    label_id: Optional[str] = None
    name: str
    description: Optional[str] = None
    icon: str = "Globe"
    color: str = "#0284c7"
    tags: List[str] = []
    is_favorite: bool = False
    is_pinned: bool = False
    sort_order: int = 0

class ShortcutCreate(ShortcutBase):
    urls: List[ShortcutURLCreate] = []
    credentials: Optional[CredentialCreate] = None
    custom_fields: List[CustomFieldCreate] = []

class ShortcutUpdate(BaseModel):
    tab_id: Optional[str] = None
    label_id: Optional[str] = None
    name: Optional[str] = None
    description: Optional[str] = None
    icon: Optional[str] = None
    color: Optional[str] = None
    tags: Optional[List[str]] = None
    is_favorite: Optional[bool] = None
    is_pinned: Optional[bool] = None
    sort_order: Optional[int] = None
    urls: Optional[List[ShortcutURLCreate]] = None
    credentials: Optional[CredentialCreate] = None
    custom_fields: Optional[List[CustomFieldCreate]] = None

class ShortcutResponse(ShortcutBase):
    id: str
    created_at: datetime
    updated_at: datetime
    urls: List[ShortcutURLResponse] = []
    credentials: Optional[CredentialResponse] = None
    custom_fields: List[CustomFieldResponse] = []
    attachments: List[AttachmentResponse] = []

    class Config:
        from_attributes = True

# --- Tabs ---
class TabBase(BaseModel):
    name: str
    icon: str = "Folder"
    color: str = "#3b82f6"
    description: Optional[str] = None
    sort_order: int = 0
    is_favorite: bool = False
    is_pinned: bool = False

class TabCreate(TabBase):
    pass

class TabUpdate(BaseModel):
    name: Optional[str] = None
    icon: Optional[str] = None
    color: Optional[str] = None
    description: Optional[str] = None
    sort_order: Optional[int] = None
    is_favorite: Optional[bool] = None
    is_pinned: Optional[bool] = None

class TabResponse(TabBase):
    id: str
    created_at: datetime
    updated_at: datetime
    labels: List[LabelResponse] = []
    shortcuts_count: int = 0

    class Config:
        from_attributes = True

# --- Secure Notes ---
class SecureNoteBase(BaseModel):
    title: str
    icon: str = "FileText"
    color: str = "#ec4899"
    description: Optional[str] = None
    content: Optional[str] = None  # Plaintext in request/response
    tags: List[str] = []
    is_favorite: bool = False
    is_pinned: bool = False
    sort_order: int = 0

class SecureNoteCreate(SecureNoteBase):
    custom_fields: List[CustomFieldCreate] = []

class SecureNoteUpdate(BaseModel):
    title: Optional[str] = None
    icon: Optional[str] = None
    color: Optional[str] = None
    description: Optional[str] = None
    content: Optional[str] = None
    tags: Optional[List[str]] = None
    is_favorite: Optional[bool] = None
    is_pinned: Optional[bool] = None
    sort_order: Optional[int] = None
    custom_fields: Optional[List[CustomFieldCreate]] = None

class SecureNoteResponse(BaseModel):
    id: str
    title: str
    icon: str
    color: str
    description: Optional[str] = None
    content: Optional[str] = None
    tags: List[str] = []
    is_favorite: bool
    is_pinned: bool
    sort_order: int
    created_at: datetime
    updated_at: datetime
    custom_fields: List[CustomFieldResponse] = []
    attachments: List[AttachmentResponse] = []

    class Config:
        from_attributes = True

# --- Reorder / Bulk Actions ---
class ReorderItem(BaseModel):
    id: str
    sort_order: int

class BulkActionRequest(BaseModel):
    shortcut_ids: List[str]
    action: str  # 'favorite', 'unfavorite', 'pin', 'unpin', 'move_tab', 'move_label', 'delete'
    target_tab_id: Optional[str] = None
    target_label_id: Optional[str] = None

# --- Trash ---
class TrashResponse(BaseModel):
    id: str
    item_type: str
    title: str
    original_data: str
    deleted_at: datetime

    class Config:
        from_attributes = True

# --- Activity ---
class ActivityLogResponse(BaseModel):
    id: str
    action_type: str
    item_type: str
    item_id: Optional[str] = None
    title: str
    details: Optional[str] = None
    timestamp: datetime

    class Config:
        from_attributes = True

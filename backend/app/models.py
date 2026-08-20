import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database import Base

def generate_uuid():
    return str(uuid.uuid4())

def utc_now():
    return datetime.now(timezone.utc)

class Tab(Base):
    __tablename__ = "tabs"

    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, nullable=False)
    icon = Column(String, default="Folder")
    color = Column(String, default="#3b82f6")
    description = Column(Text, nullable=True)
    sort_order = Column(Integer, default=0)
    is_favorite = Column(Boolean, default=False)
    is_pinned = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    labels = relationship("Label", back_populates="tab", cascade="all, delete-orphan")
    shortcuts = relationship("Shortcut", back_populates="tab", cascade="all, delete-orphan")

class Label(Base):
    __tablename__ = "labels"

    id = Column(String, primary_key=True, default=generate_uuid)
    tab_id = Column(String, ForeignKey("tabs.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)
    icon = Column(String, default="Tag")
    color = Column(String, default="#6366f1")
    description = Column(Text, nullable=True)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    tab = relationship("Tab", back_populates="labels")
    shortcuts = relationship("Shortcut", back_populates="label", cascade="all, delete-orphan")

class Shortcut(Base):
    __tablename__ = "shortcuts"

    id = Column(String, primary_key=True, default=generate_uuid)
    tab_id = Column(String, ForeignKey("tabs.id", ondelete="CASCADE"), nullable=False)
    label_id = Column(String, ForeignKey("labels.id", ondelete="SET NULL"), nullable=True)
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    icon = Column(String, default="Globe")
    color = Column(String, default="#0284c7")
    tags = Column(Text, default="[]")  # JSON array string
    is_favorite = Column(Boolean, default=False)
    is_pinned = Column(Boolean, default=False)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    tab = relationship("Tab", back_populates="shortcuts")
    label = relationship("Label", back_populates="shortcuts")
    urls = relationship("ShortcutURL", back_populates="shortcut", cascade="all, delete-orphan")
    credentials = relationship("Credential", back_populates="shortcut", uselist=False, cascade="all, delete-orphan")
    custom_fields = relationship("CustomField", back_populates="shortcut", cascade="all, delete-orphan")
    attachments = relationship("Attachment", back_populates="shortcut", cascade="all, delete-orphan")

class ShortcutURL(Base):
    __tablename__ = "shortcut_urls"

    id = Column(String, primary_key=True, default=generate_uuid)
    shortcut_id = Column(String, ForeignKey("shortcuts.id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False)
    url = Column(String, nullable=False)
    is_primary = Column(Boolean, default=False)
    sort_order = Column(Integer, default=0)

    shortcut = relationship("Shortcut", back_populates="urls")

class Credential(Base):
    __tablename__ = "credentials"

    id = Column(String, primary_key=True, default=generate_uuid)
    shortcut_id = Column(String, ForeignKey("shortcuts.id", ondelete="CASCADE"), nullable=False, unique=True)
    account_name = Column(String, nullable=True)
    username = Column(String, nullable=True)
    email = Column(String, nullable=True)
    password_encrypted = Column(Text, nullable=True)
    notes_encrypted = Column(Text, nullable=True)

    shortcut = relationship("Shortcut", back_populates="credentials")

class CustomField(Base):
    __tablename__ = "custom_fields"

    id = Column(String, primary_key=True, default=generate_uuid)
    shortcut_id = Column(String, ForeignKey("shortcuts.id", ondelete="CASCADE"), nullable=True)
    secure_note_id = Column(String, ForeignKey("secure_notes.id", ondelete="CASCADE"), nullable=True)
    field_name = Column(String, nullable=False)
    field_value = Column(Text, nullable=False)
    is_secret = Column(Boolean, default=False)

    shortcut = relationship("Shortcut", back_populates="custom_fields")
    secure_note = relationship("SecureNote", back_populates="custom_fields")

class SecureNote(Base):
    __tablename__ = "secure_notes"

    id = Column(String, primary_key=True, default=generate_uuid)
    title = Column(String, nullable=False)
    icon = Column(String, default="FileText")
    color = Column(String, default="#ec4899")
    description = Column(Text, nullable=True)
    content_encrypted = Column(Text, nullable=True)
    tags = Column(Text, default="[]")  # JSON array
    is_favorite = Column(Boolean, default=False)
    is_pinned = Column(Boolean, default=False)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    custom_fields = relationship("CustomField", back_populates="secure_note", cascade="all, delete-orphan")
    attachments = relationship("Attachment", back_populates="secure_note", cascade="all, delete-orphan")

class Attachment(Base):
    __tablename__ = "attachments"

    id = Column(String, primary_key=True, default=generate_uuid)
    shortcut_id = Column(String, ForeignKey("shortcuts.id", ondelete="CASCADE"), nullable=True)
    secure_note_id = Column(String, ForeignKey("secure_notes.id", ondelete="CASCADE"), nullable=True)
    file_name = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    file_size = Column(Integer, default=0)
    file_type = Column(String, nullable=True)
    created_at = Column(DateTime, default=utc_now)

    shortcut = relationship("Shortcut", back_populates="attachments")
    secure_note = relationship("SecureNote", back_populates="attachments")

class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(String, primary_key=True, default=generate_uuid)
    action_type = Column(String, nullable=False)  # 'opened', 'added', 'edited', 'moved', 'deleted', 'restored'
    item_type = Column(String, nullable=False)    # 'shortcut', 'tab', 'label', 'note'
    item_id = Column(String, nullable=True)
    title = Column(String, nullable=False)
    details = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=utc_now)

class TrashItem(Base):
    __tablename__ = "trash_items"

    id = Column(String, primary_key=True, default=generate_uuid)
    item_type = Column(String, nullable=False)  # 'tab', 'label', 'shortcut', 'secure_note'
    title = Column(String, nullable=False)
    original_data = Column(Text, nullable=False)  # JSON representation
    deleted_at = Column(DateTime, default=utc_now)

class Setting(Base):
    __tablename__ = "settings"

    key = Column(String, primary_key=True)
    value = Column(Text, nullable=False)  # JSON string

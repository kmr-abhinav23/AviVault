export interface ShortcutURL {
  id?: string;
  title: string;
  url: string;
  is_primary: boolean;
  sort_order?: number;
}

export interface Credential {
  id?: string;
  account_name?: string;
  username?: string;
  email?: string;
  password?: string;
  notes?: string;
}

export interface CustomField {
  id?: string;
  field_name: string;
  field_value: string;
  is_secret: boolean;
}

export interface Attachment {
  id: string;
  file_name: string;
  file_size: number;
  file_type?: string;
  created_at: string;
}

export interface Shortcut {
  id: string;
  tab_id: string;
  label_id?: string;
  name: string;
  description?: string;
  icon: string;
  color: string;
  tags: string[];
  is_favorite: boolean;
  is_pinned: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  urls: ShortcutURL[];
  credentials?: Credential;
  custom_fields: CustomField[];
  attachments: Attachment[];
}

export interface Label {
  id: string;
  tab_id: string;
  name: string;
  icon: string;
  color: string;
  description?: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
  shortcuts_count?: number;
}

export interface Tab {
  id: string;
  name: string;
  icon: string;
  color: string;
  description?: string;
  sort_order: number;
  is_favorite: boolean;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
  labels: Label[];
  shortcuts_count?: number;
}

export interface SecureNote {
  id: string;
  title: string;
  icon: string;
  color: string;
  description?: string;
  content?: string;
  tags: string[];
  is_favorite: boolean;
  is_pinned: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  custom_fields: CustomField[];
  attachments: Attachment[];
}

export interface TrashItem {
  id: string;
  item_type: 'tab' | 'label' | 'shortcut' | 'secure_note';
  title: string;
  original_data: string;
  deleted_at: string;
}

export interface ActivityLog {
  id: string;
  action_type: 'opened' | 'added' | 'edited' | 'moved' | 'deleted' | 'restored';
  item_type: 'shortcut' | 'tab' | 'label' | 'note' | 'backup';
  item_id?: string;
  title: string;
  details?: string;
  timestamp: string;
}

export interface SearchResultItem {
  id: string;
  tab_id?: string;
  label_id?: string;
  type: 'tab' | 'label' | 'shortcut' | 'note';
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  url?: string;
}

export interface SearchResults {
  tabs: SearchResultItem[];
  labels: SearchResultItem[];
  shortcuts: SearchResultItem[];
  notes: SearchResultItem[];
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  layout_mode: 'grid' | 'list' | 'compact';
  default_tab: string;
  confirm_destructive: boolean;
  widgets: {
    favorites: boolean;
    pinned: boolean;
    recent: boolean;
    quick_actions: boolean;
    stats: boolean;
    activity: boolean;
  };
}

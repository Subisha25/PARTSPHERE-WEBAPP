export interface ChatUserSummary {
  id: number;
  name: string;
  email: string | null;
  mobile?: string | null;
  role: string;
  has_profile_photo?: boolean;
  workshop_name?: string | null;
  city?: string | null;
  is_online: boolean;
  last_seen_at?: string | null;
  conversation_id?: number | null;
  unread_count?: number;
  latest_message?: {
    id: number;
    body: string | null;
    created_at: string | null;
  } | null;
  last_message_at?: string | null;
}

export interface ChatConversation {
  id: number;
  type: 'DIRECT' | 'GROUP';
  slug: string | null;
  title: string;
  other_user: ChatUserSummary | null;
  active_members_count: number;
  unread_count: number;
  latest_message: {
    id: number;
    body: string | null;
    sender_id: number;
    sender_name: string | null;
    created_at: string | null;
  } | null;
  last_message_at: string | null;
}

export interface ChatAttachment {
  id: number;
  original_name: string;
  mime_type: string;
  file_size: number;
  is_image: boolean;
  is_audio?: boolean;
}

export interface ChatMessage {
  id: number;
  conversation_id: number;
  sender_id: number;
  sender_name: string;
  sender_role: string;
  is_mine: boolean;
  body: string | null;
  message_type: 'TEXT' | 'ATTACHMENT' | 'SYSTEM';
  is_pinned: boolean;
  pinned_at: string | null;
  reply_to: {
    id: number;
    sender_name: string;
    body: string;
  } | null;
  attachments: ChatAttachment[];
  read_by_others_count: number;
  created_at: string;
}

export interface ChatGroupMember {
  user_id: number;
  name: string;
  email: string | null;
  role: string;
  group_role: string;
  workshop_name: string | null;
  city: string | null;
  is_active: boolean;
  is_online: boolean;
  last_seen_at: string | null;
}

export interface ChatUnreadSummary {
  total_unread: number;
  direct_unread: number;
  group_unread: number;
}

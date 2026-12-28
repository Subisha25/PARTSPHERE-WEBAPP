import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  CheckCheck,
  Download,
  FileText,
  MessageSquarePlus,
  Mic,
  Paperclip,
  Pin,
  Reply,
  Search,
  Send,
  UserMinus,
  UserPlus,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { cn, extractApiError, formatDateTime } from '../../lib/utils';
import { VoiceRecorder, type RecordedVoice } from '../ui/VoiceRecorder';
import { TamilVoiceRequestPanel } from '../technician/TamilVoiceAssistant';
import {
  ChatInvoiceCard,
  ChatOrderCard,
  ChatPartsRequestCard,
  ChatQuotationCard,
} from './ChatLifecycleCards';
import type { ApiResponse } from '../../types';
import type {
  ChatAttachment,
  ChatConversation,
  ChatGroupMember,
  ChatMessage,
  ChatUserSummary,
} from '../../types/chat';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function ChatOrderVideoEmbed({ kind, id }: { kind: 'PACKING_VIDEO' | 'UNBOXING_VIDEO'; id: number }) {
  const [url, setUrl] = useState<string | null>(null);
  const endpoint = kind === 'PACKING_VIDEO' ? `/packing-evidence/${id}/file` : `/delivery-evidence/${id}/file`;

  useEffect(() => {
    let active = true;
    let obj: string | null = null;
    api.get<Blob>(endpoint, { responseType: 'blob' })
      .then((res) => {
        if (!active) return;
        obj = URL.createObjectURL(res.data);
        setUrl(obj);
      })
      .catch(() => undefined);
    return () => {
      active = false;
      if (obj) URL.revokeObjectURL(obj);
    };
  }, [endpoint]);

  if (!url) {
    return (
      <div className="mt-1.5 rounded-lg border border-black/10 bg-black/5 px-3 py-2 text-[10px] opacity-80">
        Loading {kind === 'PACKING_VIDEO' ? 'packing video' : 'unboxing video'}...
      </div>
    );
  }
  return (
    <div className="mt-1.5 space-y-1 max-w-[260px]">
      <video src={url} controls playsInline className="w-full max-h-44 rounded-lg border border-black/15 bg-black object-contain" />
      <p className="text-[9px] opacity-75">{kind === 'PACKING_VIDEO' ? 'Authorized Packing Video' : 'Authorized Unboxing Video'}</p>
    </div>
  );
}

function renderChatBodyWithLinksAndVideo(
  body: string,
  isMine: boolean,
  isAdmin: boolean,
  refreshTick: number,
  onLifecycleChanged: () => void,
) {
  const vidRegex = /\[\[(PACKING_VIDEO|UNBOXING_VIDEO):(\d+)\]\]/g;
  const tagRegex = /\[\[(PARTS_REQUEST|QUOTATION|ORDER|INVOICE):(\d+)\]\]/g;
  const embeds: Array<{ kind: 'PACKING_VIDEO' | 'UNBOXING_VIDEO'; id: number }> = [];
  const cards: Array<{ kind: 'PARTS_REQUEST' | 'QUOTATION' | 'ORDER' | 'INVOICE'; id: number }> = [];

  const cleaned = body
    .replace(vidRegex, (_, kind: 'PACKING_VIDEO' | 'UNBOXING_VIDEO', idStr: string) => {
      embeds.push({ kind, id: Number(idStr) });
      return '';
    })
    .replace(tagRegex, (_, kind: 'PARTS_REQUEST' | 'QUOTATION' | 'ORDER' | 'INVOICE', idStr: string) => {
      cards.push({ kind, id: Number(idStr) });
      return '';
    })
    .trim();

  // Also infer ORDER card automatically from /technician/orders/{id} or /admin/orders/{id} links in dispatch/delivery messages
  const orderLinkMatch = cleaned.match(/\/(?:technician|admin)\/orders\/(\d+)/);
  if (orderLinkMatch && !cards.some((c) => c.kind === 'ORDER' && c.id === Number(orderLinkMatch[1]))) {
    cards.push({ kind: 'ORDER', id: Number(orderLinkMatch[1]) });
  }

  const linkRegex = /(\/(?:technician|admin)\/orders\/\d+)/g;
  const parts = cleaned.split(linkRegex);

  return (
    <>
      {cleaned && cards.length === 0 && (
        <p className="text-xs leading-relaxed whitespace-pre-wrap break-words">
          {parts.map((seg, i) =>
            /^\/(?:technician|admin)\/orders\/\d+$/.test(seg) ? (
              <Link
                key={i}
                to={seg}
                className={cn('underline font-semibold', isMine ? 'text-[#35B7A1]' : 'text-[#147D72]')}
              >
                Open Order Details
              </Link>
            ) : (
              <span key={i}>{seg}</span>
            ),
          )}
        </p>
      )}
      {embeds.map((em) => (
        <ChatOrderVideoEmbed key={`${em.kind}-${em.id}`} kind={em.kind} id={em.id} />
      ))}
      {cards.map((c) => {
        if (c.kind === 'PARTS_REQUEST') {
          return <ChatPartsRequestCard key={`${c.kind}-${c.id}`} id={c.id} isAdmin={isAdmin} refreshTick={refreshTick} />;
        }
        if (c.kind === 'QUOTATION') {
          return (
            <ChatQuotationCard
              key={`${c.kind}-${c.id}`}
              id={c.id}
              isAdmin={isAdmin}
              refreshTick={refreshTick}
              onChanged={onLifecycleChanged}
            />
          );
        }
        if (c.kind === 'ORDER') {
          return (
            <ChatOrderCard
              key={`${c.kind}-${c.id}`}
              id={c.id}
              isAdmin={isAdmin}
              refreshTick={refreshTick}
              onChanged={onLifecycleChanged}
            />
          );
        }
        return <ChatInvoiceCard key={`${c.kind}-${c.id}`} id={c.id} />;
      })}
    </>
  );
}

function AuthorizedAttachment({ att }: { att: ChatAttachment }) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const isAudio = Boolean(att.is_audio) || att.mime_type?.startsWith('audio/') || /\.(webm|ogg|mp3|wav|m4a|aac)$/i.test(att.original_name);

  useEffect(() => {
    if (!att.is_image && !isAudio) return undefined;
    let active = true;
    let url: string | null = null;
    api
      .get<Blob>(`/chat/attachments/${att.id}`, { responseType: 'blob' })
      .then((res) => {
        if (!active) return;
        url = URL.createObjectURL(res.data);
        setBlobUrl(url);
      })
      .catch(() => {
        if (active) setBlobUrl(null);
      });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [att.id, att.is_image, isAudio]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await api.get<Blob>(`/chat/attachments/${att.id}`, {
        params: { download: 1 },
        responseType: 'blob',
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = att.original_name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  if (isAudio) {
    return (
      <div className="mt-1.5 rounded-lg border border-current/20 bg-black/10 px-2.5 py-2 space-y-1 max-w-[260px]">
        <div className="flex items-center justify-between gap-2 text-[10px] font-medium">
          <span className="inline-flex items-center gap-1 truncate">
            <Volume2 className="h-3 w-3 shrink-0" />
            <span className="truncate">{att.original_name}</span>
          </span>
          <span className="opacity-75 shrink-0">{formatBytes(att.file_size)}</span>
        </div>
        {blobUrl ? (
          <audio controls src={blobUrl} className="w-full h-7" aria-label={att.original_name} />
        ) : (
          <p className="text-[10px] opacity-75">Loading voice message...</p>
        )}
      </div>
    );
  }

  if (att.is_image) {
    return (
      <div className="mt-1.5 rounded-lg overflow-hidden border border-black/10 max-w-[220px] bg-black/5">
        {blobUrl ? (
          <a href={blobUrl} target="_blank" rel="noreferrer" title={att.original_name}>
            <img src={blobUrl} alt={att.original_name} className="max-h-44 w-full object-cover" />
          </a>
        ) : (
          <div className="px-3 py-4 text-[11px] opacity-70">Loading image...</div>
        )}
        <button
          type="button"
          onClick={() => void handleDownload()}
          className="w-full flex items-center justify-between gap-2 px-2 py-1 text-[10px] bg-black/20 text-white hover:bg-black/30 cursor-pointer"
        >
          <span className="truncate">{att.original_name}</span>
          <Download className="h-3 w-3 shrink-0" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => void handleDownload()}
      disabled={downloading}
      className="mt-1.5 flex items-center gap-2 rounded-lg border border-current/20 bg-black/5 px-2.5 py-1.5 text-left text-[11px] hover:bg-black/10 transition-colors cursor-pointer max-w-[240px]"
    >
      <FileText className="h-4 w-4 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{att.original_name}</p>
        <p className="text-[10px] opacity-75">{formatBytes(att.file_size)}</p>
      </div>
      <Download className="h-3.5 w-3.5 shrink-0" />
    </button>
  );
}

export function ChatWorkspace({
  mode,
  compact = false,
  onUnreadChanged,
}: {
  mode: 'DIRECT' | 'GROUP';
  compact?: boolean;
  onUnreadChanged?: () => void;
}) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'SUPER_ADMIN';

  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [pinned, setPinned] = useState<ChatMessage[]>([]);
  const [typingUsers, setTypingUsers] = useState<Array<{ user_id: number; name: string }>>([]);
  const [members, setMembers] = useState<ChatGroupMember[]>([]);
  const [showMembers, setShowMembers] = useState(false);
  const [showNewDirect, setShowNewDirect] = useState(false);
  const [techList, setTechList] = useState<ChatUserSummary[]>([]);

  const [convSearch, setConvSearch] = useState('');
  const [msgSearch, setMsgSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [pendingVoice, setPendingVoice] = useState<RecordedVoice | null>(null);
  const [voicePanelOpen, setVoicePanelOpen] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [accessBlockedMsg, setAccessBlockedMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const lastTypingSentRef = useRef<number>(0);
  const onUnreadChangedRef = useRef(onUnreadChanged);

  useEffect(() => {
    onUnreadChangedRef.current = onUnreadChanged;
  }, [onUnreadChanged]);

  const activeConv = conversations.find((c) => c.id === activeId) ?? null;

  const loadConversationsAndInit = useCallback(async () => {
    setError(null);
    setAccessBlockedMsg(null);
    try {
      if (mode === 'GROUP') {
        const gRes = await api.get<
          ApiResponse<{
            id: number;
            title: string;
            unread_count: number;
            active_members_count: number;
            members: ChatGroupMember[];
            pinned_messages: ChatMessage[];
          }>
        >('/chat/group');
        const g = gRes.data.data;
        setMembers(g.members);
        setPinned(g.pinned_messages);
        setConversations([
          {
            id: g.id,
            type: 'GROUP',
            slug: 'all-technicians',
            title: g.title,
            other_user: null,
            active_members_count: g.active_members_count,
            unread_count: g.unread_count,
            latest_message: null,
            last_message_at: null,
          },
        ]);
        setActiveId(g.id);
      } else if (isAdmin) {
        // WhatsApp-style: load ALL active & verified technicians (with conversation preview/unread) + existing conversations
        const [techRes, convRes] = await Promise.all([
          api.get<ApiResponse<ChatUserSummary[]>>('/chat/technicians', {
            params: { search: convSearch || undefined },
          }),
          api.get<ApiResponse<ChatConversation[]>>('/chat/conversations', {
            params: { type: 'DIRECT' },
          }),
        ]);
        setTechList(techRes.data.data);
        setConversations(convRes.data.data);
        if (convRes.data.data.length > 0) {
          setActiveId((prev) => (prev && convRes.data.data.some((c) => c.id === prev) ? prev : convRes.data.data[0].id));
        }
      } else {
        const res = await api.get<ApiResponse<ChatConversation[]>>('/chat/conversations', {
          params: { type: 'DIRECT', search: convSearch || undefined },
        });
        const list = res.data.data;
        setConversations(list);
        if (list.length === 0) {
          // Auto-open technician's 1-to-1 thread with Super Admin
          const opened = await api.post<ApiResponse<{ id: number }>>('/chat/direct');
          const refreshed = await api.get<ApiResponse<ChatConversation[]>>('/chat/conversations', {
            params: { type: 'DIRECT' },
          });
          setConversations(refreshed.data.data);
          setActiveId(opened.data.data.id);
        } else {
          setActiveId((prev) => (prev && list.some((c) => c.id === prev) ? prev : list[0].id));
        }
      }
    } catch (err) {
      const msg = extractApiError(err, 'Could not load conversations.');
      if (mode === 'GROUP' && msg.toLowerCase().includes('approved')) {
        setAccessBlockedMsg(msg);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }, [mode, convSearch, isAdmin]);

  useEffect(() => {
    setLoading(true);
    setActiveId(null);
    setMessages([]);
    setReplyTo(null);
    setShowMembers(false);
    void loadConversationsAndInit();
  }, [loadConversationsAndInit]);

  const loadMessages = useCallback(
    async (convId: number, opts?: { beforeId?: number; silent?: boolean }) => {
      try {
        const res = await api.get<
          ApiResponse<{
            messages: ChatMessage[];
            has_more: boolean;
            typing_users: Array<{ user_id: number; name: string }>;
            pinned_messages: ChatMessage[];
          }>
        >(`/chat/conversations/${convId}/messages`, {
          params: {
            limit: compact ? 25 : 40,
            before_id: opts?.beforeId,
            search: msgSearch || undefined,
          },
        });
        const d = res.data.data;
        if (opts?.beforeId) {
          setMessages((prev) => [...d.messages, ...prev]);
        } else {
          setMessages(d.messages);
        }
        setHasMore(d.has_more);
        setTypingUsers(d.typing_users);
        if (mode === 'GROUP') setPinned(d.pinned_messages);
        if (!opts?.beforeId) setRefreshTick((t) => t + 1);

        if (!opts?.beforeId && d.messages.length > 0 && !msgSearch) {
          const lastId = d.messages[d.messages.length - 1].id;
          await api.post(`/chat/conversations/${convId}/read`, { message_id: lastId }).catch(() => undefined);
          if (!opts?.silent) {
            onUnreadChangedRef.current?.();
          }
        }
      } catch (err) {
        if (!opts?.silent) setError(extractApiError(err, 'Could not load messages.'));
      }
    },
    [compact, mode, msgSearch],
  );

  useEffect(() => {
    if (!activeId) return undefined;
    void loadMessages(activeId);

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void loadMessages(activeId, { silent: true });
      }
    }, 4000);

    return () => window.clearInterval(timer);
  }, [activeId, loadMessages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, activeId]);

  const handleOpenNewDirect = async () => {
    setShowNewDirect(true);
    try {
      const res = await api.get<ApiResponse<ChatUserSummary[]>>('/chat/technicians');
      setTechList(res.data.data);
    } catch (err) {
      setError(extractApiError(err, 'Could not load technicians.'));
    }
  };

  const handleStartDirect = async (techUserId: number) => {
    try {
      const res = await api.post<ApiResponse<{ id: number }>>('/chat/direct', {
        technician_user_id: techUserId,
      });
      setShowNewDirect(false);
      await loadConversationsAndInit();
      setActiveId(res.data.data.id);
    } catch (err) {
      setError(extractApiError(err, 'Could not open Direct Chat.'));
    }
  };

  const handleDraftChange = (val: string) => {
    setDraft(val);
    if (!activeId || !val.trim()) return;
    const now = Date.now();
    if (now - lastTypingSentRef.current > 2500) {
      lastTypingSentRef.current = now;
      void api.post(`/chat/conversations/${activeId}/typing`).catch(() => undefined);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activeId]);

  const sendPayload = async (bodyText: string, voiceToAttach: RecordedVoice | null, extraFiles: File[] = []) => {
    if (!activeId || sending) return;
    if (!bodyText.trim() && extraFiles.length === 0 && !voiceToAttach) return;

    setSending(true);
    setError(null);
    setVoiceError(null);
    try {
      const fd = new FormData();
      if (bodyText.trim()) fd.append('body', bodyText.trim());
      if (replyTo) fd.append('reply_to_id', String(replyTo.id));
      extraFiles.forEach((f) => fd.append('attachments[]', f));
      if (voiceToAttach) fd.append('attachments[]', voiceToAttach.file);

      const res = await api.post<ApiResponse<ChatMessage>>(
        `/chat/conversations/${activeId}/messages`,
        fd,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );

      setMessages((prev) => [...prev, res.data.data]);
      setDraft('');
      setFiles([]);
      if (voiceToAttach && pendingVoice?.id === voiceToAttach.id) {
        URL.revokeObjectURL(pendingVoice.url);
        setPendingVoice(null);
      }
      setReplyTo(null);
      setVoicePanelOpen(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      onUnreadChangedRef.current?.();
    } catch (err) {
      setError(extractApiError(err, 'Failed to send message.'));
    } finally {
      setSending(false);
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const bodyText = draft.trim() || (pendingVoice?.transcript ?? '');
    await sendPayload(bodyText, pendingVoice, files);
  };

  const handlePinToggle = async (msg: ChatMessage) => {
    try {
      await api.post(`/chat/messages/${msg.id}/pin`);
      if (activeId) void loadMessages(activeId);
    } catch (err) {
      setError(extractApiError(err, 'Could not update pin state.'));
    }
  };

  const handleToggleMember = async (member: ChatGroupMember) => {
    try {
      const action = member.is_active ? 'REMOVE' : 'ADD';
      await api.post('/chat/group/members', { user_id: member.user_id, action });
      const gRes = await api.get<ApiResponse<{ members: ChatGroupMember[] }>>('/chat/group');
      setMembers(gRes.data.data.members);
    } catch (err) {
      setError(extractApiError(err, 'Could not update membership.'));
    }
  };

  if (accessBlockedMsg) {
    return (
      <div className="p-6 text-center space-y-2">
        <Users className="h-8 w-8 mx-auto text-[#8292A1]" />
        <p className="text-sm font-semibold text-[#102A35]">Group Chat Unavailable</p>
        <p className="text-xs text-[#5A6B7C] max-w-sm mx-auto">{accessBlockedMsg}</p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex bg-white border border-[#E2EAE6] overflow-hidden',
        compact ? 'h-full rounded-none border-0' : 'rounded-xl h-[calc(100vh-11.5rem)] min-h-[520px] shadow-[var(--shadow-card)]',
      )}
    >
      {/* Left Conversations List (Full Admin Direct Mode) */}
      {!compact && mode === 'DIRECT' && isAdmin && (
        <aside className="w-72 shrink-0 border-r border-[#E2EAE6] flex flex-col bg-[#F4F7F5]/45">
          <div className="p-3 border-b border-[#E2EAE6] space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#102A35]">Direct Messages</h2>
              <button
                type="button"
                onClick={() => void handleOpenNewDirect()}
                className="inline-flex items-center gap-1 rounded-lg bg-[#147D72] text-white text-[11px] font-medium px-2.5 py-1 hover:bg-[#0F665D] cursor-pointer"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                New
              </button>
            </div>
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-[#8292A1] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                value={convSearch}
                onChange={(e) => setConvSearch(e.target.value)}
                placeholder="Search technician..."
                className="w-full rounded-lg border border-[#CBD8D2] bg-white pl-8 pr-2.5 py-1.5 text-xs focus:outline-none focus:border-[#147D72]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#E2EAE6]/70">
            {techList.length === 0 ? (
              <p className="p-5 text-xs text-center text-[#8292A1]">
                No active technicians match your search.
              </p>
            ) : (
              techList.map((t) => {
                const isActive = Boolean(t.conversation_id && activeId === t.conversation_id);
                const initials = t.name
                  .split(' ')
                  .slice(0, 2)
                  .map((p) => p[0])
                  .join('')
                  .toUpperCase();
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => void handleStartDirect(t.id)}
                    className={cn(
                      'w-full text-left px-3 py-2.5 hover:bg-white transition-colors cursor-pointer flex items-center gap-2.5',
                      isActive && 'bg-white border-l-3 border-[#147D72]',
                    )}
                  >
                    <div className="relative shrink-0">
                      <div className="h-9 w-9 rounded-full bg-[#102A35] text-white text-[11px] font-bold flex items-center justify-center">
                        {initials}
                      </div>
                      <span
                        className={cn(
                          'h-2.5 w-2.5 rounded-full border-2 border-white absolute -bottom-0.5 -right-0.5',
                          t.is_online ? 'bg-[#16A34A]' : 'bg-[#CBD8D2]',
                        )}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-semibold text-[#102A35] truncate">{t.name}</span>
                        {t.last_message_at && (
                          <span className="text-[9px] text-[#8292A1] shrink-0">
                            {new Date(t.last_message_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-1.5 mt-0.5">
                        <p className="text-[11px] text-[#5A6B7C] truncate">
                          {t.latest_message?.body || t.workshop_name || t.mobile || t.email || 'Tap to chat'}
                        </p>
                        {(t.unread_count ?? 0) > 0 && (
                          <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#147D72] text-white shrink-0">
                            {t.unread_count}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>
      )}

      {/* Main Thread Area */}
      <div className="flex-1 min-w-0 min-h-0 flex flex-col">
        {/* Thread Header */}
        <div className="px-3.5 py-2.5 border-b border-[#E2EAE6] bg-white flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {mode === 'GROUP' ? (
                <Users className="h-4 w-4 text-[#147D72] shrink-0" />
              ) : (
                <span
                  className={cn(
                    'h-2 w-2 rounded-full shrink-0',
                    activeConv?.other_user?.is_online ? 'bg-[#16A34A]' : 'bg-[#CBD8D2]',
                  )}
                />
              )}
              <p className="text-xs sm:text-sm font-bold text-[#102A35] truncate">
                {activeConv?.title || (mode === 'GROUP' ? 'All Technicians' : isAdmin ? 'Select a Technician' : 'Super Admin Support')}
              </p>
            </div>
            <p className="text-[10px] text-[#5A6B7C] mt-0.5 truncate">
              {mode === 'GROUP'
                ? `${activeConv?.active_members_count ?? members.filter((m) => m.is_active).length} active members • Sync: polling 4s`
                : activeConv?.other_user
                  ? `${activeConv.other_user.is_online ? 'Online' : 'Offline'} • Sync: polling 4s`
                  : 'Private 1-to-1 messaging (Super Admin ↔ Technician)'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!compact && (
              <div className="relative hidden sm:block">
                <Search className="h-3.5 w-3.5 text-[#8292A1] absolute left-2 top-1/2 -translate-y-1/2" />
                <input
                  value={msgSearch}
                  onChange={(e) => setMsgSearch(e.target.value)}
                  placeholder="Search messages..."
                  className="w-40 rounded-lg border border-[#CBD8D2] pl-7 pr-2 py-1 text-[11px] focus:outline-none focus:border-[#147D72]"
                />
              </div>
            )}
            {mode === 'DIRECT' && isAdmin && compact && (
              <button
                type="button"
                onClick={() => void handleOpenNewDirect()}
                title="Switch / message technician"
                className="p-1.5 rounded-lg border border-[#E2EAE6] text-[#102A35] hover:bg-[#F4F7F5] cursor-pointer"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
              </button>
            )}
            {mode === 'GROUP' && (
              <button
                type="button"
                onClick={() => setShowMembers((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#CBD8D2] px-2.5 py-1 text-[11px] font-medium text-[#102A35] hover:bg-[#F4F7F5] cursor-pointer"
              >
                <Users className="h-3.5 w-3.5 text-[#147D72]" />
                {!compact && <span>Members</span>}
              </button>
            )}
          </div>
        </div>

        {/* Pinned Announcements (Group Chat) */}
        {mode === 'GROUP' && pinned.length > 0 && (
          <div className="px-3.5 py-2 bg-[#FBF6EC] border-b border-[#D9B77E]/60 text-[11px] text-[#6F4E17] flex items-center gap-2 shrink-0">
            <Pin className="h-3.5 w-3.5 text-[#B5822E] shrink-0" />
            <span className="font-semibold shrink-0">Pinned:</span>
            <span className="truncate flex-1">{pinned[0].body || 'Announcement'}</span>
          </div>
        )}

        {error && (
          <div className="px-3 py-1.5 bg-[#FEF3F2] border-b border-[#FECDCA] text-[11px] text-[#B42318] flex items-center justify-between">
            <span className="truncate">{error}</span>
            <button type="button" onClick={() => setError(null)} className="cursor-pointer"><X className="h-3 w-3" /></button>
          </div>
        )}

        {/* Messages Feed + Optional Members Drawer */}
        <div className="flex-1 min-h-0 flex relative overflow-hidden">
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3.5 py-3 space-y-2.5 bg-[#F4F7F5]/55">
            {loading ? (
              <p className="text-center text-xs text-[#8292A1] py-8">Loading messages...</p>
            ) : !activeId ? (
              <div className="text-center py-12 space-y-2">
                <p className="text-sm font-semibold text-[#102A35]">No conversation selected</p>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => void handleOpenNewDirect()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#147D72] text-white text-xs font-medium px-3.5 py-2 cursor-pointer"
                  >
                    <MessageSquarePlus className="h-4 w-4" />
                    Start Direct Chat
                  </button>
                )}
              </div>
            ) : (
              <>
                {hasMore && (
                  <div className="text-center pb-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (activeId && messages[0]) {
                          void loadMessages(activeId, { beforeId: messages[0].id });
                        }
                      }}
                      className="text-[11px] font-medium text-[#147D72] hover:underline cursor-pointer"
                    >
                      Load earlier messages
                    </button>
                  </div>
                )}

                {messages.length === 0 ? (
                  <p className="text-center text-xs text-[#8292A1] py-10">
                    No messages yet. Start the conversation below.
                  </p>
                ) : (
                  messages.map((m) => (
                    <div
                      key={m.id}
                      className={cn('flex flex-col group', m.is_mine ? 'items-end' : 'items-start')}
                    >
                      <div
                        className={cn(
                          'max-w-[82%] rounded-2xl px-3.5 py-2 shadow-xs border relative',
                          m.is_mine
                            ? 'bg-[#102A35] text-white border-[#102A35] rounded-br-sm'
                            : 'bg-white text-[#243447] border-[#E2EAE6] rounded-bl-sm',
                        )}
                      >
                        {!m.is_mine && (
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <span className="text-[10px] font-bold text-[#147D72]">{m.sender_name}</span>
                            {m.sender_role === 'SUPER_ADMIN' && (
                              <span className="text-[9px] font-semibold px-1.5 py-0 rounded bg-[#D9B77E]/25 text-[#8A611C]">
                                Admin
                              </span>
                            )}
                          </div>
                        )}

                        {m.reply_to && (
                          <div
                            className={cn(
                              'mb-1.5 rounded border-l-2 px-2 py-1 text-[10px]',
                              m.is_mine
                                ? 'bg-white/10 border-[#35B7A1] text-white/85'
                                : 'bg-[#F4F7F5] border-[#147D72] text-[#5A6B7C]',
                            )}
                          >
                            <span className="font-semibold">{m.reply_to.sender_name}: </span>
                            {m.reply_to.body}
                          </div>
                        )}

                        {m.body &&
                          renderChatBodyWithLinksAndVideo(
                            m.body,
                            m.is_mine,
                            isAdmin,
                            refreshTick,
                            () => {
                              setRefreshTick((t) => t + 1);
                              if (activeId) void loadMessages(activeId);
                            },
                          )}

                        {/* Suppress raw duplicate attachment player when consolidated [[PARTS_REQUEST:id]] card renders the same audio */}
                        {!(m.body && /\[\[PARTS_REQUEST:\d+\]\]/.test(m.body)) &&
                          m.attachments.map((att) => (
                            <AuthorizedAttachment key={att.id} att={att} />
                          ))}

                        <div
                          className={cn(
                            'mt-1 flex items-center justify-end gap-1.5 text-[9px] font-mono',
                            m.is_mine ? 'text-white/65' : 'text-[#8292A1]',
                          )}
                        >
                          {m.is_pinned && <Pin className="h-2.5 w-2.5 text-[#D9B77E]" />}
                          <span>{formatDateTime(m.created_at)}</span>
                          {m.is_mine &&
                            (m.read_by_others_count > 0 ? (
                              <CheckCheck className="h-3 w-3 text-[#35B7A1]" />
                            ) : (
                              <Check className="h-3 w-3" />
                            ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 mt-0.5 px-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => setReplyTo(m)}
                          className="inline-flex items-center gap-0.5 text-[10px] text-[#5A6B7C] hover:text-[#147D72] cursor-pointer"
                        >
                          <Reply className="h-3 w-3" />
                          Reply
                        </button>
                        {isAdmin && mode === 'GROUP' && (
                          <button
                            type="button"
                            onClick={() => void handlePinToggle(m)}
                            className="inline-flex items-center gap-0.5 text-[10px] text-[#5A6B7C] hover:text-[#B5822E] cursor-pointer"
                          >
                            <Pin className="h-3 w-3" />
                            {m.is_pinned ? 'Unpin' : 'Pin'}
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}

                {typingUsers.length > 0 && (
                  <p className="text-[11px] italic text-[#147D72] px-1">
                    {typingUsers.map((t) => t.name).join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
                  </p>
                )}
                <div ref={endRef} />
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Members Side Panel (Group Chat) */}
          {showMembers && mode === 'GROUP' && (
            <aside className="w-60 border-l border-[#E2EAE6] bg-white overflow-y-auto p-3 space-y-2 shrink-0 absolute sm:static inset-y-0 right-0 z-10 shadow-lg sm:shadow-none">
              <div className="flex items-center justify-between pb-2 border-b border-[#E2EAE6]">
                <p className="text-xs font-bold text-[#102A35]">Group Members</p>
                <button type="button" onClick={() => setShowMembers(false)} className="cursor-pointer"><X className="h-3.5 w-3.5" /></button>
              </div>
              {members.map((mb) => (
                <div key={mb.user_id} className="flex items-center justify-between gap-2 py-1.5 border-b border-[#E2EAE6]/60 last:border-0">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', mb.is_online ? 'bg-[#16A34A]' : 'bg-[#CBD8D2]')} />
                      <p className={cn('text-xs font-semibold truncate', !mb.is_active && 'line-through opacity-50')}>
                        {mb.name}
                      </p>
                    </div>
                    <p className="text-[10px] text-[#5A6B7C] truncate">
                      {mb.role === 'SUPER_ADMIN' ? 'Super Admin' : mb.workshop_name || 'Technician'}
                    </p>
                  </div>
                  {isAdmin && mb.role === 'TECHNICIAN' && (
                    <button
                      type="button"
                      onClick={() => void handleToggleMember(mb)}
                      title={mb.is_active ? 'Remove from group' : 'Re-add to group'}
                      className="p-1 rounded hover:bg-[#F4F7F5] text-[#5A6B7C] cursor-pointer"
                    >
                      {mb.is_active ? <UserMinus className="h-3.5 w-3.5 text-[#B42318]" /> : <UserPlus className="h-3.5 w-3.5 text-[#147D72]" />}
                    </button>
                  )}
                </div>
              ))}
            </aside>
          )}
        </div>

        {/* Shared Unified Voice Request Drawer (independently scrollable, never hides buttons!) */}
        {activeId && voicePanelOpen && (
          <div className="shrink-0 max-h-[68%] overflow-y-auto overscroll-contain border-t border-[#147D72]/35 bg-white p-3 space-y-2 shadow-[0_-8px_24px_-12px_rgba(16,42,53,0.18)]">
            <div className="flex items-center justify-between gap-2 pb-1">
              <span className="text-xs font-bold text-[#102A35]">
                {!isAdmin && mode === 'DIRECT'
                  ? 'Voice Spare Part Request'
                  : 'Record Voice Message'}
              </span>
              <button
                type="button"
                onClick={() => setVoicePanelOpen(false)}
                aria-label="Close voice panel"
                className="p-1 rounded-full bg-[#F4F7F5] text-[#5A6B7C] hover:text-[#102A35] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {!isAdmin && mode === 'DIRECT' ? (
              <TamilVoiceRequestPanel
                compact
                onCancel={() => setVoicePanelOpen(false)}
                onSubmitted={() => {
                  // Do NOT post a duplicate text-only message! Reload the single backend [[PARTS_REQUEST:id]] message (with audio + images).
                  setVoicePanelOpen(false);
                  setRefreshTick((t) => t + 1);
                  if (activeId) void loadMessages(activeId);
                }}
              />
            ) : (
              <div className="space-y-2">
                <VoiceRecorder
                  compact
                  language="ta"
                  enableAiFallback={!isAdmin}
                  disabled={sending}
                  value={pendingVoice}
                  onRecorded={(voice) => {
                    if (pendingVoice && pendingVoice.url !== voice.url) {
                      URL.revokeObjectURL(pendingVoice.url);
                    }
                    setPendingVoice(voice);
                    setVoiceError(null);
                  }}
                  onClear={() => {
                    if (pendingVoice) URL.revokeObjectURL(pendingVoice.url);
                    setPendingVoice(null);
                  }}
                  onError={(msg) => setVoiceError(msg)}
                />
                {pendingVoice && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={sending}
                      onClick={() =>
                        void sendPayload(pendingVoice.transcript?.trim() || '', pendingVoice, files)
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#147D72] hover:bg-[#0F665D] text-white px-3 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Send Voice Message
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Reply / File Preview + Composer */}
        {activeId && (
          <form onSubmit={(e) => void handleSend(e)} className="border-t border-[#E2EAE6] bg-white p-2.5 shrink-0 space-y-2">
            {replyTo && (
              <div className="flex items-center justify-between gap-2 rounded-lg bg-[#E8F4F2] px-2.5 py-1 text-[11px] text-[#102A35]">
                <span className="truncate">
                  Replying to <strong>{replyTo.sender_name}</strong>: {replyTo.body || 'Attachment'}
                </span>
                <button type="button" onClick={() => setReplyTo(null)} className="cursor-pointer"><X className="h-3.5 w-3.5" /></button>
              </div>
            )}

            {files.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {files.map((f, idx) => (
                  <span key={`${f.name}-${idx}`} className="inline-flex items-center gap-1 rounded-full bg-[#F4F7F5] border border-[#CBD8D2] px-2.5 py-0.5 text-[10px] text-[#243447]">
                    <span className="truncate max-w-[140px]">{f.name}</span>
                    <button
                      type="button"
                      onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                      className="cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {voiceError && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-2.5 py-1.5 text-[11px] text-[#B42318]">
                {voiceError}
              </div>
            )}

            {pendingVoice && !voicePanelOpen && (
              <div className="flex items-center gap-2 rounded-lg bg-[var(--color-accent-soft)] border border-[var(--color-secondary)]/30 px-2.5 py-1.5">
                <Volume2 className="h-3.5 w-3.5 text-[var(--color-secondary)] shrink-0" />
                <audio controls src={pendingVoice.url} className="h-7 flex-1 min-w-0" aria-label="Voice message preview" />
                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(pendingVoice.url);
                    setPendingVoice(null);
                  }}
                  title="Delete recording"
                  className="p-1 text-[#B42318] hover:bg-red-50 rounded cursor-pointer shrink-0"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,audio/*"
                onChange={(e) => {
                  const list = Array.from(e.target.files ?? []).slice(0, 5);
                  setFiles(list);
                }}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Attach image or document"
                aria-label="Attach image or document"
                className="p-2 rounded-lg border border-[#E2EAE6] text-[#5A6B7C] hover:bg-[#F4F7F5] hover:text-[#147D72] cursor-pointer shrink-0"
              >
                <Paperclip className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setVoicePanelOpen((v) => !v)}
                disabled={sending}
                title="மைக் அழுத்தி தமிழில் பேசுங்கள்"
                aria-label="Record Tamil voice request"
                className={cn(
                  'p-2 rounded-lg border transition-colors cursor-pointer shrink-0 disabled:opacity-50',
                  voicePanelOpen
                    ? 'border-[#147D72] bg-[#147D72] text-white'
                    : 'border-[#CBD8D2] bg-white text-[#147D72] hover:bg-[#E8F4F2]',
                )}
              >
                <Mic className="h-4 w-4" />
              </button>
              <input
                value={draft}
                onChange={(e) => handleDraftChange(e.target.value)}
                placeholder={
                  mode === 'GROUP'
                    ? 'Message All Technicians...'
                    : isAdmin
                      ? 'Type or record message...'
                      : 'தமிழில் பேசுங்கள் / Type message...'
                }
                className="flex-1 min-w-0 rounded-lg border border-[#CBD8D2] px-3 py-2 text-xs focus:outline-none focus:border-[#147D72]"
              />
              <button
                type="submit"
                disabled={sending || (!draft.trim() && files.length === 0 && !pendingVoice)}
                aria-label="Send message"
                className="inline-flex items-center justify-center rounded-lg bg-[#147D72] text-white px-3 py-2 text-xs font-semibold hover:bg-[#0F665D] disabled:opacity-50 cursor-pointer shrink-0"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Super Admin Picker Modal for New Direct Chat */}
      {showNewDirect && (
        <div className="fixed inset-0 z-50 bg-[#102A35]/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl bg-white border border-[#E2EAE6] shadow-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E2EAE6] flex items-center justify-between">
              <p className="text-sm font-bold text-[#102A35]">Message Approved Technician</p>
              <button type="button" onClick={() => setShowNewDirect(false)} className="cursor-pointer"><X className="h-4 w-4" /></button>
            </div>
            <div className="max-h-72 overflow-y-auto divide-y divide-[#E2EAE6]">
              {techList.length === 0 ? (
                <p className="p-6 text-center text-xs text-[#8292A1]">No active verified technicians found.</p>
              ) : (
                techList.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => void handleStartDirect(t.id)}
                    className="w-full text-left px-4 py-3 hover:bg-[#F4F7F5] flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#102A35] truncate">{t.name}</p>
                      <p className="text-[11px] text-[#5A6B7C] truncate">{t.workshop_name} • {t.city}</p>
                    </div>
                    <span className={cn('h-2 w-2 rounded-full shrink-0', t.is_online ? 'bg-[#16A34A]' : 'bg-[#CBD8D2]')} />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

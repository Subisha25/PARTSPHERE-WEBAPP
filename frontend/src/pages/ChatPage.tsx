import { Link } from 'react-router-dom';
import { MessageSquare, Users } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { ChatWorkspace } from '../components/chat/ChatWorkspace';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';

export function ChatPage({ mode }: { mode: 'DIRECT' | 'GROUP' }) {
  const { user } = useAuth();
  const basePath = user?.role === 'SUPER_ADMIN' ? '/admin/chat' : '/technician/chat';

  return (
    <AppLayout>
      <div className="animate-fade-in h-full flex-1 min-h-0 flex flex-col overflow-hidden md:space-y-3">
        {/* Desktop & Tablet Heading with clean Direct / Group tabs */}
        <div className="hidden md:flex shrink-0 flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2">
              {mode === 'GROUP' ? (
                <Users className="h-5 w-5 text-[#147D72]" />
              ) : (
                <MessageSquare className="h-5 w-5 text-[#147D72]" />
              )}
              {mode === 'GROUP' ? 'All Technicians — Group Chat' : 'Direct Messages'}
            </h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              {mode === 'GROUP'
                ? 'Common group channel for Super Admin and active approved Technicians. Private DMs stay strictly isolated.'
                : 'Private one-to-one messaging between Super Admin and approved Technicians.'}
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-[#E2EAE6] bg-white p-1 gap-1">
            <Link
              to={`${basePath}/direct`}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                mode === 'DIRECT' ? 'bg-[#102A35] text-white' : 'text-[#5A6B7C] hover:bg-[#F4F7F5]',
              )}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Direct Chat
            </Link>
            <Link
              to={`${basePath}/group`}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                mode === 'GROUP' ? 'bg-[#102A35] text-white' : 'text-[#5A6B7C] hover:bg-[#F4F7F5]',
              )}
            >
              <Users className="h-3.5 w-3.5" />
              Group Chat
            </Link>
          </div>
        </div>

        {/* Mobile Direct / Group Segmented Selector (< 768px) */}
        <div className="md:hidden shrink-0 px-3 py-2 bg-white border-b border-[#E2EAE6]">
          <div className="grid grid-cols-2 rounded-xl bg-[#F4F7F5] p-1 gap-1">
            <Link
              to={`${basePath}/direct`}
              className={cn(
                'flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all',
                mode === 'DIRECT'
                  ? 'bg-white text-[#102A35] shadow-xs border border-[#E2EAE6]'
                  : 'text-[#5A6B7C]',
              )}
            >
              <MessageSquare className="h-3.5 w-3.5 text-[#147D72]" />
              Direct Chat
            </Link>
            <Link
              to={`${basePath}/group`}
              className={cn(
                'flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all',
                mode === 'GROUP'
                  ? 'bg-white text-[#102A35] shadow-xs border border-[#E2EAE6]'
                  : 'text-[#5A6B7C]',
              )}
            >
              <Users className="h-3.5 w-3.5 text-[#147D72]" />
              Group Chat
            </Link>
          </div>
        </div>

        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <ChatWorkspace mode={mode} />
        </div>
      </div>
    </AppLayout>
  );
}

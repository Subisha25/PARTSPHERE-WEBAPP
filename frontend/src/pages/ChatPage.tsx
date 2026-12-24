import { MessageSquare, Users } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { ChatWorkspace } from '../components/chat/ChatWorkspace';

export function ChatPage({ mode }: { mode: 'DIRECT' | 'GROUP' }) {
  return (
    <AppLayout>
      <div className="space-y-4 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-2">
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
        </div>

        <ChatWorkspace mode={mode} />
      </div>
    </AppLayout>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { API_URL, isReadOnlyDemoUser } from '../../config';

export default function RecruiterMessages() {
  const isReadOnlyDemo = isReadOnlyDemoUser();
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [searchParams] = useSearchParams();
  const messagesEndRef = useRef(null);

  const fetchConversations = async (selectFirst = false) => {
    const token = sessionStorage.getItem("access_token");
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/conversations/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setConversations(data || []);

        const targetId = searchParams.get("conv_id");
        if (targetId && !activeConv) {
          const match = data.find((c) => String(c.id) === String(targetId));
          if (match) setActiveConv(match);
        } else if (selectFirst && !activeConv && data.length > 0) {
          setActiveConv(data[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (convId) => {
    if (!convId) return;
    const token = sessionStorage.getItem("access_token");
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/conversations/${convId}/messages`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchConversations(true);
    const interval = setInterval(() => {
      if (!document.hidden) fetchConversations(false);
    }, 8000);
    const handleVisibility = () => {
      if (!document.hidden) fetchConversations(false);
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  useEffect(() => {
    if (activeConv) {
      fetchMessages(activeConv.id);
      const interval = setInterval(() => {
        if (!document.hidden) fetchMessages(activeConv.id);
      }, 4000);
      const handleVisibility = () => {
        if (!document.hidden) fetchMessages(activeConv.id);
      };
      document.addEventListener("visibilitychange", handleVisibility);
      return () => {
        clearInterval(interval);
        document.removeEventListener("visibilitychange", handleVisibility);
      };
    }
  }, [activeConv]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConv || sending) return;

    setSending(true);
    const token = sessionStorage.getItem("access_token");
    try {
      const res = await fetch(`${API_URL}/conversations/${activeConv.id}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: newMessage.trim() }),
      });
      if (res.ok) {
        setNewMessage("");
        fetchMessages(activeConv.id);
        fetchConversations(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-max-width mx-auto w-full flex flex-col gap-md h-[calc(100vh-120px)] min-h-[500px]">
      <div className="flex items-center justify-between pb-2 border-b border-outline-variant/30">
        <div>
          <h1 className="font-headline-md text-2xl font-bold text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-2xl">chat</span>
            Candidate Inquiries &amp; Messaging
          </h1>
          <p className="font-body-md text-xs text-on-surface-variant">
            Reach out directly to shortlisted candidates regarding technical interviews and qualifications.
          </p>
        </div>
      </div>

      <div className="flex-1 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl shadow-sm overflow-hidden flex flex-col md:flex-row">
        {/* Left pane: Conversations List */}
        <div className="w-full md:w-80 border-r border-outline-variant/30 flex flex-col bg-surface-container-low/40">
          <div className="p-3.5 border-b border-outline-variant/30 flex items-center justify-between bg-surface-container-low">
            <span className="font-semibold text-xs text-on-surface uppercase tracking-wider">Shortlisted Candidates</span>
            <span className="text-xs bg-primary-container text-on-primary-container px-2 py-0.5 rounded-full font-bold">
              {conversations.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-outline-variant/20">
            {conversations.length === 0 ? (
              <div className="p-8 text-center text-on-surface-variant text-xs">
                <span className="material-symbols-outlined text-3xl opacity-30 mb-2">forum</span>
                <p>No active conversations.</p>
                <p className="text-[11px] text-on-surface-variant/70 mt-1">
                  Go to Candidate Details or Shortlisted Candidates and click "Message Candidate" to start a chat.
                </p>
              </div>
            ) : (
              conversations.map((c) => {
                const isSelected = activeConv?.id === c.id;
                return (
                  <div
                    key={c.id}
                    onClick={() => setActiveConv(c)}
                    className={`p-3.5 cursor-pointer transition-colors flex flex-col gap-1 ${
                      isSelected ? "bg-primary-container/15 border-l-4 border-primary" : "hover:bg-surface-container-low"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold text-xs text-on-surface truncate">
                        {c.candidate_name}
                      </span>
                      {c.unread_count > 0 && (
                        <span className="bg-primary text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full shrink-0">
                          {c.unread_count}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-medium text-primary truncate">
                      {c.job_title}
                    </span>
                    <p className="text-xs text-on-surface-variant line-clamp-1">
                      {c.last_message ? c.last_message.content : "Conversation opened"}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right pane: Chat Area */}
        <div className="flex-1 flex flex-col bg-surface-container-lowest">
          {activeConv ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-outline-variant/30 flex items-center justify-between bg-surface-container-low/40">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm shadow-sm shrink-0">
                    {activeConv.candidate_name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-on-surface">
                      {activeConv.candidate_name}
                    </h3>
                    <p className="text-xs text-on-surface-variant">
                      Position: <span className="text-primary font-medium">{activeConv.job_title}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Chat Messages Body */}
              <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3">
                {messages.length === 0 ? (
                  <div className="my-auto text-center text-on-surface-variant text-xs">
                    <span className="material-symbols-outlined text-4xl opacity-30 mb-2">chat_bubble_outline</span>
                    <p className="font-medium">Direct Candidate Communication</p>
                    <p className="text-[11px] text-on-surface-variant/70">
                      Reach out to {activeConv.candidate_name} with next steps, interview scheduling, or role inquiries.
                    </p>
                  </div>
                ) : (
                  messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col max-w-[75%] ${m.is_mine ? "self-end items-end" : "self-start items-start"}`}
                    >
                      <div
                        className={`rounded-2xl px-4 py-2.5 text-xs shadow-sm ${
                          m.is_mine
                            ? "bg-primary text-white rounded-br-xs"
                            : "bg-surface-container-low text-on-surface border border-outline-variant/30 rounded-bl-xs"
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words">{m.content}</p>
                      </div>
                      <span className="text-[10px] text-on-surface-variant/70 mt-1 px-1">
                        {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Composer */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-outline-variant/30 flex gap-2 bg-surface-container-low/30">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  disabled={isReadOnlyDemo}
                  placeholder={isReadOnlyDemo ? "Read-only demo conversation — sending disabled" : `Write a message to ${activeConv.candidate_name}...`}
                  className="flex-1 bg-surface-container-lowest border border-outline-variant/60 rounded-xl px-4 py-2 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                  maxLength={2000}
                />
                <button
                  type="submit"
                  disabled={isReadOnlyDemo || !newMessage.trim() || sending}
                  className="bg-primary text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-surface-tint disabled:opacity-50 transition-colors flex items-center gap-1.5 shadow-sm disabled:cursor-not-allowed"
                >
                  <span>{isReadOnlyDemo ? "Read-Only" : "Send"}</span>
                  <span className="material-symbols-outlined text-[16px]">send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-on-surface-variant">
              <span className="material-symbols-outlined text-5xl opacity-20 mb-3">mark_chat_read</span>
              <p className="text-sm font-semibold text-on-surface">Select a candidate conversation</p>
              <p className="text-xs max-w-sm mt-1">
                Choose a candidate from the left or initiate a new chat from the candidate details screen.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

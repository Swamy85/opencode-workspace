import { useEffect, useRef, useState } from 'react';
import api from '../api/axiosInstance';
import { Button } from './ui/Button';
import { formatTime, getInitials } from '../utils/format';

export const ChatRoom = ({ socket, project, username }) => {
  const room = project?._id;
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [systemEvent, setSystemEvent] = useState(null);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const bottomRef = useRef(null);
  const typingTimer = useRef(null);
  const isTyping = useRef(false);
  const systemTimer = useRef(null);

  useEffect(() => {
    if (!socket || !room) return undefined;

    let active = true;

    api
      .get(`/chats/${room}`)
      .then((res) => {
        if (active) setMessages(res.data.data || []);
      })
      .catch(() => {
        if (active) setError('Could not load chat history.');
      });

    socket.emit('join_room', { room, username });

    const onMessage = (message) => {
      setMessages((prev) => (prev.some((item) => item._id === message._id) ? prev : [...prev, message]));
    };
    const onPresence = (payload) => {
      if (payload?.room === room) setOnlineUsers(payload.users || []);
    };
    const onTyping = (payload) => {
      if (payload?.room === room) setTypingUsers(payload.users || []);
    };
    const onSystem = (payload) => {
      if (payload?.room !== room) return;
      setSystemEvent(payload);
      clearTimeout(systemTimer.current);
      systemTimer.current = setTimeout(() => setSystemEvent(null), 4000);
    };
    const onError = (payload) => setError(payload?.message || 'Chat error.');

    socket.on('receive_message', onMessage);
    socket.on('room_presence', onPresence);
    socket.on('typing_users', onTyping);
    socket.on('system_event', onSystem);
    socket.on('chat_error', onError);

    return () => {
      active = false;
      clearTimeout(typingTimer.current);
      clearTimeout(systemTimer.current);
      socket.emit('leave_room', room);
      socket.off('receive_message', onMessage);
      socket.off('room_presence', onPresence);
      socket.off('typing_users', onTyping);
      socket.off('system_event', onSystem);
      socket.off('chat_error', onError);
    };
  }, [socket, room, username]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, typingUsers]);

  const handleInputChange = (event) => {
    setInput(event.target.value);
    if (!socket || !room) return;

    if (!isTyping.current) {
      isTyping.current = true;
      socket.emit('typing_start', { room, username });
    }

    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      isTyping.current = false;
      socket.emit('typing_stop', { room });
    }, 1400);
  };

  const handleSend = (event) => {
    event.preventDefault();
    const content = input.trim();
    if (!content || !socket || !room) return;

    clearTimeout(typingTimer.current);
    isTyping.current = false;
    socket.emit('typing_stop', { room });

    setSending(true);
    setError('');
    socket.emit('send_message', { room, sender: username, content }, (ack) => {
      setSending(false);
      if (!ack?.ok) setError(ack?.error || 'Message failed to send.');
    });

    setInput('');
  };

  if (!project) return null;

  const typingLabel = typingUsers.length
    ? `${typingUsers.slice(0, 3).join(', ')} ${typingUsers.length === 1 ? 'is' : 'are'} typing…`
    : '';

  return (
    <div className="card chat-card">
      <div className="chat-header">
        <div className="chat-title">
          <div className="chat-avatar" aria-hidden="true">💬</div>
          <div>
            <h3>{project.title}</h3>
            <span className="muted">{project.category} workspace · live channel</span>
          </div>
        </div>

        <div className="chat-presence">
          <span className="presence-pill" title={`${onlineUsers.length} online`}>
            <span className="presence-dot" />
            {onlineUsers.length} online
          </span>
          <div className="avatar-stack">
            {onlineUsers.slice(0, 4).map((user) => (
              <span key={user.username} className="avatar" title={user.username}>
                {getInitials(user.username)}
              </span>
            ))}
            {onlineUsers.length > 4 && <span className="avatar avatar--more">+{onlineUsers.length - 4}</span>}
          </div>
        </div>
      </div>

      <div className="chat-messages">
        {messages.length === 0 && !error && (
          <div className="chat-empty">No messages yet. Say hello to your team 👋</div>
        )}

        {messages.map((message) => {
          if (message.type === 'system') {
            return (
              <div key={message._id} className="chat-system">
                {message.content} · {formatTime(message.createdAt)}
              </div>
            );
          }

          const isOwn = message.sender === username;
          return (
            <div key={message._id} className={`chat-bubble ${isOwn ? 'own' : 'other'}`}>
              <span className="chat-sender">{isOwn ? 'You' : message.sender}</span>
              <div>{message.content}</div>
              <span className="chat-time">{formatTime(message.createdAt)}</span>
            </div>
          );
        })}

        <div ref={bottomRef} />
      </div>

      <div className="chat-status-row">
        <span className="typing-indicator">{typingLabel}</span>
        {systemEvent && <span className="system-toast">{systemEvent.message}</span>}
      </div>

      {error && <div className="form-error">{error}</div>}

      <form onSubmit={handleSend} className="chat-input-form">
        <input
          value={input}
          onChange={handleInputChange}
          placeholder={`Message ${project.title}…`}
          maxLength={2000}
          aria-label="Chat message"
        />
        <Button type="submit" loading={sending} disabled={!input.trim()}>Send</Button>
      </form>
    </div>
  );
};

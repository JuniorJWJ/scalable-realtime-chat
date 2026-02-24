import React, { useEffect, useState, useRef } from 'react';
import { useSocket } from '../contexts/SocketContext';

interface Message {
  userId: string;
  message: string;
  timestamp: string;
}

export const ChatRoom = () => {
  const { socket, userId, roomId } = useSocket();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 👇 Eventos do socket
  useEffect(() => {
    if (!socket) return;

    socket.on('room-users', (users: string[]) => {
      setOnlineUsers(users);
    });

    socket.on('user-online', ({ userId }) => {
      setOnlineUsers((prev) =>
        prev.includes(userId) ? prev : [...prev, userId]
      );
    });

    socket.on('user-offline', ({ userId }) => {
      setOnlineUsers((prev) => prev.filter((u) => u !== userId));
    });

    socket.on('new-message', (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on('typing', ({ userId, isTyping }) => {
      setTypingUsers((prev) => {
        if (isTyping) {
          return prev.includes(userId) ? prev : [...prev, userId];
        } else {
          return prev.filter((u) => u !== userId);
        }
      });
    });

    return () => {
      socket.off('room-users');
      socket.off('user-online');
      socket.off('user-offline');
      socket.off('new-message');
      socket.off('typing');
    };
  }, [socket]);

  // 👇 Scroll automático
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    if (!input.trim() || !socket) return;
    socket.emit('send-message', { message: input, userId });
    setInput('');
  };

  let typingTimeout: NodeJS.Timeout;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
    if (!socket) return;

    socket.emit('typing', { userId, isTyping: true });

    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
      socket.emit('typing', { userId, isTyping: false });
    }, 1000);
  };

  const handleBlur = () => {
    if (!socket) return;
    socket.emit('typing', { userId, isTyping: false });
    clearTimeout(typingTimeout);
  };

  return (
    <div>
      <h2>Sala: {roomId}</h2>

      <div>
        <strong>Online:</strong> {onlineUsers.join(', ')}
      </div>

      <div
        style={{
          height: '300px',
          overflowY: 'scroll',
          border: '1px solid #ccc',
          margin: '10px 0'
        }}
      >
        {messages.map((msg, idx) => (
          <div key={idx}>
            <strong>{msg.userId}:</strong> {msg.message}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {typingUsers.length > 0 && (
        <div>
          {typingUsers.join(', ')}{' '}
          {typingUsers.length === 1 ? 'está' : 'estão'} digitando...
        </div>
      )}

      <input
        value={input}
        onChange={handleInputChange}
        onBlur={handleBlur}
        onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
      />

      <button onClick={sendMessage}>Enviar</button>
    </div>
  );
};
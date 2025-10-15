// frontend/src/components/chat/ChatWindow.jsx
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';

const API_URL = 'http://localhost:5000/api';

const ChatWindow = ({ conversation }) => {
  const { socket } = useSocket();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await axios.get(`${API_URL}/chats/${conversation._id}/messages`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('chat-app-token')}` },
        });
        setMessages(res.data || []);
        scrollToBottom();
      } catch (err) {
        console.error(err);
      }
    };
    fetchMessages();

    const handleNewMessage = (newMessage) => {
      if (newMessage.conversationId === conversation._id) {
        setMessages((prev) => [...prev, newMessage]);
        scrollToBottom();
      }
    };

    socket?.on('new_message', handleNewMessage);
    return () => socket?.off('new_message', handleNewMessage);
  }, [conversation._id, socket]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const messageData = {
      conversationId: conversation._id,
      senderId: user.id,
      content: input.trim(),
    };

    socket.emit('send_message', messageData);
    setInput('');
  };

  return (
    <div className="d-flex flex-column h-100">
      {/* Header */}
      <div className="bg-light p-3 border-bottom">
        <h5 className="mb-0">
          {conversation.isGroupChat ? conversation.groupName : conversation.participants?.[0]?.username}
        </h5>
      </div>

      {/* Messages */}
      <div className="flex-grow-1 overflow-auto p-3 bg-white">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`d-flex mb-2 ${msg.sender._id === user.id ? 'justify-content-end' : 'justify-content-start'}`}
          >
            <div className={`p-2 rounded ${msg.sender._id === user.id ? 'bg-primary text-white' : 'bg-light text-dark'}`} style={{ maxWidth: '70%' }}>
              {msg.content}
              <div className="text-muted small">{msg.sender.username}</div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef}></div>
      </div>

      {/* Input */}
      <form className="d-flex border-top p-2" onSubmit={handleSend}>
        <input
          type="text"
          className="form-control me-2"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
        />
        <button type="submit" className="btn btn-primary">Send</button>
      </form>
    </div>
  );
};

export default ChatWindow;

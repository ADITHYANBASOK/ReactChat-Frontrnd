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

  // Determine header name
  let chatName = '';
  if (conversation.isGroupChat) {
    chatName = conversation.groupName;
  } else {
    const otherUser = conversation.participants.find(p => p._id !== user.id);
    chatName = otherUser?.username || 'Private Chat';
  }

  return (
    <div className="d-flex flex-column h-100">
      {/* Header */}
      <div className="bg-success text-white p-3 border-bottom bg-opacity-75">
        <h5 className="mb-0">{chatName}</h5>
      </div>

      {/* Messages */}
      <div className="flex-grow-1 overflow-auto p-3 bg-success bg-opacity-10">
        {messages.map((msg, idx) => (
          <div
            className={`p-1 my-1 rounded ${msg.sender._id === user.id
              ? 'bg-success text-white ms-auto bg-opacity-50'
              : 'bg-white border text-dark'
              }`}
            style={{ maxWidth: '70%' }}
          >
            {msg.content}
            <div className="small opacity-75">{msg.sender.username}</div>
          </div>
        ))}
        <div ref={messagesEndRef}></div>
      </div>

      {/* Input */}
      <form className="d-flex p-2 border-top bg-light" onSubmit={handleSend}>
        <input
          type="text"
          className="form-control me-2 border-success"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
        />
        <button className="btn btn-success">Send</button>
      </form>

    </div>
  );
};

export default ChatWindow;


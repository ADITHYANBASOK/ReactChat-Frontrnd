// frontend/src/components/chat/ChatList.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const ChatList = ({ onSelectConversation }) => {
  const [conversations, setConversations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  useEffect(() => {
    const fetchChats = async () => {
      try {
        const res = await axios.get(`${API_URL}/chats/recent`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('chat-app-token')}` },
        });
        setConversations(res.data || []);
      } catch (error) {
        console.error(error);
      }
    };
    fetchChats();
  }, []);

  useEffect(() => {
    const searchUsers = async () => {
      if (searchTerm.length < 3) return setSearchResults([]);
      try {
        const res = await axios.get(`${API_URL}/users/search?q=${searchTerm}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('chat-app-token')}` },
        });
        setSearchResults(res.data || []);
      } catch (err) {
        console.error(err);
        setSearchResults([]);
      }
    };

    const timeout = setTimeout(searchUsers, 300);
    return () => clearTimeout(timeout);
  }, [searchTerm]);

  return (
    <div className="p-3 h-100 d-flex flex-column">
      <input
        type="text"
        className="form-control mb-3"
        placeholder="Search users or start chat"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      {searchResults.length > 0 && (
        <div className="mb-3">
          <h6>Search Results</h6>
          {searchResults.map((user) => (
            <div
              key={user._id}
              className="card mb-2 p-2"
              style={{ cursor: 'pointer' }}
              onClick={() => console.log('Start chat with', user.username)}
            >
              {user.username} (New Chat)
            </div>
          ))}
        </div>
      )}

      <h6>Conversations</h6>
      <div className="flex-grow-1 overflow-auto">
        {conversations.length > 0 ? (
          conversations.map((chat) => (
            <div
              key={chat._id}
              className="card mb-2 p-2"
              style={{ cursor: 'pointer' }}
              onClick={() => onSelectConversation(chat)}
            >
              <strong>
                {chat.isGroupChat ? chat.groupName : chat.participants?.[0]?.username || 'Private Chat'}
              </strong>
              <p className="mb-0 text-truncate">{chat.latestMessage?.content || 'No messages yet'}</p>
            </div>
          ))
        ) : (
          <p className="text-muted">No conversations yet</p>
        )}
      </div>
    </div>
  );
};

export default ChatList;

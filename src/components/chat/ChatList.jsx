import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const API_URL = 'http://localhost:5000/api';

const ChatList = ({ onSelectConversation }) => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [users ,setUsers] = useState([]);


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
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem('chat-app-token');

        const res = await axios.get(`${API_URL}/users/allUser`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setUsers(res.data || []);
      } catch (error) {
        console.error('Failed to fetch users:', error);
      }
    };

    fetchUsers();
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

  const handleStartChat = async (userToChat) => {
    try {
      const token = localStorage.getItem('chat-app-token');
      const res = await axios.post(
        `${API_URL}/chats/start`,
        { userId: userToChat._id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const conversation = res.data;

      // Update sidebar if not already present
      setConversations((prev) => {
        if (prev.find(c => c._id === conversation._id)) return prev;
        return [conversation, ...prev];
      });

      // Open chat window
      onSelectConversation(conversation);

      setSearchTerm('');
      setSearchResults([]);
    } catch (err) {
      console.error('Failed to start chat:', err);
    }
  };

  return (
<div className="p-3 h-100 d-flex flex-column bg-success bg-opacity-10 border-end">

  <input
    type="text"
    className="form-control mb-3 border-success"
    placeholder="Search users or start chat"
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />

  {searchResults.length > 0 && (
    <div className="mb-3">
      <h6 className="text-success">Search Results</h6>
      {searchResults.map((userItem) => (
        <div
          key={userItem._id}
          className="card mb-2 p-2 border-success"
          style={{ cursor: 'pointer' }}
          onClick={() => handleStartChat(userItem)}
        >
          <strong className="text-success">{userItem.username}</strong>
        </div>
      ))}
    </div>
  )}

  <h6 className="text-success">Conversations</h6>

  <div className="flex-grow-1 overflow-auto">
    {conversations.map((chat) => {
      let chatName = '';

      if (chat.isGroupChat) {
        chatName = chat.groupName;
      } else {
        const otherUser = chat.participants.find(p => p._id !== user.id);
        const userdata = users.find(u => u._id === otherUser);
        chatName = userdata?.username || 'Private Chat';
      }

      return (
        <div
          key={chat._id}
          className="card mb-2 p-2 shadow-sm border-success"
          style={{ cursor: 'pointer' }}
          onClick={() => onSelectConversation(chat)}
        >
          <strong className="text-success">{chatName}</strong>
          <p className="mb-0 text-muted text-truncate">
            {chat.latestMessage?.content || 'No messages yet'}
          </p>
        </div>
      );
    })}
  </div>
</div>

  );
};

export default ChatList;

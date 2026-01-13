import React, { useState } from 'react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import ChatList from '../components/chat/ChatList';
import ChatWindow from '../components/chat/ChatWindow';

const ChatPage = () => {
  const [selectedConversation, setSelectedConversation] = useState(null);
  const { socket } = useSocket();
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleSelectConversation = (conversation) => {
    setSelectedConversation(conversation);

    if (socket) {
      socket.emit('join_chat', conversation._id);
      console.log(`Joined chat room: ${conversation._id}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="container-fluid vh-100 p-0 d-flex flex-column bg-success bg-opacity-10">

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center bg-opacity-100
                  bg-success text-white p-3 border-bottom shadow-sm">
        <h5 className="mb-0">Welcome, {user?.username}</h5>
        <button
          className="btn btn-danger btn-sm"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>

      <div className="d-flex flex-grow-1">

        {/* Chat List */}
        <div className="col-3 p-0 border-end bg-white">
          <ChatList onSelectConversation={handleSelectConversation} />
        </div>

        {/* Chat Window */}
        <div className="col-9 p-0 bg-success bg-opacity-10">
          {selectedConversation ? (
            <ChatWindow conversation={selectedConversation} />
          ) : (
            <div className="d-flex justify-content-center align-items-center h-100">
              <p className="text-success fs-5 fw-semibold">
                Select a conversation to start chatting
              </p>
            </div>
          )}
        </div>

      </div>
    </div>

  );
};

export default ChatPage;

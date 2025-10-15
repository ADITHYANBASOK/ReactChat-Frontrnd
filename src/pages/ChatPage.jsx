// frontend/src/pages/ChatPage.jsx
import React, { useState } from 'react';
import { useSocket } from '../context/SocketContext';
import ChatList from '../components/chat/ChatList';
import ChatWindow from '../components/chat/ChatWindow';

const ChatPage = () => {
  const [selectedConversation, setSelectedConversation] = useState(null);
  const { socket } = useSocket();

  const handleSelectConversation = (conversation) => {
    setSelectedConversation(conversation);

    if (socket) {
      socket.emit('join_chat', conversation._id);
      console.log(`Joined chat room: ${conversation._id}`);
    }
  };

  return (
    <div className="container-fluid vh-100 p-0 d-flex">
      {/* Chat List Sidebar */}
      <div className="col-3 border-end p-0">
        <ChatList onSelectConversation={handleSelectConversation} />
      </div>

      {/* Chat Window */}
      <div className="col-9 p-0">
        {selectedConversation ? (
          <ChatWindow conversation={selectedConversation} />
        ) : (
          <div className="d-flex justify-content-center align-items-center h-100">
            <p className="text-muted fs-5">Select a conversation to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;

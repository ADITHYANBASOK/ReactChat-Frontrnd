// frontend/src/pages/ChatPage.js
import React, { useState } from 'react';
import { useSocket } from '../context/SocketContext';
import ChatList from '../components/chat/ChatList';
import ChatWindow from '../components/chat/ChatWindow';

const ChatPage = () => {
    // State to manage the currently selected conversation ID
    const = useState(null);
    const { socket } = useSocket();

    const handleSelectConversation = (conversation) => {
        // 1. Update React state
        setSelectedConversation(conversation);
        
        // 2. Notify the server to join the specific room
        if (socket) {
            socket.emit('join_chat', conversation._id);
        }
    };

    return (
        <div style={{ display: 'flex', height: '100vh' }}>
            <div style={{ width: '300px', borderRight: '1px solid #ccc' }}>
                <ChatList onSelectConversation={handleSelectConversation} />
            </div>
            <div style={{ flexGrow: 1 }}>
                {selectedConversation? (
                    <ChatWindow conversation={selectedConversation} />
                ) : (
                    <p style={{ padding: '20px' }}>Select a conversation to start chatting.</p>
                )}
            </div>
        </div>
    );
};
export default ChatPage;
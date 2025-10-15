// frontend/src/components/chat/ChatWindow.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';
// Assume API_URL is defined

const API_URL = 'http://localhost:5000/api'; 

const ChatWindow = ({ conversation }) => {
    const { socket } = useSocket();
    const { user } = useAuth();
    const [messages, setMessages] = useState();
    const [input, setInput] = useState('');

    // Fetch initial messages when conversation changes
    useEffect(() => {
        const fetchMessages = async () => {
            try {
                // Fetch paginated messages
                const res = await axios.get(`${API_URL}/chats/${conversation._id}/messages`);
                setMessages(res.data);
            } catch (error) {
                console.error('Failed to fetch messages.');
            }
        };
        fetchMessages();

        // 2. Set up Socket.IO listener for new messages
        if (socket) {
            const handleNewMessage = (newMessage) => {
                // Append message only if it belongs to the current conversation
                if (newMessage.conversationId === conversation._id) {
                    setMessages(prev => [...prev, newMessage]);
                }
            };

            socket.on('new_message', handleNewMessage);

            return () => {
                socket.off('new_message', handleNewMessage); // Cleanup listener
            };
        }
    }, [conversation._id, socket]); // Reruns when selected chat changes

    // Handle message sending
    const handleSend = (e) => {
        e.preventDefault();
        if (input.trim() && socket) {
            const messageData = {
                conversationId: conversation._id,
                senderId: user.id, // Authenticated user ID
                content: input.trim(),
            };
            
            // Emit to server for persistence and broadcasting
            socket.emit('send_message', messageData); 
            setInput('');
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div style={{ padding: '15px', borderBottom: '1px solid #ccc' }}>
                <h4>{conversation.isGroupChat? conversation.groupName : conversation.participants?.username}</h4>
            </div>
            <div style={{ flexGrow: 1, overflowY: 'auto', padding: '15px' }}>
                {messages.map((msg, index) => (
                    <div 
                        key={index} 
                        style={{ 
                            textAlign: msg.sender._id === user.id? 'right' : 'left',
                            margin: '5px 0'
                        }}
                    >
                        <span style={{ 
                            padding: '8px 12px', 
                            borderRadius: '15px', 
                            backgroundColor: msg.sender._id === user.id? '#007bff' : '#f1f1f1',
                            color: msg.sender._id === user.id? 'white' : 'black'
                        }}>
                            {msg.content}
                        </span>
                        <small style={{ display: 'block', fontSize: '10px' }}>{msg.sender.username}</small>
                    </div>
                ))}
            </div>
            {/* Message Composer */}
            <form onSubmit={handleSend} style={{ padding: '15px', borderTop: '1px solid #ccc' }}>
                <input 
                    type="text" 
                    value={input} 
                    onChange={(e) => setInput(e.target.value)} 
                    placeholder="Type a message..."
                    style={{ width: '85%', padding: '10px' }}
                />
                <button type="submit" style={{ width: '15%', padding: '10px' }}>Send</button>
            </form>
        </div>
    );
};
export default ChatWindow;
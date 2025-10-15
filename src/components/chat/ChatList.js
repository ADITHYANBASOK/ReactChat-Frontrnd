// frontend/src/components/chat/ChatList.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
// Assume API_URL is defined as 'http://localhost:5000/api'

const API_URL = 'http://localhost:5000/api'; 

const ChatList = ({ onSelectConversation }) => {
    const [conversations, setConversations] = useState();
    const = useState('');
    const = useState();

    // 1. Fetch recent conversations on load
    useEffect(() => {
        const fetchChats = async () => {
            try {
                // Uses protected endpoint requiring JWT in header
                const res = await axios.get(`${API_URL}/chats/recent`); 
                setConversations(res.data);
            } catch (error) {
                console.error('Failed to fetch conversations:', error);
            }
        };
        fetchChats();
    },);

    // 2. Search users in real-time 
    useEffect(() => {
        const searchUsers = async () => {
            if (searchTerm.length > 2) {
                try {
                    // Protected search endpoint [12, 13]
                    const res = await axios.get(`${API_URL}/users/search?q=${searchTerm}`); 
                    setSearchResults(res.data);
                } catch (error) {
                    console.error('User search failed.');
                    setSearchResults();
                }
            } else {
                setSearchResults();
            }
        };
        const debounceTimeout = setTimeout(searchUsers, 300);
        return () => clearTimeout(debounceTimeout);
    },);


    return (
        <div>
            <input 
                type="text" 
                placeholder="Search users or start chat" 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ padding: '10px', width: '90%' }}
            />
            
            {/* Display search results if active */}
            {searchResults.map(user => (
                // Logic to initiate a new 1:1 chat with the user
                <div key={user._id} onClick={() => console.log('Initiate chat with', user.username)}>
                    {user.username} (New Chat)
                </div>
            ))}

            {/* Display recent conversations */}
            <h3>Conversations</h3>
            {conversations.map((chat) => (
                <div 
                    key={chat._id} 
                    onClick={() => onSelectConversation(chat)}
                    style={{ padding: '10px', borderBottom: '1px solid #eee', cursor: 'pointer' }}
                >
                    <p>
                        {chat.isGroupChat 
                           ? chat.groupName 
                            : chat.participants?.username |

| 'Private Chat'}
                    </p>
                    <small>{chat.latestMessage?.content |

| "No messages yet"}</small>
                </div>
            ))}
        </div>
    );
};
export default ChatList;

import React, { useState, useEffect, useRef } from 'react';
import { User, Message } from '../types';
import { StorageService } from '../services/storage';
import { Send, X, User as UserIcon, Image as ImageIcon, Sparkles, MoreVertical, Paperclip } from 'lucide-react';

interface ChatWidgetProps {
  currentUser: User;
  onClose: () => void;
  isOpen: boolean;
}

const ChatWidget: React.FC<ChatWidgetProps> = ({ currentUser, onClose, isOpen }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [activeContact, setActiveContact] = useState<User | null>(null);
  const [contacts, setContacts] = useState<User[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load Contacts and Messages
  useEffect(() => {
    if (isOpen) {
      loadData();
      const interval = setInterval(loadData, 2000); // Poll for new messages (simulate realtime)
      return () => clearInterval(interval);
    }
  }, [isOpen, currentUser]);

  const loadData = () => {
    const allMessages = StorageService.getMessages(currentUser.id);
    setMessages(allMessages);

    // Derive contacts from message history & roles
    // For MVP: If Buyer, contact is Tailor. If Tailor, contact is Buyer.
    // We'll use the IDs from the messages to find unique contacts.
    const contactIds = new Set<string>();
    allMessages.forEach(m => {
        if (m.senderId !== currentUser.id) contactIds.add(m.senderId);
        if (m.receiverId !== currentUser.id) contactIds.add(m.receiverId);
    });

    // If no history, add a default contact based on role for demo purposes
    if (contactIds.size === 0) {
        if (currentUser.role === 'BUYER') contactIds.add('tailor-demo');
        if (currentUser.role === 'TAILOR') contactIds.add('user-demo');
    }

    const loadedContacts: User[] = [];
    contactIds.forEach(id => {
        const user = StorageService.getUserById(id);
        if (user) loadedContacts.push(user);
    });

    setContacts(loadedContacts);
    
    // Auto-select first contact if none selected
    if (!activeContact && loadedContacts.length > 0) {
        setActiveContact(loadedContacts[0]);
    }
  };

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeContact]);

  const handleSend = () => {
    if (!inputText.trim() || !activeContact) return;

    const newMessage: Message = {
        id: `msg-${Date.now()}`,
        senderId: currentUser.id,
        receiverId: activeContact.id,
        content: inputText,
        timestamp: new Date().toISOString(),
        isRead: false,
        type: 'text'
    };

    StorageService.sendMessage(newMessage);
    setInputText('');
    loadData(); // Immediate refresh
  };

  // Filter messages for active conversation
  const currentConversation = messages.filter(
    m => (m.senderId === currentUser.id && m.receiverId === activeContact?.id) ||
         (m.senderId === activeContact?.id && m.receiverId === currentUser.id)
  );

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-0 right-0 md:right-4 z-50 w-full md:w-96 h-[85vh] md:h-[600px] bg-white md:rounded-t-2xl shadow-2xl flex flex-col border border-gray-200 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-brand-dark text-white md:rounded-t-2xl">
        <div className="flex items-center gap-3">
            {activeContact ? (
                <>
                    <div className="relative">
                        <div className="w-10 h-10 rounded-full bg-brand-gold text-brand-dark flex items-center justify-center font-bold text-sm">
                            {activeContact.name.charAt(0)}
                        </div>
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-brand-dark"></div>
                    </div>
                    <div>
                        <h3 className="font-bold text-sm">{activeContact.name}</h3>
                        <p className="text-xs text-gray-300 capitalize">{activeContact.role.toLowerCase()}</p>
                    </div>
                </>
            ) : (
                <h3 className="font-bold text-lg">Messages</h3>
            )}
        </div>
        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Contact List (Only show if multiple or on mobile back view - simplifying for MVP to Split View or just detailed) 
            For this MVP, if multiple contacts exist, we show a mini strip at top, otherwise just chat.
        */}
        {contacts.length > 1 && (
            <div className="flex gap-2 p-3 bg-gray-50 border-b overflow-x-auto">
                {contacts.map(c => (
                    <button 
                        key={c.id}
                        onClick={() => setActiveContact(c)}
                        className={`flex-shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${activeContact?.id === c.id ? 'bg-brand-dark text-white' : 'bg-white border text-gray-600'}`}
                    >
                        {c.name}
                    </button>
                ))}
            </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#e5ddd5]/30">
            {currentConversation.length === 0 ? (
                <div className="text-center py-10 opacity-50">
                    <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Sparkles className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-sm">Start the conversation with {activeContact?.name}</p>
                    <p className="text-xs mt-2">Ask about fabric availability or measurements.</p>
                </div>
            ) : (
                currentConversation.map((msg) => {
                    const isMe = msg.senderId === currentUser.id;
                    return (
                        <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm shadow-sm relative ${
                                isMe 
                                ? 'bg-brand-gold text-brand-dark rounded-br-none' 
                                : 'bg-white text-gray-800 rounded-bl-none border border-gray-100'
                            }`}>
                                <p>{msg.content}</p>
                                <div className={`text-[10px] mt-1 text-right ${isMe ? 'text-brand-dark/60' : 'text-gray-400'}`}>
                                    {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </div>
                            </div>
                        </div>
                    );
                })
            )}
            <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-3 bg-white border-t border-gray-200">
            <div className="flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2">
                <button className="text-gray-500 hover:text-brand-dark transition-colors">
                    <Paperclip className="w-5 h-5" />
                </button>
                <input 
                    type="text" 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Type a message..."
                    className="flex-1 bg-transparent text-sm outline-none"
                />
                <button 
                    onClick={handleSend}
                    disabled={!inputText.trim()}
                    className="p-2 bg-brand-dark text-white rounded-full disabled:opacity-50 hover:bg-gray-800 transition-colors"
                >
                    <Send className="w-4 h-4" />
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ChatWidget;

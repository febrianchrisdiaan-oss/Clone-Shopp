// src/app/messages/page.tsx
'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Search, Send, Trash2, UserPlus, X, Sparkles, MessageSquare, Check, CheckCheck } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

function MessagesContent() {
  const searchParams = useSearchParams();
  const targetUserId = searchParams.get('to');

  const [currentUser, setCurrentUser] = useState<any>(null);
  const [currentProfile, setCurrentProfile] = useState<any>(null);
  const [contacts, setContacts] = useState<any[]>([]);
  const [activeContact, setActiveContact] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [usernameInput, setUsernameInput] = useState('');
  const [addError, setAddError] = useState('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  useEffect(() => {
    async function initUserAndContacts() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoadingContacts(false);
        return;
      }
      setCurrentUser(user);

      const { data: myProf } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      
      if (myProf) {
        setCurrentProfile(myProf);
      } else {
        setCurrentProfile({
          full_name: user.email?.split('@')[0],
          username: user.email?.split('@')[0],
          email: user.email
        });
      }

      const { data: profilesData } = await supabase
        .from('profiles')
        .select('*')
        .neq('id', user.id);

      if (profilesData) {
        setContacts(profilesData);

        if (targetUserId) {
          const found = profilesData.find(p => p.id === targetUserId);
          if (found) {
            setActiveContact(found);
          } else if (profilesData.length > 0) {
            setActiveContact(profilesData[0]);
          }
        } else if (profilesData.length > 0) {
          setActiveContact(profilesData[0]);
        }
      }
      setLoadingContacts(false);
    }

    initUserAndContacts();
  }, [supabase, targetUserId]);

  useEffect(() => {
    if (!currentUser || !activeContact) return;

    async function fetchMessages() {
      setLoadingMessages(true);
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .or(`and(sender_id.eq.${currentUser.id},receiver_id.eq.${activeContact.id}),and(sender_id.eq.${activeContact.id},receiver_id.eq.${currentUser.id})`)
        .order('created_at', { ascending: true });

      if (!error && data) {
        // Cek apakah chat ini pernah dibersihkan/dihapus untuk diri sendiri
        const clearedKey = `cleared_${currentUser.id}_${activeContact.id}`;
        const clearedAt = localStorage.getItem(clearedKey);
        
        let filteredData = data;
        if (clearedAt) {
          const clearedTime = Number(clearedAt);
          filteredData = data.filter(m => new Date(m.created_at).getTime() > clearedTime);
        }

        setMessages(filteredData);

        const unreadIds = filteredData
          .filter(m => m.sender_id === activeContact.id && !m.is_read)
          .map(m => m.id);

        if (unreadIds.length > 0) {
          await supabase
            .from('messages')
            .update({ is_read: true })
            .in('id', unreadIds);
        }
      }
      setLoadingMessages(false);
    }

    fetchMessages();

    const channel = supabase
      .channel(`chat:${currentUser.id}-${activeContact.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const newMsg = payload.new;
          if (
            (newMsg.sender_id === currentUser.id && newMsg.receiver_id === activeContact.id) ||
            (newMsg.sender_id === activeContact.id && newMsg.receiver_id === currentUser.id)
          ) {
            // Abaikan jika pesan lebih lama dari waktu clear chat
            const clearedKey = `cleared_${currentUser.id}-${activeContact.id}`;
            const clearedAt = localStorage.getItem(`cleared_${currentUser.id}_${activeContact.id}`);
            if (clearedAt && new Date(newMsg.created_at).getTime() <= Number(clearedAt)) {
              return;
            }

            setMessages((prev) => {
              if (prev.some(m => m.id === newMsg.id)) return prev;
              return [...prev, newMsg];
            });

            if (newMsg.sender_id === activeContact.id && !newMsg.is_read) {
              supabase.from('messages').update({ is_read: true }).eq('id', newMsg.id);
            }
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'messages' },
        (payload) => {
          const updatedMsg = payload.new;
          setMessages((prev) => prev.map(m => m.id === updatedMsg.id ? updatedMsg : m));
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'messages' },
        (payload) => {
          const deletedMsg = payload.old;
          setMessages((prev) => prev.filter(m => m.id !== deletedMsg.id));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser, activeContact, supabase]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !currentUser || !activeContact) return;

    const contentText = newMessage.trim();
    setNewMessage('');

    const tempId = `temp-${Date.now()}`;
    const tempMessage = {
      id: tempId,
      sender_id: currentUser.id,
      receiver_id: activeContact.id,
      content: contentText,
      is_read: false,
      created_at: new Date().toISOString()
    };

    setMessages((prev) => [...prev, tempMessage]);

    const { data, error } = await supabase.from('messages').insert({
      sender_id: currentUser.id,
      receiver_id: activeContact.id,
      content: contentText,
      is_read: false
    }).select().single();

    if (error) {
      console.error("Gagal kirim pesan:", error.message);
      alert(`Gagal mengirim pesan: ${error.message}`);
      setMessages((prev) => prev.filter(m => m.id !== tempId));
    } else if (data) {
      setMessages((prev) => prev.map(m => m.id === tempId ? data : m));
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    if (messageId.startsWith('temp-')) {
      setMessages((prev) => prev.filter(m => m.id !== messageId));
      return;
    }

    if (!confirm('Hapus pesan ini?')) return;

    const { data: targetMsg, error: fetchErr } = await supabase
      .from('messages')
      .select('is_read, sender_id')
      .eq('id', messageId)
      .single();

    if (fetchErr || !targetMsg) {
      setMessages((prev) => prev.filter(m => m.id !== messageId));
      return;
    }

    if (targetMsg.sender_id !== currentUser.id) {
      alert('Anda hanya dapat menghapus pesan yang Anda kirim.');
      return;
    }

    if (targetMsg.is_read) {
      alert('Pesan tidak dapat dihapus karena sudah dibaca oleh penerima (centang biru).');
      return;
    }

    const { error } = await supabase
      .from('messages')
      .delete()
      .eq('id', messageId);

    if (error) {
      alert(`Gagal menghapus pesan: ${error.message}`);
    } else {
      setMessages((prev) => prev.filter(m => m.id !== messageId));
    }
  };

  // TOMBOL HEADER ATAS: Hapus/Sembunyikan semua pesan untuk DIRI SENDIRI
  const handleClearActiveConversationForMe = () => {
    if (!confirm(`Hapus seluruh riwayat percakapan ini untuk diri Anda sendiri?`)) return;

    const clearedKey = `cleared_${currentUser.id}_${activeContact.id}`;
    localStorage.setItem(clearedKey, Date.now().toString());
    setMessages([]);
  };

  const handleAddByUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError('');
    let cleanUsername = usernameInput.trim();
    if (cleanUsername.startsWith('@')) {
      cleanUsername = cleanUsername.substring(1);
    }

    if (!cleanUsername) return;

    const { data: foundUser, error } = await supabase
      .from('profiles')
      .select('*')
      .ilike('username', cleanUsername)
      .maybeSingle();

    if (error || !foundUser) {
      setAddError('User not found.');
      return;
    }

    if (foundUser.id === currentUser.id) {
      setAddError('You cannot add your own account.');
      return;
    }

    if (!contacts.some(c => c.id === foundUser.id)) {
      setContacts(prev => [foundUser, ...prev]);
    }

    setActiveContact(foundUser);
    setUsernameInput('');
    setShowAddModal(false);
  };

  const checkIsOnline = (updatedAt: string) => {
    if (!updatedAt) return false;
    const diffMs = new Date().getTime() - new Date(updatedAt).getTime();
    return (diffMs / (1000 * 60)) <= 5;
  };

  if (!currentUser && !loadingContacts) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3 px-4 text-center text-xs bg-white">
        <h2 className="text-base font-bold text-gray-800">Please Login First to Access Messages</h2>
        <Link href="/login" className="bg-[#00B4D8] text-white font-bold px-6 py-2.5 rounded-lg">Login</Link>
      </div>
    );
  }

  const filteredContacts = contacts.filter(c => 
    (c.store_name || c.full_name || c.username || c.email || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const myName = currentProfile?.store_name || currentProfile?.full_name || currentProfile?.username || currentUser?.email?.split('@')[0] || 'User';
  const myUsername = currentProfile?.username || currentUser?.email?.split('@')[0] || 'user';
  const myAvatar = currentProfile?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop';

  return (
    <div className="bg-white min-h-[calc(100vh-73px)] py-6 px-4 sm:px-6 text-xs text-gray-800">
      <div className="max-w-7xl mx-auto space-y-3 mb-4">
        <p className="text-gray-400 text-[11px]">Home / <span className="text-gray-700 font-medium">Messages</span></p>
      </div>

      <div className="max-w-7xl mx-auto bg-white rounded-xl border border-gray-200 overflow-hidden shadow-2xs grid grid-cols-1 md:grid-cols-12 min-h-[75vh]">
        
        {/* KOLOM KIRI: Daftar Chat */}
        <div className="md:col-span-4 border-r border-gray-200 flex flex-col bg-white">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-white">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <img src={myAvatar} alt="My Avatar" className="w-10 h-10 rounded-full object-cover border border-gray-200" />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white"></span>
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-gray-900 text-sm truncate">{myName}</h3>
                <span className="text-[11px] text-gray-400 truncate block">@{myUsername}</span>
              </div>
            </div>

            <button 
              onClick={() => setShowAddModal(true)}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 p-2 rounded-lg transition-colors flex items-center gap-1 font-bold cursor-pointer shrink-0"
            >
              <UserPlus className="w-4 h-4 text-teal-600" />
            </button>
          </div>

          <div className="p-4 border-b border-gray-200 bg-white">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <Search className="w-4 h-4" />
              </span>
              <input 
                type="text" 
                placeholder="Search" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-teal-500 bg-white text-gray-900 text-xs font-medium"
              />
            </div>
            <p className="text-[11px] text-gray-400 font-semibold mt-3">Recent Chats</p>
          </div>

          <div className="overflow-y-auto flex-1 divide-y divide-gray-100">
            {loadingContacts ? (
              <div className="p-6 text-center text-gray-400 italic">Loading...</div>
            ) : filteredContacts.length > 0 ? (
              filteredContacts.map((contact) => {
                const name = contact.store_name || contact.full_name || contact.username || contact.email || 'User';
                const isSelected = activeContact?.id === contact.id;

                return (
                  <button
                    key={contact.id}
                    onClick={() => setActiveContact(contact)}
                    className={`w-full p-4 flex items-start space-x-3 text-left transition-colors cursor-pointer ${isSelected ? 'bg-gray-50' : 'hover:bg-gray-50/60'}`}
                  >
                    <div className="w-10 h-10 rounded-full bg-gray-200 text-gray-700 font-bold flex items-center justify-center overflow-hidden shrink-0 border border-gray-200">
                      {contact.avatar_url ? (
                        <img src={contact.avatar_url} alt={name} className="w-full h-full object-cover" />
                      ) : (
                        name.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="flex-1 min-w-0 space-y-0.5">
                      <h4 className="font-bold text-gray-900 text-xs truncate">{name}</h4>
                      <p className="text-gray-500 text-[11px] truncate">@{contact.username || 'user'}</p>
                      <p className="text-gray-400 text-[10px] truncate">Click to view conversation</p>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="p-6 text-center text-gray-400 italic">No chats found.</div>
            )}
          </div>
        </div>

        {/* KOLOM KANAN: Ruang Obrolan */}
        <div className="md:col-span-8 flex flex-col bg-white h-full justify-between">
          {activeContact ? (
            <>
              {/* HEADER CHAT: Profil & Tombol Hapus Chat untuk Diri Sendiri */}
              <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-white">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-gray-200 text-gray-700 font-bold flex items-center justify-center overflow-hidden shrink-0 border border-gray-200">
                    {activeContact.avatar_url ? (
                      <img src={activeContact.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      (activeContact.store_name || activeContact.full_name || 'U').charAt(0).toUpperCase()
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-xs sm:text-sm">
                      {activeContact.store_name || activeContact.full_name || activeContact.username || activeContact.email}
                    </h3>
                    <p className="text-[11px] text-gray-400 flex items-center gap-1.5 font-medium">
                      <span className={`w-2 h-2 rounded-full inline-block ${checkIsOnline(activeContact.updated_at) ? 'bg-emerald-500' : 'bg-gray-300'}`}></span>
                      {checkIsOnline(activeContact.updated_at) ? 'Online' : 'Offline'}
                    </p>
                  </div>
                </div>

                {/* Tombol Hapus Chat untuk Diri Sendiri */}
                <button 
                  onClick={handleClearActiveConversationForMe}
                  className="text-gray-400 hover:text-red-500 p-2 rounded-lg transition-colors cursor-pointer" 
                  title="Hapus riwayat chat untuk diri sendiri"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-white">
                {loadingMessages ? (
                  <div className="text-center py-10 text-gray-400 italic">Loading messages...</div>
                ) : messages.length > 0 ? (
                  messages.map((msg) => {
                    const isMe = msg.sender_id === currentUser.id;
                    const canDelete = isMe && !msg.is_read;

                    return (
                      <div key={msg.id} className={`flex items-end gap-2.5 group ${isMe ? 'justify-end' : 'justify-start'}`}>
                        {!isMe && (
                          <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden shrink-0">
                            {activeContact.avatar_url ? (
                              <img src={activeContact.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center font-bold text-gray-600 text-[10px]">
                                {(activeContact.store_name || 'U').charAt(0).toUpperCase()}
                              </div>
                            )}
                          </div>
                        )}

                        <div className="space-y-1 relative">
                          <div className={`relative px-4 py-2.5 rounded-2xl max-w-md text-xs leading-relaxed shadow-2xs ${isMe ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-100 text-gray-800 rounded-bl-none'}`}>
                            {msg.content}

                            {canDelete && (
                              <button
                                onClick={() => handleDeleteMessage(msg.id)}
                                className="absolute -top-2.5 -left-2.5 bg-white text-red-500 border border-red-200 p-1 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer hover:bg-red-50"
                                title="Hapus pesan (Belum dibaca)"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>

                          <div className={`flex items-center gap-1.5 text-[10px] text-gray-400 ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <span>{new Date(msg.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })} • {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            
                            {isMe && (
                              <span>
                                {msg.is_read ? (
                                  <CheckCheck className="w-3.5 h-3.5 text-blue-500 inline" />
                                ) : (
                                  <Check className="w-3.5 h-3.5 text-gray-300 inline" />
                                )}
                              </span>
                            )}
                          </div>
                        </div>

                        {isMe && (
                          <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden shrink-0">
                            <img src={myAvatar} alt="My Avatar" className="w-full h-full object-cover" />
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-24 text-gray-400 italic space-y-2">
                    <MessageSquare className="w-10 h-10 mx-auto text-gray-300" />
                    <p>No messages in this conversation yet.</p>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200 bg-white flex items-center gap-3">
                <input 
                  type="text" 
                  placeholder="Write a message..." 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="flex-1 p-3 border border-gray-300 rounded-lg outline-none focus:border-teal-500 bg-white text-xs font-medium text-gray-900"
                />
                <button 
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="bg-transparent hover:bg-gray-100 text-gray-600 p-3 rounded-lg transition-colors cursor-pointer disabled:opacity-30 shrink-0"
                >
                  <Send className="w-4 h-4 text-teal-600" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400 italic p-8 text-center space-y-2">
              <MessageSquare className="w-12 h-12 text-gray-300" />
              <p>Select a chat from the left sidebar to start messaging.</p>
            </div>
          )}
        </div>

      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-gray-200">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="font-bold text-gray-900 text-xs flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-teal-600" /> Add Contact by Username
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddByUsername} className="space-y-3">
              <div>
                <label className="block font-bold text-gray-700 mb-1 text-xs">Username (@)</label>
                <input 
                  type="text"
                  placeholder="e.g. @peter_jones"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  required
                  className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:border-teal-500 font-medium text-xs text-gray-900"
                />
                {addError && <p className="text-red-500 text-[11px] mt-1 font-medium">{addError}</p>}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg font-bold text-gray-600 hover:bg-gray-50 cursor-pointer text-xs"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="bg-teal-500 hover:bg-teal-600 text-white font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer text-xs"
                >
                  Search & Chat
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-gray-400 text-xs">Loading messages...</div>}>
      <MessagesContent />
    </Suspense>
  );
}
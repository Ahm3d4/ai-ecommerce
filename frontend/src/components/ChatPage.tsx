import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';
import { AlertTriangleIcon, CartIcon, ChatIcon, PackageIcon } from './icons';

type ChatMessage = {
  id: number;
  userId: number;
  senderRole: 'Admin' | 'Customer';
  content: string;
  createdAt: string;
};

type PendingOrder = {
  id: number;
  totalAmount: number;
  orderDate: string;
  status?: string;
  items: Array<{ productName: string; quantity: number }>;
};

type OrderHistoryItem = {
  id: number;
  productId: number;
  productName: string;
  productImageUrl?: string;
  quantity: number;
  priceAtPurchase: number;
};

type OrderHistory = {
  id: number;
  totalAmount: number;
  orderDate: string;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  items: OrderHistoryItem[];
};

type ChatUser = {
  userId: number;
  fullName: string;
  email: string;
  latestMessage: ChatMessage | null;
  pendingOrders: PendingOrder[];
  pendingItemCount: number;
};

const getStatusBadgeStyle = (status: string) => {
  switch (status.toLowerCase()) {
    case 'delivered':
      return { bg: 'rgba(34, 197, 94, 0.15)', text: '#4ade80', border: 'rgba(34, 197, 94, 0.4)' };
    case 'shipped':
      return { bg: 'rgba(6, 182, 212, 0.15)', text: '#06b6d4', border: 'rgba(6, 182, 212, 0.4)' };
    case 'processing':
      return { bg: 'rgba(59, 130, 246, 0.15)', text: '#60a5fa', border: 'rgba(59, 130, 246, 0.4)' };
    case 'cancelled':
      return { bg: 'rgba(239, 68, 68, 0.15)', text: '#f87171', border: 'rgba(239, 68, 68, 0.4)' };
    case 'pending':
    default:
      return { bg: 'rgba(234, 179, 8, 0.15)', text: '#facc15', border: 'rgba(234, 179, 8, 0.4)' };
  }
};

const formatMessageTime = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  if (isToday) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

const panelStyle = {
  backgroundColor: '#1f2028',
  border: '1px solid #2e303a',
  borderRadius: '8px',
  padding: '20px'
};

export const ChatPage = () => {
  const { token, user } = useAuth();
  const isAdmin = user?.role === 'Admin';
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatUsers, setChatUsers] = useState<ChatUser[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showScrollBottomButton, setShowScrollBottomButton] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'history'>('chat');
  const [orderHistory, setOrderHistory] = useState<OrderHistory[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const messagesBottomRef = useRef<HTMLDivElement | null>(null);
  const isNearBottomRef = useRef(true);

  const sortedChatUsers = useMemo(() => {
    return [...chatUsers].sort((a, b) => {
      const aTime = a.latestMessage ? new Date(a.latestMessage.createdAt).getTime() : 0;
      const bTime = b.latestMessage ? new Date(b.latestMessage.createdAt).getTime() : 0;

      if (aTime !== bTime) {
        return bTime - aTime;
      }

      return a.fullName.localeCompare(b.fullName);
    });
  }, [chatUsers]);

  const selectedUser = useMemo(
    () => sortedChatUsers.find((chatUser) => chatUser.userId === selectedUserId) ?? null,
    [sortedChatUsers, selectedUserId]
  );

  const [isAlertExpanded, setIsAlertExpanded] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);

  const undeliveredOrders = useMemo(() => {
    if (!selectedUser) return [];
    if (orderHistory && orderHistory.length > 0) {
      return orderHistory.filter(
        (order) => order.status !== 'Delivered' && order.status !== 'Cancelled'
      );
    }
    return (selectedUser.pendingOrders || []).filter(
      (order) => !order.status || (order.status !== 'Delivered' && order.status !== 'Cancelled')
    );
  }, [selectedUser, orderHistory]);

  const undeliveredItemCount = useMemo(() => {
    return undeliveredOrders.reduce((sum, order) => {
      const itemsCount = (order.items || []).reduce((iSum, i) => iSum + i.quantity, 0);
      return sum + itemsCount;
    }, 0);
  }, [undeliveredOrders]);

  const scrollToBottom = (smooth = true) => {
    if (messagesBottomRef.current) {
      messagesBottomRef.current.scrollIntoView({
        behavior: smooth ? 'smooth' : 'auto',
        block: 'end'
      });
      isNearBottomRef.current = true;
      setShowScrollBottomButton(false);
    } else if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
      isNearBottomRef.current = true;
      setShowScrollBottomButton(false);
    }
  };

  const handleScroll = () => {
    if (!messagesContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 80;
    isNearBottomRef.current = isNearBottom;
    setShowScrollBottomButton(!isNearBottom);
  };

  const loadMessages = async (userId?: number) => {
    if (!token) return;

    const endpoint = isAdmin && userId
      ? `${API_BASE_URL}/chat/messages/${userId}`
      : `${API_BASE_URL}/chat/messages`;
    const response = await fetch(endpoint, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error('Could not load chat messages.');
    setMessages(await response.json());
  };

  const loadAdminUsers = async () => {
    if (!token || !isAdmin) return;

    const response = await fetch(`${API_BASE_URL}/chat/users`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Could not load customer chats.');

    const data: ChatUser[] = await response.json();
    setChatUsers(data);
    setSelectedUserId((currentId) => currentId && data.some((item) => item.userId === currentId)
      ? currentId
      : data[0]?.userId ?? null);
  };

  const loadOrderHistory = async (userId: number) => {
    if (!token || !isAdmin) return;
    setLoadingOrders(true);
    try {
      const response = await fetch(`${API_BASE_URL}/chat/users/${userId}/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Could not load purchase history.');
      const data: OrderHistory[] = await response.json();
      setOrderHistory(data);
    } catch (err) {
      console.error('Error loading order history:', err);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    setError('');
    Promise.all([loadAdminUsers(), isAdmin ? Promise.resolve() : loadMessages()])
      .catch((loadError: Error) => setError(loadError.message))
      .finally(() => {
        setLoading(false);
        setTimeout(() => scrollToBottom(false), 50);
        setTimeout(() => scrollToBottom(false), 200);
      });
  }, [token, isAdmin]);

  useEffect(() => {
    if (isAdmin && selectedUserId) {
      loadMessages(selectedUserId).catch((loadError: Error) => setError(loadError.message));
      loadOrderHistory(selectedUserId);
    }
    isNearBottomRef.current = true;
    setShowScrollBottomButton(false);
    setTimeout(() => scrollToBottom(false), 50);
    setTimeout(() => scrollToBottom(false), 200);
  }, [selectedUserId, isAdmin]);

  useEffect(() => {
    if (isNearBottomRef.current) {
      setTimeout(() => scrollToBottom(false), 40);
    }
  }, [messages]);

  useEffect(() => {
    if (!token) return;

    const refreshChat = () => {
      const messageRequest = isAdmin && selectedUserId
        ? loadMessages(selectedUserId)
        : !isAdmin
          ? loadMessages()
          : Promise.resolve();

      Promise.all([
        messageRequest,
        isAdmin ? loadAdminUsers() : Promise.resolve()
      ]).catch(() => undefined);
    };

    const intervalId = window.setInterval(refreshChat, 3000);
    return () => window.clearInterval(intervalId);
  }, [token, isAdmin, selectedUserId]);

  const sendMessage = async (event: React.FormEvent) => {
    event.preventDefault();
    const content = messageText.trim();
    const recipientId = isAdmin ? selectedUserId : undefined;
    if (!token || !content || (isAdmin && !recipientId)) return;

    const response = await fetch(`${API_BASE_URL}/chat/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ userId: recipientId ?? 0, content })
    });

    const data = await response.json();
    if (!response.ok) {
      setError(data.message || 'Could not send message.');
      return;
    }

    setMessages((currentMessages) => [...currentMessages, data]);
    setMessageText('');
    isNearBottomRef.current = true;
    setShowScrollBottomButton(false);
    setTimeout(() => scrollToBottom(true), 50);
    if (isAdmin) loadAdminUsers().catch(() => undefined);
  };

  const updateOrderStatus = async (orderId: number, status: string) => {
    if (!token) return;

    const response = await fetch(`${API_BASE_URL}/chat/orders/${orderId}/status`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status })
    });

    const data = await response.json();
    if (!response.ok) {
      setError(data.message || 'Could not update order status.');
      return;
    }

    if (selectedUserId) {
      await loadOrderHistory(selectedUserId);
    }
    await loadAdminUsers();
  };

  const handleQuickStatusChange = async (orderId: number, status: string) => {
    setUpdatingOrderId(orderId);
    try {
      await updateOrderStatus(orderId, status);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  if (loading) return <div style={{ color: '#fff' }}>Loading chat...</div>;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: 'calc(100vh - 170px)',
      minHeight: '520px',
      maxHeight: 'calc(100vh - 170px)',
      gap: '14px',
      overflow: 'hidden',
      boxSizing: 'border-box'
    }}>
      <div style={{ flexShrink: 0 }}>
        <h2 style={{ margin: 0, color: '#06b6d4' }}>{isAdmin ? 'Customer Support Chats' : 'Chat with Support'}</h2>
        <p style={{ color: '#9ca3af', margin: '4px 0 0', fontSize: '13px' }}>
          {isAdmin ? 'Select a customer to view their conversation and pending purchase.' : 'Send a message to the store administration team.'}
        </p>
      </div>

      {error && <div style={{ color: '#ff8a8a', ...panelStyle, flexShrink: 0, padding: '10px 14px' }}>{error}</div>}

      <div
        className={`chat-main-grid ${!isAdmin ? 'customer-grid' : ''}`}
        style={{
          flex: 1,
          minHeight: 0,
          display: 'grid',
          gridTemplateColumns: isAdmin ? '320px 1fr' : '1fr',
          gap: '20px',
          overflow: 'hidden'
        }}
      >
        {isAdmin && (
          <div
            className="chat-admin-users-panel"
            style={{
              ...panelStyle,
              display: 'flex',
              flexDirection: 'column',
              height: '100%',
              minHeight: 0,
              boxSizing: 'border-box',
              overflow: 'hidden'
            }}
          >
            <h3 style={{ margin: '0 0 14px', color: '#fff', flexShrink: 0 }}>Users</h3>
            <div
              style={{
                display: 'grid',
                gap: '8px',
                overflowY: 'auto',
                flex: 1,
                minHeight: 0,
                paddingRight: '6px',
                alignContent: 'start'
              }}
            >
              {sortedChatUsers.map((chatUser) => (
                <button
                  type="button"
                  key={chatUser.userId}
                  onClick={() => setSelectedUserId(chatUser.userId)}
                  style={{
                    textAlign: 'left',
                    padding: '10px',
                    borderRadius: '6px',
                    border: selectedUserId === chatUser.userId ? '1px solid #06b6d4' : '1px solid #2e303a',
                    backgroundColor: selectedUserId === chatUser.userId ? '#0f2742' : '#17181d',
                    color: '#fff',
                    cursor: 'pointer',
                    transition: 'border-color 0.2s, background-color 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', alignItems: 'center' }}>
                    <strong style={{ fontSize: '13.5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {chatUser.fullName}
                    </strong>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                      {chatUser.latestMessage && (
                        <span style={{ color: '#8e909e', fontSize: '11px', whiteSpace: 'nowrap' }}>
                          {formatMessageTime(chatUser.latestMessage.createdAt)}
                        </span>
                      )}
                      {chatUser.pendingItemCount > 0 && (
                        <span
                          style={{
                            backgroundColor: '#eab308',
                            color: '#16171d',
                            borderRadius: '999px',
                            padding: '2px 7px',
                            fontSize: '10.5px',
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            boxShadow: '0 0 8px rgba(234, 179, 8, 0.4)'
                          }}
                          title={`${chatUser.pendingItemCount} item(s) purchased and not yet delivered`}
                        >
                          <span style={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: '#16171d' }} />
                          {chatUser.pendingItemCount} undelivered
                        </span>
                      )}
                    </div>
                  </div>
                  <small style={{ color: '#9ca3af', fontSize: '12px', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '3px' }}>
                    {chatUser.latestMessage?.content || 'No messages yet'}
                  </small>
                </button>
              ))}
              {sortedChatUsers.length === 0 && <p style={{ color: '#9ca3af', margin: 0 }}>No customer accounts found.</p>}
            </div>
          </div>
        )}

        <div
          className="chat-right-panel"
          style={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            minHeight: 0,
            overflow: 'hidden',
            boxSizing: 'border-box'
          }}
        >
          <div
            style={{
              ...panelStyle,
              display: 'flex',
              flexDirection: 'column',
              flex: 1,
              minHeight: 0,
              padding: '16px 20px',
              boxSizing: 'border-box',
              overflow: 'hidden'
            }}
          >
            {isAdmin && !selectedUser && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                <p style={{ color: '#9ca3af' }}>Select a customer from the left to start chatting.</p>
              </div>
            )}

            {(!isAdmin || selectedUser) && (
              <>
                {isAdmin && selectedUser && (
                  <div style={{ paddingBottom: '12px', borderBottom: '1px solid #2e303a', marginBottom: '12px', flexShrink: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <strong style={{ color: '#fff', fontSize: '16px' }}>{selectedUser.fullName}</strong>
                      <span style={{ color: '#9ca3af', fontSize: '13px', marginLeft: '10px' }}>{selectedUser.email}</span>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <button
                        type="button"
                        onClick={() => setActiveTab('chat')}
                        style={{
                          padding: '6px 14px',
                          borderRadius: '6px',
                          border: activeTab === 'chat' ? '1px solid #06b6d4' : '1px solid #2e303a',
                          backgroundColor: activeTab === 'chat' ? '#0f2742' : '#17181d',
                          color: activeTab === 'chat' ? '#06b6d4' : '#9ca3af',
                          fontWeight: 600,
                          fontSize: '13px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          transition: 'all 0.2s'
                        }}
                      >
                        <ChatIcon size={15} />
                        <span>Chat</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('history')}
                        style={{
                          padding: '6px 14px',
                          borderRadius: '6px',
                          border: activeTab === 'history' ? '1px solid #06b6d4' : '1px solid #2e303a',
                          backgroundColor: activeTab === 'history' ? '#0f2742' : '#17181d',
                          color: activeTab === 'history' ? '#06b6d4' : '#9ca3af',
                          fontWeight: 600,
                          fontSize: '13px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          transition: 'all 0.2s'
                        }}
                      >
                        <CartIcon size={15} />
                        <span>Purchase History</span>
                        {orderHistory.length > 0 && (
                          <span style={{ backgroundColor: activeTab === 'history' ? '#06b6d4' : '#2e303a', color: activeTab === 'history' ? '#ffffff' : '#d1d5db', borderRadius: '999px', padding: '1px 7px', fontSize: '11px', fontWeight: 700 }}>
                            {orderHistory.length}
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === 'history' && isAdmin && selectedUser ? (
                  <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexShrink: 0 }}>
                      <span style={{ color: '#9ca3af', fontSize: '13px' }}>
                        All orders placed by this customer.
                      </span>
                      {orderHistory.length > 0 && (
                        <span style={{ color: '#06b6d4', fontSize: '13px', fontWeight: 600 }}>
                          Total Spent: ${orderHistory.reduce((sum, o) => sum + Number(o.totalAmount), 0).toFixed(2)}
                        </span>
                      )}
                    </div>

                    {loadingOrders ? (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, color: '#9ca3af' }}>
                        Loading purchase history...
                      </div>
                    ) : orderHistory.length === 0 ? (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, color: '#9ca3af' }}>
                        This customer has not placed any orders yet.
                      </div>
                    ) : (
                      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', paddingRight: '6px' }}>
                        {orderHistory.map((order) => {
                          const badge = getStatusBadgeStyle(order.status);
                          return (
                            <div
                              key={order.id}
                              style={{
                                backgroundColor: '#17181d',
                                border: order.status === 'Pending' ? '1px solid #eab308' : '1px solid #2e303a',
                                borderRadius: '8px',
                                padding: '14px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '10px'
                              }}
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                  <strong style={{ color: '#06b6d4', fontSize: '15px' }}>Order #NXG-{order.id}</strong>
                                  <span style={{ backgroundColor: badge.bg, color: badge.text, border: `1px solid ${badge.border}`, borderRadius: '999px', padding: '2px 8px', fontSize: '11px', fontWeight: 700 }}>
                                    {order.status}
                                  </span>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                  <span style={{ color: '#9ca3af', fontSize: '12px' }}>
                                    {new Date(order.orderDate).toLocaleString()}
                                  </span>
                                  <select
                                    value={order.status}
                                    onChange={(event) => updateOrderStatus(order.id, event.target.value)}
                                    style={{
                                      backgroundColor: '#121212',
                                      border: '1px solid #3b3547',
                                      borderRadius: '5px',
                                      color: '#fff',
                                      padding: '4px 8px',
                                      fontSize: '12px',
                                      cursor: 'pointer'
                                    }}
                                  >
                                    <option value="Pending">Pending</option>
                                    <option value="Processing">Processing</option>
                                    <option value="Shipped">Shipped</option>
                                    <option value="Delivered">Delivered</option>
                                    <option value="Cancelled">Cancelled</option>
                                  </select>
                                </div>
                              </div>

                              <div style={{ borderTop: '1px solid #2e303a', paddingTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                {order.items.map((item) => (
                                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', color: '#d1d5db' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                      {item.productImageUrl ? (
                                        <img src={item.productImageUrl} alt={item.productName} style={{ width: '26px', height: '26px', objectFit: 'cover', borderRadius: '4px', backgroundColor: '#121212' }} />
                                      ) : (
                                        <PackageIcon size={18} color="#9ca3af" />
                                      )}
                                      <span>{item.quantity} × {item.productName}</span>
                                    </div>
                                    <span style={{ color: '#9ca3af' }}>${(Number(item.priceAtPurchase) * item.quantity).toFixed(2)}</span>
                                  </div>
                                ))}
                              </div>

                              <div style={{ borderTop: '1px solid #2e303a', paddingTop: '8px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                                <span style={{ color: '#9ca3af', fontSize: '13px', marginRight: '8px' }}>Total:</span>
                                <strong style={{ color: '#fff', fontSize: '15px' }}>${Number(order.totalAmount).toFixed(2)}</strong>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    {/* 📦 NOTIFICATION ON TOP OF CHAT FOR ADMIN: Undelivered Customer Purchases */}
                    {isAdmin && selectedUser && undeliveredOrders.length > 0 && (
                      <div
                        style={{
                          backgroundColor: 'rgba(234, 179, 8, 0.08)',
                          border: '1px solid rgba(234, 179, 8, 0.45)',
                          borderRadius: '8px',
                          padding: '12px 14px',
                          marginBottom: '10px',
                          flexShrink: 0,
                          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.35)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px'
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '8px'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <AlertTriangleIcon size={16} color="#eab308" />
                            <div style={{ color: '#fef08a', fontSize: '13px', fontWeight: 600 }}>
                              📦 Undelivered Order Alert: Customer purchased{' '}
                              <strong>
                                {undeliveredOrders.length} order{undeliveredOrders.length === 1 ? '' : 's'} (
                                {undeliveredItemCount} item{undeliveredItemCount === 1 ? '' : 's'})
                              </strong>{' '}
                              not yet delivered
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <button
                              type="button"
                              onClick={() => setIsAlertExpanded((prev) => !prev)}
                              style={{
                                backgroundColor: 'rgba(234, 179, 8, 0.15)',
                                border: '1px solid rgba(234, 179, 8, 0.35)',
                                color: '#fef08a',
                                borderRadius: '5px',
                                padding: '4px 10px',
                                fontSize: '11.5px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                transition: 'all 0.15s ease'
                              }}
                            >
                              {isAlertExpanded ? 'Hide Items ▲' : 'Show Items ▼'}
                            </button>

                            <button
                              type="button"
                              onClick={() => setActiveTab('history')}
                              style={{
                                backgroundColor: '#eab308',
                                color: '#16171d',
                                border: 'none',
                                borderRadius: '5px',
                                padding: '4px 12px',
                                fontSize: '11.5px',
                                fontWeight: 700,
                                cursor: 'pointer'
                              }}
                            >
                              Manage in History →
                            </button>
                          </div>
                        </div>

                        {/* Expandable Order Breakdown & Direct Status Control */}
                        {isAlertExpanded && (
                          <div
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '8px',
                              paddingTop: '8px',
                              borderTop: '1px solid rgba(234, 179, 8, 0.25)',
                              maxHeight: '190px',
                              overflowY: 'auto'
                            }}
                          >
                            {undeliveredOrders.map((order) => {
                              const statusStyle = getStatusBadgeStyle(order.status || 'Pending');
                              return (
                                <div
                                  key={order.id}
                                  style={{
                                    backgroundColor: '#17181d',
                                    border: '1px solid #2e303a',
                                    borderRadius: '6px',
                                    padding: '8px 12px',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    flexWrap: 'wrap',
                                    gap: '8px'
                                  }}
                                >
                                  <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                      <strong style={{ color: '#fff', fontSize: '13px' }}>Order #{order.id}</strong>
                                      <span
                                        style={{
                                          backgroundColor: statusStyle.bg,
                                          color: statusStyle.text,
                                          border: `1px solid ${statusStyle.border}`,
                                          borderRadius: '4px',
                                          padding: '1px 6px',
                                          fontSize: '10.5px',
                                          fontWeight: 700
                                        }}
                                      >
                                        {order.status || 'Pending'}
                                      </span>
                                      <span style={{ color: '#9ca3af', fontSize: '11px' }}>
                                        {new Date(order.orderDate).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                      </span>
                                      <span style={{ color: '#38bdf8', fontSize: '12px', fontWeight: 700 }}>
                                        ${Number(order.totalAmount).toFixed(2)}
                                      </span>
                                    </div>

                                    <div style={{ color: '#d1d5db', fontSize: '12px', marginTop: '4px' }}>
                                      {order.items.map((item) => `${item.quantity}× ${item.productName}`).join(', ')}
                                    </div>
                                  </div>

                                  {/* Quick status change directly from top-of-chat alert */}
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <span style={{ color: '#9ca3af', fontSize: '11px' }}>Set Status:</span>
                                    <select
                                      value={order.status || 'Pending'}
                                      onChange={(e) => handleQuickStatusChange(order.id, e.target.value)}
                                      disabled={updatingOrderId === order.id}
                                      style={{
                                        backgroundColor: '#121212',
                                        color: '#fff',
                                        border: '1px solid #2e303a',
                                        borderRadius: '4px',
                                        padding: '3px 8px',
                                        fontSize: '11.5px',
                                        cursor: 'pointer'
                                      }}
                                    >
                                      <option value="Pending">Pending</option>
                                      <option value="Processing">Processing</option>
                                      <option value="Shipped">Shipped</option>
                                      <option value="Delivered">Delivered</option>
                                      <option value="Cancelled">Cancelled</option>
                                    </select>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}

                    <div style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                      <div
                        ref={messagesContainerRef}
                        onScroll={handleScroll}
                        style={{
                          flex: 1,
                          overflowY: 'auto',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '12px',
                          paddingRight: '6px',
                          paddingBottom: '8px',
                          minHeight: 0,
                          scrollbarWidth: 'thin',
                          scrollbarColor: '#334155 transparent'
                        }}
                      >
                        {messages.map((message) => {
                          const isOwnMessage = message.senderRole === (isAdmin ? 'Admin' : 'Customer');
                          return (
                            <div
                              key={message.id}
                              style={{
                                alignSelf: isOwnMessage ? 'flex-end' : 'flex-start',
                                maxWidth: '75%',
                                padding: '10px 14px',
                                borderRadius: '10px',
                                backgroundColor: message.senderRole === 'Admin' ? '#0f2742' : '#1f2028',
                                border: message.senderRole === 'Admin' ? '1px solid rgba(56, 189, 248, 0.3)' : '1px solid #2e303a',
                                color: '#f3f4f6',
                                wordBreak: 'break-word',
                                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.25)'
                              }}
                            >
                              <div style={{ fontSize: '13.5px', whiteSpace: 'pre-wrap', lineHeight: '1.45' }}>{message.content}</div>
                              <small
                                style={{
                                  display: 'block',
                                  marginTop: '4px',
                                  color: '#94a3b8',
                                  fontSize: '10.5px',
                                  textAlign: isOwnMessage ? 'right' : 'left'
                                }}
                              >
                                {new Date(message.createdAt).toLocaleString()}
                              </small>
                            </div>
                          );
                        })}
                        {messages.length === 0 && (
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '120px' }}>
                            <p style={{ color: '#9ca3af', fontSize: '13px' }}>No messages yet. Send a message to start the conversation!</p>
                          </div>
                        )}
                        <div ref={messagesBottomRef} style={{ height: 1 }} />
                      </div>

                      {showScrollBottomButton && (
                        <button
                          type="button"
                          onClick={() => scrollToBottom(true)}
                          style={{
                            position: 'absolute',
                            bottom: '12px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            backgroundColor: '#0f2742',
                            border: '1px solid #06b6d4',
                            color: '#f3f4f6',
                            borderRadius: '24px',
                            padding: '6px 14px',
                            fontSize: '12px',
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            cursor: 'pointer',
                            boxShadow: '0 4px 14px rgba(0, 0, 0, 0.45)',
                            zIndex: 10,
                            transition: 'background-color 0.2s, transform 0.2s'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#16385c';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = '#0f2742';
                          }}
                          title="Scroll to latest message"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 5v14M19 12l-7 7-7-7" />
                          </svg>
                          <span>Scroll to bottom</span>
                        </button>
                      )}
                    </div>

                    {/* INPUT BOX FORM - ALWAYS SHOWN AT THE BOTTOM */}
                    <form
                      onSubmit={sendMessage}
                      style={{
                        display: 'flex',
                        gap: '10px',
                        marginTop: '12px',
                        paddingTop: '12px',
                        borderTop: '1px solid #2e303a',
                        flexShrink: 0
                      }}
                    >
                      <input
                        value={messageText}
                        onChange={(event) => setMessageText(event.target.value)}
                        maxLength={2000}
                        placeholder="Write a message..."
                        style={{
                          flex: 1,
                          minWidth: 0,
                          padding: '11px 14px',
                          backgroundColor: '#121212',
                          border: '1px solid #2e303a',
                          color: '#fff',
                          borderRadius: '8px',
                          fontSize: '13.5px',
                          outline: 'none',
                          transition: 'border-color 0.2s'
                        }}
                        onFocus={(e) => (e.target.style.borderColor = '#06b6d4')}
                        onBlur={(e) => (e.target.style.borderColor = '#2e303a')}
                      />
                      <button
                        type="submit"
                        disabled={!messageText.trim()}
                        style={{
                          backgroundColor: messageText.trim() ? '#06b6d4' : '#282a36',
                          color: messageText.trim() ? '#ffffff' : '#6b7280',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '0 20px',
                          fontWeight: 700,
                          cursor: messageText.trim() ? 'pointer' : 'not-allowed',
                          fontSize: '13.5px',
                          transition: 'all 0.2s',
                          flexShrink: 0
                        }}
                      >
                        Send
                      </button>
                    </form>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

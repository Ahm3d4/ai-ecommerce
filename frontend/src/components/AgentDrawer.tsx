import React, { useEffect, useRef, useState } from 'react';
import { useCart } from '../context/CartContext';
import type { Product } from '../services/api';
import { ASSISTANT_BASE_URL } from '../config';
import { BotIcon, CartIcon, ChatIcon, CheckIcon, CloseIcon, RefreshIcon } from './icons';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  products?: Product[];
  action?: any;
}

interface CartFeedback {
  id: string;
  product: Product;
  quantity: number;
}

export const AgentDrawer: React.FC = () => {
  const { addToCart, cart, clearCart } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [checkoutConfirmation, setCheckoutConfirmation] = useState<number | null>(null);
  const [cartFeedback, setCartFeedback] = useState<CartFeedback | null>(null);
  const [recentlyAddedId, setRecentlyAddedId] = useState<number | null>(null);
  const requestController = useRef<AbortController | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll when messages or cart feedback update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, cartFeedback, loading]);

  // Clean up feedback timers on unmount
  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  // Display cart added effect/toast in chat
  const triggerCartFeedback = (product: Product, quantity: number = 1) => {
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }
    setCartFeedback({
      id: `${product.id}-${Date.now()}`,
      product,
      quantity,
    });
    setRecentlyAddedId(product.id);

    feedbackTimerRef.current = setTimeout(() => {
      setCartFeedback(null);
    }, 3800);

    setTimeout(() => {
      setRecentlyAddedId(prev => (prev === product.id ? null : prev));
    }, 1800);
  };

  const handleManualAddToCart = (product: Product) => {
    addToCart(product);
    triggerCartFeedback(product, 1);
  };

  const [sessionId, setSessionId] = useState<string>(() => {
    const existing = localStorage.getItem('agentSessionId');
    if (existing) return existing;
    const newId = typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : 'session_' + Math.random().toString(36).substring(2);
    localStorage.setItem('agentSessionId', newId);
    return newId;
  });

  const resetConversation = () => {
    const newId = typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : 'session_' + Math.random().toString(36).substring(2);
    localStorage.setItem('agentSessionId', newId);
    setSessionId(newId);
    setMessages([]);
    setCheckoutConfirmation(null);
    setCartFeedback(null);
  };

  const sendMessage = async (e: React.FormEvent | null, messageOverride?: string) => {
    e?.preventDefault();
    const message = messageOverride ?? input;
    if (!message.trim() || loading) return;

    const userText = message;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userText }]);
    setLoading(true);
    requestController.current = new AbortController();

    try {
      const token = localStorage.getItem('authToken');

      const payloadCart = cart.map(item => ({
        productId: item.product.id,
        quantity: item.quantity,
      }));

      const res = await fetch(`${ASSISTANT_BASE_URL}/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          message: userText,
          cart: payloadCart,
          session_id: sessionId,
        }),
        signal: requestController.current.signal,
      });

      if (!res.ok || !res.body) throw new Error('Failed to get response from AI assistant');

      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let streamedReply = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;

          try {
            const event = JSON.parse(jsonStr);
            if (event.type === 'token' && event.content) {
              streamedReply += event.content;
              const currentText = streamedReply;
              setMessages(prev => {
                const updated = [...prev];
                const lastIdx = updated.length - 1;
                if (lastIdx >= 0 && updated[lastIdx].role === 'assistant') {
                  updated[lastIdx] = { ...updated[lastIdx], content: currentText };
                }
                return updated;
              });
            } else if (event.type === 'done') {
              if (event.session_id && event.session_id !== sessionId) {
                setSessionId(event.session_id);
                localStorage.setItem('agentSessionId', event.session_id);
              }
              const primaryAction = event.action;
              if (primaryAction?.type === 'add_to_cart' && primaryAction.product) {
                const product = primaryAction.product as Product;
                const qty = Number(primaryAction.quantity) || 1;
                for (let i = 0; i < qty; i += 1) {
                  addToCart(product);
                }
                triggerCartFeedback(product, qty);
              }
              if (primaryAction?.type === 'checkout') {
                clearCart();
                setCheckoutConfirmation(null);
              }
              if (primaryAction?.type === 'checkout_confirmation') {
                setCheckoutConfirmation(primaryAction.total);
              }
              const finalReply = event.reply || streamedReply;
              setMessages(prev => {
                const updated = [...prev];
                const lastIdx = updated.length - 1;
                if (lastIdx >= 0 && updated[lastIdx].role === 'assistant') {
                  updated[lastIdx] = {
                    role: 'assistant',
                    content: finalReply,
                    products: primaryAction?.type === 'product_results' ? primaryAction.products : undefined,
                    action: primaryAction,
                  };
                }
                return updated;
              });
            }
          } catch {
            // ignore partial JSON lines
          }
        }
      }

    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;

      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: 'Sorry, I ran into an issue reaching the assistant service. Please verify the agent is running.' }
      ]);
    } finally {
      setLoading(false);
      requestController.current = null;
    }
  };

  const stopThinking = () => {
    requestController.current?.abort();
  };

  return (
    <div style={{ position: 'fixed', bottom: 90, right: 20, zIndex: 1000 }}>
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        style={{
          padding: '12px 18px',
          borderRadius: '50px',
          background: '#e50914',
          color: '#fff',
          border: 'none',
          cursor: 'pointer',
          fontWeight: 'bold',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
        <ChatIcon size={17} />
        <span>Assistant</span>
      </button>

      {isOpen && (
        <div style={{
          position: 'absolute',
          bottom: 60,
          right: 0,
          width: 370,
          height: 'min(520px, calc(100vh - 180px))',
          maxHeight: 'calc(100vh - 180px)',
          background: '#1f2028',
          border: '1px solid #2e303a',
          borderRadius: 12,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
        }}>
          <div style={{
            padding: '10px 14px',
            background: '#17181f',
            borderBottom: '1px solid #2e303a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <BotIcon size={17} color="#06b6d4" />
              <div>
                <div style={{ color: '#fff', fontSize: 13, fontWeight: 700 }}>AI Shopping Assistant</div>
                <div style={{ color: '#4ade80', fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#4ade80', display: 'inline-block' }}></span>
                  Online · 24/7 Support
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                onClick={resetConversation}
                title="Start a new conversation thread"
                style={{
                  background: '#282a36',
                  border: '1px solid #383b47',
                  color: '#d1d5db',
                  borderRadius: 4,
                  padding: '4px 8px',
                  fontSize: 11,
                  cursor: 'pointer'
                }}
              >
                <RefreshIcon size={13} />
                <span>New Chat</span>
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close Assistant"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#9ca3af',
                  fontSize: 16,
                  cursor: 'pointer',
                  padding: '2px 6px'
                }}
              >
                <CloseIcon size={16} />
              </button>
            </div>
          </div>

          <div style={{
            flex: 1,
            minHeight: 0,
            padding: 12,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 10
          }}>
            {messages.length === 0 && (
              <div style={{ color: '#9ca3af', fontSize: 13, textAlign: 'center', margin: 'auto 0', padding: '16px' }}>
                Hi there! I'm your AI shopping assistant. Ask me to find products, check reviews, compare items, or explain return policies!
              </div>
            )}

            {messages.map((m, i) => (
              <div
                key={i} 
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  background: m.role === 'user' ? '#2563eb' : '#2e303a',
                  padding: '8px 12px',
                  borderRadius: 8,
                  color: '#fff',
                  fontSize: 13,
                  maxWidth: '85%',
                  whiteSpace: 'pre-wrap',
                  lineHeight: '1.45'
                }}>
                {m.content}

                {m.products && m.products.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                    {m.products.map(product => {
                      const isAdded = recentlyAddedId === product.id;
                      return (
                        <div
                          key={product.id}
                          style={{
                            display: 'flex',
                            gap: 8,
                            alignItems: 'center',
                            padding: 8,
                            background: isAdded ? 'rgba(34, 197, 94, 0.1)' : '#17181f',
                            border: isAdded ? '1px solid #22c55e' : '1px solid #454755',
                            borderRadius: 6,
                            transition: 'all 0.25s ease',
                            boxShadow: isAdded ? '0 0 14px rgba(34, 197, 94, 0.3)' : 'none',
                            position: 'relative'
                          }}>
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 4, background: '#13141a' }}
                          />
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ color: '#fff', fontWeight: 'bold', fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {product.name}
                            </div>
                            <div style={{ color: '#9ca3af', fontSize: 11 }}>
                              ${Number(product.price).toFixed(2)} · {product.stockQuantity} in stock
                            </div>
                          </div>
                          <div style={{ position: 'relative' }}>
                            {isAdded && (
                              <span
                                style={{
                                  position: 'absolute',
                                  top: -20,
                                  right: 0,
                                  color: '#4ade80',
                                  fontSize: 11,
                                  fontWeight: 800,
                                  animation: 'floatUpFade 1.2s ease-out forwards',
                                  pointerEvents: 'none',
                                  whiteSpace: 'nowrap',
                                  textShadow: '0 0 8px rgba(34, 197, 94, 0.9)'
                                }}
                              >
                                +1 Added!
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleManualAddToCart(product)}
                              style={{
                                background: isAdded ? '#22c55e' : '#2563eb',
                                color: isAdded ? '#051b11' : '#fff',
                                border: 'none',
                                borderRadius: 4,
                                padding: '5px 10px',
                                cursor: 'pointer',
                                fontSize: 11,
                                fontWeight: 700,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                                transform: isAdded ? 'scale(1.06)' : 'scale(1)',
                                boxShadow: isAdded ? '0 0 14px rgba(34, 197, 94, 0.6)' : 'none'
                              }}>
                              {isAdded ? (
                                <>
                                  <CheckIcon size={12} color="#051b11" strokeWidth={3} />
                                  <span>Added!</span>
                                </>
                              ) : (
                                'Add'
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* AI Assistant automatic Add-to-Cart Confirmation Card */}
                {m.action?.type === 'add_to_cart' && m.action.product && (
                  <div
                    style={{
                      marginTop: 10,
                      padding: '10px 12px',
                      background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.12), rgba(16, 185, 129, 0.05))',
                      border: '1px solid rgba(34, 197, 94, 0.45)',
                      borderRadius: 8,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3), 0 0 12px rgba(34, 197, 94, 0.2)',
                      animation: 'cartFeedbackSlideIn 0.35s ease-out'
                    }}
                  >
                    <div style={{ position: 'relative', width: 42, height: 42, flexShrink: 0 }}>
                      <img
                        src={m.action.product.imageUrl}
                        alt={m.action.product.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          borderRadius: 6,
                          background: '#13141a',
                          border: '1px solid rgba(34, 197, 94, 0.4)'
                        }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          bottom: -3,
                          right: -3,
                          width: 16,
                          height: 16,
                          borderRadius: '50%',
                          backgroundColor: '#22c55e',
                          color: '#051b11',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 0 6px #22c55e'
                        }}
                      >
                        <CheckIcon size={10} color="#051b11" strokeWidth={3} />
                      </div>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ color: '#4ade80', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5 }}>
                        <span>Item Added to Cart</span>
                        <span
                          style={{
                            backgroundColor: 'rgba(34, 197, 94, 0.25)',
                            color: '#86efac',
                            padding: '1px 5px',
                            borderRadius: 4,
                            fontSize: 10
                          }}
                        >
                          x{m.action.quantity || 1}
                        </span>
                      </div>
                      <div
                        style={{
                          color: '#fff',
                          fontWeight: 600,
                          fontSize: 12,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {m.action.product.name}
                      </div>
                      <div style={{ color: '#cbd5e1', fontSize: 11 }}>
                        ${Number(m.action.product.price).toFixed(2)}
                      </div>
                    </div>
                    <a
                      href="/cart"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        background: '#22c55e',
                        color: '#051b11',
                        textDecoration: 'none',
                        borderRadius: 5,
                        padding: '5px 9px',
                        fontSize: 11,
                        fontWeight: 700,
                        boxShadow: '0 2px 8px rgba(34, 197, 94, 0.35)',
                        whiteSpace: 'nowrap',
                        transition: 'transform 0.15s ease'
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.05)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
                    >
                      <CartIcon size={12} color="#051b11" />
                      <span>Cart &rarr;</span>
                    </a>
                  </div>
                )}

                {m.action?.type === 'human_handoff' && (
                  <div style={{ marginTop: 10 }}>
                    <a
                      href="/chat"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        background: '#06b6d4',
                        color: '#fff',
                        textDecoration: 'none',
                        borderRadius: 6,
                        padding: '6px 12px',
                        fontSize: 12,
                        fontWeight: 600,
                        boxShadow: '0 2px 8px rgba(6, 182, 212, 0.4)'
                      }}
                    >
                      <ChatIcon size={14} />
                      <span>Go to Live Support Chat →</span>
                    </a>
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div style={{ color: '#06b6d4', fontSize: 12, fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: 6 }}>
                <BotIcon size={14} color="#06b6d4" />
                <span>Thinking...</span>
              </div>
            )}

            {checkoutConfirmation !== null && !loading && (
              <button
                type="button"
                onClick={() => {
                  setCheckoutConfirmation(null);
                  void sendMessage(null, 'Confirm checkout');
                }}
                style={{
                  alignSelf: 'flex-start',
                  background: '#22c55e',
                  color: '#16171d',
                  border: 'none',
                  borderRadius: 6,
                  padding: '8px 14px',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: 13,
                  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.3)'
                }}
              >
                Confirm order (${Number(checkoutConfirmation).toFixed(2)})
              </button>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* In-Chat Cart Addition Feedback Toast Banner */}
          {cartFeedback && (
            <div
              key={cartFeedback.id}
              style={{
                margin: '8px 10px 4px 10px',
                padding: '8px 12px',
                backgroundColor: 'rgba(15, 28, 22, 0.96)',
                backdropFilter: 'blur(16px)',
                border: '1px solid #22c55e',
                borderRadius: '8px',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.6), 0 0 16px rgba(34, 197, 94, 0.3)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                animation: 'cartFeedbackSlideIn 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
                zIndex: 20
              }}
            >
              <div style={{ position: 'relative', width: 36, height: 36, flexShrink: 0 }}>
                <img
                  src={cartFeedback.product.imageUrl}
                  alt={cartFeedback.product.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    borderRadius: 6,
                    border: '1px solid rgba(34, 197, 94, 0.4)'
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    bottom: -3,
                    right: -3,
                    width: 15,
                    height: 15,
                    borderRadius: '50%',
                    backgroundColor: '#22c55e',
                    color: '#051b11',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 6px #22c55e'
                  }}
                >
                  <CheckIcon size={9} color="#051b11" strokeWidth={3} />
                </div>
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ color: '#4ade80', fontSize: 11, fontWeight: 700, letterSpacing: '0.04em' }}>
                    ✓ ADDED TO CART {cartFeedback.quantity > 1 ? `(+${cartFeedback.quantity})` : '(+1)'}
                  </span>
                </div>
                <div
                  style={{
                    color: '#ffffff',
                    fontSize: 12,
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {cartFeedback.product.name}
                </div>
                <div style={{ color: '#94a3b8', fontSize: 11 }}>
                  ${Number(cartFeedback.product.price).toFixed(2)}
                </div>
              </div>

              <a
                href="/cart"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '5px 9px',
                  backgroundColor: '#22c55e',
                  color: '#051b11',
                  borderRadius: 5,
                  fontSize: 11,
                  fontWeight: 700,
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.35)',
                  transition: 'transform 0.15s ease'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.05)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
              >
                <CartIcon size={12} color="#051b11" />
                <span>Cart &rarr;</span>
              </a>

              <button
                type="button"
                onClick={() => setCartFeedback(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#94a3b8',
                  fontSize: 14,
                  cursor: 'pointer',
                  padding: '2px',
                  display: 'flex',
                  alignItems: 'center'
                }}
                title="Dismiss"
                aria-label="Dismiss notification"
              >
                <CloseIcon size={12} />
              </button>
            </div>
          )}

          <style>{`
            @keyframes cartFeedbackSlideIn {
              0% {
                opacity: 0;
                transform: translateY(12px) scale(0.97);
              }
              100% {
                opacity: 1;
                transform: translateY(0) scale(1);
              }
            }

            @keyframes floatUpFade {
              0% {
                opacity: 1;
                transform: translateY(0);
              }
              100% {
                opacity: 0;
                transform: translateY(-22px);
              }
            }
          `}</style>

          <form onSubmit={sendMessage} style={{ display: 'flex', borderTop: '1px solid #2e303a', flexShrink: 0 }}>
            <input 
              value={input} 
              onChange={e => setInput(e.target.value)} 
              placeholder="Ask about products, orders, or policies..." 
              style={{
                flex: 1,
                minWidth: 0,
                background: '#13141a',
                color: '#fff',
                border: 'none',
                padding: '10px 12px',
                fontSize: 13,
                outline: 'none'
              }}
            />
            <button
              type={loading ? 'button' : 'submit'}
              onClick={loading ? stopThinking : undefined}
              style={{
                background: loading ? '#7f1d1d' : '#e50914',
                color: '#fff',
                border: 'none',
                padding: '0 16px',
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: 'bold'
              }}>
              {loading ? 'Stop' : 'Send'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

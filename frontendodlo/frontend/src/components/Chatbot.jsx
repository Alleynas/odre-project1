import { useState, useRef, useEffect } from 'react';
import { X, Send, MessageCircle, ShoppingBag } from 'lucide-react';
import { useAIChatbotRecommend } from '../api/internal';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

// Detect if text contains Arabic characters
const isArabic = (text) => {
  const arabicRegex = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
  return arabicRegex.test(text);
};

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { 
      type: 'ai', 
      text: "Hey there 👋! I'm Ozlem AI, your personal shopping buddy. Tell me what you're hunting for and I'll line up the best picks!",
      products: []
    }
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const debounceTimerRef = useRef(null);
  const lastRequestTimeRef = useRef(0);
  const { getChatbotRecommendations, loading } = useAIChatbotRecommend();

  // Image URL helper - consistent with other components
  const getImageUrl = (imagePath) => {
    if (!imagePath) return 'https://via.placeholder.com/64x64?text=No+Image';
    // Handle any external URLs
    if (imagePath.includes('http://') || imagePath.includes('https://')) return imagePath;
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath;
    return `http://localhost:8080${imagePath}`;
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    // Prevent too many requests - minimum 500ms between requests
    const now = Date.now();
    const timeSinceLastRequest = now - lastRequestTimeRef.current;
    if (timeSinceLastRequest < 500) {
      toast.error('Please wait a moment before sending another message 😊');
      return;
    }
    
    // Clear any pending debounce timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    
    const userMessage = input.trim();
    setInput('');
    lastRequestTimeRef.current = now;
    
    // Add user message
    setMessages(prev => [...prev, { 
      type: 'user', 
      text: userMessage,
      products: []
    }]);

    try {
      // Call AI recommendation API
      // Backend always returns 200 with a reply (even for errors, it's a friendly message)
      const response = await getChatbotRecommendations(userMessage);
      
      // Display the response - it could be a normal reply or a friendly error message
      setMessages(prev => [
        ...prev,
        { 
          type: 'ai', 
          text: response.reply || "Hey there 👋 I'm Ozlem AI, your personal shopping buddy. Tell me what you're hunting for and I'll bring the best picks.",
          products: response.products || []
        }
      ]);
    } catch (error) {
      console.error('Error getting recommendations:', error);
      // Network errors or other connection issues
      setMessages(prev => [...prev, { 
        type: 'ai', 
        text: 'Oops! I had trouble connecting. Let me try again in a moment! 😊',
        products: []
      }]);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-[9999]" style={{ zIndex: 9999 }}>
          <button
            onClick={() => setIsOpen(true)}
            className="w-20 h-20 bg-[#feefe7] rounded-full shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl overflow-hidden relative group"
            aria-label="Open AI Chatbot"
            style={{ zIndex: 9999 }}
          >
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#F37022] to-[#feefe7]">
              <MessageCircle className="w-10 h-10 text-white" />
            </div>
            <span className="absolute top-0 right-0 w-4 h-4 bg-green-400 rounded-full border-2 border-white animate-pulse"></span>
          </button>
        </div>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-lg shadow-2xl z-[9999] flex flex-col overflow-hidden border border-gray-200" style={{ zIndex: 9999 }}>
          {/* Header */}
          <div className="bg-gradient-to-r from-[#F37022] to-[#feefe7] p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-[#F37022]" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-sm">AI Shopping Assistant</h3>
                <p className="text-white text-xs flex items-center gap-1">
                  <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                  Online
                </p>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-white/20 p-1 rounded transition-colors"
              aria-label="Close chat"
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((msg, idx) => (
              <div key={idx} className="space-y-2">
                <div
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] px-4 py-2 rounded-lg ${
                      msg.type === 'user'
                        ? 'bg-[#F37022] text-white'
                        : 'bg-white text-gray-800 border border-gray-200 shadow-sm'
                    }`}
                    dir={isArabic(msg.text) ? 'rtl' : 'ltr'}
                  >
                    <p className={`text-sm whitespace-pre-wrap ${isArabic(msg.text) ? 'text-right' : 'text-left'}`}>
                      {msg.text}
                    </p>
                  </div>
                </div>

                {/* Product Recommendations */}
                {msg.products && msg.products.length > 0 && (
                  <div className="space-y-3 mt-3">
                    {msg.products.map((product, productIdx) => (
                      <Link
                        key={productIdx}
                        to={product.link}
                        onClick={() => setIsOpen(false)}
                        className="block bg-white border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow"
                      >
                        <div className="flex gap-3">
                          {product.image && (
                            <img
                              src={getImageUrl(product.image)}
                              alt={product.name}
                              className="w-16 h-16 object-cover rounded"
                              onError={(e) => {
                                e.target.src = 'https://via.placeholder.com/64x64?text=No+Image';
                              }}
                            />
                          )}
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-sm text-gray-800 truncate">
                              {product.name}
                            </h4>
                            <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                              {product.description}
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                              <span className="text-sm font-bold text-[#F37022]">
                                PKR {product.price?.toLocaleString() || 'N/A'}
                              </span>
                              {product.originalPrice && product.originalPrice > product.price && (
                                <span className="text-xs text-gray-500 line-through">
                                  PKR {product.originalPrice.toLocaleString()}
                                </span>
                              )}
                            </div>
                            <button className="mt-2 text-xs text-[#F37022] hover:underline font-medium">
                              View Product →
                            </button>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Loading Indicator */}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-lg px-4 py-2">
                  <div className="flex gap-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 bg-white border-t border-gray-200">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={isArabic(input) ? "اسأل عن المنتجات... (مثل: 'أسرة مخملية'، 'فساتين وردية')" : "Ask about products... (e.g., 'velvet beds', 'pink dresses')"}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#F37022] text-sm"
                dir={isArabic(input) ? 'rtl' : 'ltr'}
                disabled={loading}
              />
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                className="bg-[#F37022] text-white p-2 rounded-lg hover:bg-[#e55f1a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                aria-label="Send message"
              >
                <Send size={18} />
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2 text-center">
              Powered by AI • Ask about products, styles, colors, or materials
            </p>
          </div>
        </div>
      )}
    </>
  );
}


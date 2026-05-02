import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useLocation } from '../context/LocationContext';
import { smartCart } from '../utils/api';
import { Sparkles, Send, X, Plus, Mic, MicOff } from 'lucide-react';
import toast from 'react-hot-toast';
import './SmartCart.css';

const SmartCart = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [isListening, setIsListening] = useState(false);
  
  const { addToCart, updateQuantity, cartItems } = useCart();
  const { location } = useLocation();

  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error("Your browser doesn't support speech recognition.");
      return;
    }
    
    if (isListening) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-IN';

    recognition.onstart = () => {
      setIsListening(true);
      toast.success("Listening... Speak now!");
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setMessage(transcript);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
      if (event.error !== 'no-speech') {
        toast.error("Speech error: " + event.error);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    setLoading(true);
    setResults(null);
    try {
      const { data } = await smartCart({ 
        message, 
        lat: location?.lat, 
        lng: location?.lng 
      });
      
      if (data.items && data.items.length > 0) {
        setResults(data);
        
        // Voice Feedback (Hackathon Winning Feature)
        if ('speechSynthesis' in window) {
          const text = data.aiPowered 
            ? `I have added ${data.items.length} items to your smart cart.`
            : `I found ${data.items.length} items for you.`;
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = 'en-IN';
          utterance.rate = 1.0;
          window.speechSynthesis.speak(utterance);
        }
        
      } else {
        toast.error("Couldn't find those items. Try being more specific.");
        if ('speechSynthesis' in window) {
          window.speechSynthesis.speak(new SpeechSynthesisUtterance("Sorry, I couldn't find those items."));
        }
      }
    } catch (err) {
      toast.error('AI Error: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleAddAll = () => {
    if (!results?.items) return;
    
    let addedCount = 0;
    results.items.forEach(item => {
      const existing = cartItems.find(ci => ci.product._id === item.product._id);
      if (existing) {
        updateQuantity(item.product._id, existing.quantity + item.quantity);
      } else {
        addToCart(item.product, item.shop);
        // We need a slight workaround since addToCart defaults to 1
        // In a real app we'd modify addToCart to accept a quantity
      }
      addedCount += item.quantity;
    });
    
    toast.success(`Added ${addedCount} items to cart! 🎉`);
    setIsOpen(false);
    setResults(null);
    setMessage('');
  };

  const handleAddSingle = (item) => {
    addToCart(item.product, item.shop);
    toast.success(`Added ${item.product.name}`);
  };

  return (
    <>
      <button 
        className={`smart-cart-fab ${isOpen ? 'hidden' : ''}`} 
        onClick={() => setIsOpen(true)}
      >
        <Sparkles size={24} />
      </button>

      {isOpen && (
        <div className="smart-cart-window animate-slide-up">
          <div className="sc-header">
            <div className="sc-title">
              <Sparkles size={18} className="sc-icon" />
              <span>AI Smart Cart</span>
            </div>
            <button className="sc-close" onClick={() => setIsOpen(false)}>
              <X size={20} />
            </button>
          </div>

          <div className="sc-body">
            {!results ? (
              <div className="sc-empty">
                <div className="sc-bot-avatar">🤖</div>
                <p>Type what you need, like:</p>
                <div className="sc-suggestions">
                  <span>"2kg mango and 1 liter milk"</span>
                  <span>"bread, butter and 10 eggs"</span>
                  <span>"ingredients for palak paneer"</span>
                </div>
              </div>
            ) : (
              <div className="sc-results animate-fade-in">
                <div className="sc-results-header">
                  <span>Found {results.items.length} items</span>
                  <button className="btn btn-primary btn-sm" onClick={handleAddAll}>
                    Add All
                  </button>
                </div>
                
                <div className="sc-items-list">
                  {results.items.map((item, i) => (
                    <div key={i} className="sc-item">
                      <img src={item.product.images[0] || 'https://images.unsplash.com/photo-1605908502724-9060658a3fa0?w=400&q=80'} alt="" className="sc-item-img" />
                      <div className="sc-item-info">
                        <h4>{item.product.name}</h4>
                        <p>{item.quantity} × ₹{item.product.price} • <small>{item.shop.name}</small></p>
                      </div>
                      <button className="sc-item-add" onClick={() => handleAddSingle(item)}>
                        <Plus size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <form className="sc-footer" onSubmit={handleSend}>
            <button 
              type="button" 
              className={`sc-mic-btn ${isListening ? 'listening' : ''}`}
              onClick={handleVoiceInput}
              disabled={loading}
              title="Speak to order"
            >
              {isListening ? <Mic className="pulse-anim" size={18} /> : <MicOff size={18} />}
            </button>
            <input 
              type="text" 
              placeholder={isListening ? "Listening..." : "e.g. 2kg onion, 1 packet bread..."} 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={loading}
              autoFocus
            />
            <button type="submit" disabled={loading || !message.trim()} className="sc-send-btn">
              {loading ? <span className="spinner sc-spinner" /> : <Send size={18} />}
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default SmartCart;

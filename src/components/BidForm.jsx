import { useState } from "react";
import { socket } from "../socket/socket";

const BidForm = ({ auctionId, currentBid }) => {
  const [bidAmount, setBidAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const validateBid = (amount) => {
    const bid = Number(amount);
    if (!amount || isNaN(bid)) return "Please enter a valid number";
    if (bid <= currentBid) return `Bid must be higher than $${currentBid}`;
    if (bid <= 0) return "Bid must be positive";
    return null;
  };

  const handleBid = async (e) => {
    e.preventDefault();
    
    const validationError = validateBid(bidAmount);
    if (validationError) {
      setError(validationError);
      setTimeout(() => setError(""), 3000);
      return;
    }

    if (!socket.connected) {
      setError("Not connected to server. Please refresh.");
      setTimeout(() => setError(""), 3000);
      return;
    }

    setIsSubmitting(true);
    setError("");
    setSuccess("");

    socket.emit("placeBid", {
      auctionId,
      bid: Number(bidAmount),
    }, (response) => {
      console.log("Bid response:", response);
      setIsSubmitting(false);
      
      if (response && response.success === true) {
        setSuccess(response.message || "Bid placed successfully!");
        setBidAmount(""); 
        setTimeout(() => setSuccess(""), 3000);
      } else {
        const errorMessage = response?.error || "Failed to place bid";
        setError(errorMessage);
        setTimeout(() => setError(""), 3000);
      }
    });

    setTimeout(() => {
      setIsSubmitting(prev => {
        if (prev) {
          setTimeout(() => setError(""), 3000);
          return false;
        }
        return prev;
      });
    }, 5000);
  };

  return (
    <form onSubmit={handleBid} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', gap: '8px' }}>
        <input
          type="number"
          placeholder={`Min: $${currentBid + 1}`}
          value={bidAmount}
          onChange={(e) => {
            setBidAmount(e.target.value);
            setError("");
          }}
          min={currentBid + 1}
          step="1"
          disabled={isSubmitting}
          style={{
            flex: 1,
            border: error ? '1px solid #ef4444' : '1px solid #d1d5db',
            borderRadius: '8px',
            padding: '8px 12px',
            fontSize: '14px',
            outline: 'none',
            background: isSubmitting ? '#f3f4f6' : 'white',
            cursor: isSubmitting ? 'not-allowed' : 'text'
          }}
          onFocus={(e) => {
            if (!error) e.target.style.borderColor = '#3b82f6';
            e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = error ? '#ef4444' : '#d1d5db';
            e.target.style.boxShadow = 'none';
          }}
        />
        
        <button
          type="submit"
          disabled={isSubmitting || !socket.connected}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            fontWeight: '500',
            fontSize: '14px',
            border: 'none',
            cursor: (isSubmitting || !socket.connected) ? 'not-allowed' : 'pointer',
            background: (isSubmitting || !socket.connected) ? '#9ca3af' : '#2563eb',
            color: 'white',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => {
            if (!isSubmitting && socket.connected) {
              e.target.style.background = '#1d4ed8';
              e.target.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
            }
          }}
          onMouseLeave={(e) => {
            if (!isSubmitting && socket.connected) {
              e.target.style.background = '#2563eb';
              e.target.style.boxShadow = 'none';
            }
          }}
        >
          {isSubmitting ? 'Placing...' : 'Bid'}
        </button>
      </div>

      {error && (
        <p style={{ 
          fontSize: '12px', 
          color: '#dc2626', 
          background: '#fef2f2', 
          padding: '6px 8px', 
          borderRadius: '6px',
          margin: 0
        }}>
          {error}
        </p>
      )}

      {success && (
        <p style={{ 
          fontSize: '12px', 
          color: '#16a34a', 
          background: '#f0fdf4', 
          padding: '6px 8px', 
          borderRadius: '6px',
          margin: 0
        }}>
          ✓ {success}
        </p>
      )}

      {!socket.connected && (
        <p style={{ 
          fontSize: '12px', 
          color: '#ea580c', 
          background: '#fff7ed', 
          padding: '6px 8px', 
          borderRadius: '6px',
          margin: 0
        }}>
          Reconnecting to server...
        </p>
      )}
    </form>
  );
};

export default BidForm;

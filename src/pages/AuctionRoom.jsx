import { useEffect, useState } from "react";
import axios from "axios";
import AuctionCard from "../components/AuctionCard";
import BidForm from "../components/BidForm";
import { socket } from "../socket/socket";

const AuctionRoom = () => {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAuctions = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/auctions");
        setAuctions(res.data);
        setLoading(false);
        
        if (socket.connected) {
          res.data.forEach(auction => {
            socket.emit("joinAuction", auction._id);
          });
        }
      } catch (err) {
        setError("Failed to fetch auctions");
        setLoading(false);
        console.error("Error fetching auctions:", err);
      }
    };

    fetchAuctions();

    return () => {
      if (socket.connected) {
        auctions.forEach(auction => {
          socket.emit("leaveAuction", auction._id);
        });
      }
    };
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div style={{ 
          border: '4px solid #f3f4f6', 
          borderTop: '4px solid #2563eb',
          borderRadius: '50%',
          width: '48px',
          height: '48px',
          animation: 'spin 1s linear infinite'
        }}></div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', color: '#dc2626', padding: '24px' }}>
        <p>{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          style={{
            marginTop: '16px',
            background: '#2563eb',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '8px',
            border: 'none',
            cursor: 'pointer'
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f9fafb', padding: '32px 16px' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <h1 style={{ fontSize: '30px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>
            Live Auctions
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ 
              height: '12px', 
              width: '12px', 
              borderRadius: '50%', 
              background: socket.connected ? '#22c55e' : '#ef4444' 
            }}></div>
            <span style={{ fontSize: '14px', color: '#4b5563' }}>
              {socket.connected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>

        {auctions.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#6b7280', padding: '40px 0' }}>
            <p style={{ fontSize: '20px' }}>No auctions available</p>
            <p style={{ marginTop: '8px' }}>Check back later for new auctions</p>
          </div>
        ) : (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '24px'
          }}>
            {auctions.map((auction) => (
              <div 
                key={auction._id} 
                style={{
                  background: 'white',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'box-shadow 0.3s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
                }}
              >
                <AuctionCard auction={auction} />
                <div style={{ padding: '16px', marginTop: 'auto' }}>
                  <BidForm auctionId={auction._id} currentBid={auction.currentBid} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default AuctionRoom;

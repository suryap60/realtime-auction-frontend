import { useEffect, useState } from "react";
import { socket } from "../socket/socket";

const AuctionCard = ({ auction }) => {
  const [highestBid, setHighestBid] = useState(auction.currentBid);
  const [bidHistory, setBidHistory] = useState([]);
  const [highlight, setHighlight] = useState(false);

  useEffect(() => {
    if (socket.connected) {
      socket.emit("joinAuction", auction._id);
    }

    const handleBidUpdate = (data) => {
      if (data.auctionId === auction._id) {
        setHighestBid(data.bid);
        setBidHistory(prev => [{ amount: data.bid, time: new Date() }, ...prev].slice(0, 5));
        
        setHighlight(true);
        setTimeout(() => setHighlight(false), 1000);
      }
    };

    const handleBidError = (error) => {
      console.error("Bid error:", error);
      alert(error.message);
    };

    socket.on("bidUpdated", handleBidUpdate);
    socket.on("bidError", handleBidError);

    return () => {
      socket.off("bidUpdated", handleBidUpdate);
      socket.off("bidError", handleBidError);
      if (socket.connected) {
        socket.emit("leaveAuction", auction._id);
      }
    };
  }, [auction._id]);

  const increasePercentage = ((highestBid - auction.startingPrice) / auction.startingPrice * 100).toFixed(1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ position: 'relative', width: '100%', height: '192px', overflow: 'hidden' }}>
        <img
          src={auction.image || "https://picsum.photos/200"}
          alt={auction.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => {
            e.target.src = "https://picsum.photos/200";
          }}
        />
      </div>
      
      <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1f2937', marginBottom: '4px', margin: 0 }}>
          {auction.title}
        </h2>
        <p style={{ 
          color: '#4b5563', 
          fontSize: '14px', 
          marginBottom: '12px',
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          margin: '0 0 12px 0'
        }}>
          {auction.description}
        </p>
        
        <div style={{ marginTop: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px', marginBottom: '8px' }}>
            <span style={{ color: '#6b7280' }}>Starting Price:</span>
            <span style={{ fontWeight: '600', color: '#374151' }}>${auction.startingPrice}</span>
          </div>
          
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '8px',
            borderRadius: '8px',
            background: highlight ? '#dcfce7' : '#f9fafb',
            transform: highlight ? 'scale(1.05)' : 'scale(1)',
            transition: 'all 0.3s',
            marginBottom: '8px'
          }}>
            <span style={{ color: '#374151', fontWeight: '500', fontSize: '14px' }}>Current Bid:</span>
            <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#16a34a' }}>
              ${highestBid}
            </span>
          </div>
          
          {highestBid > auction.startingPrice && (
            <div style={{ fontSize: '12px', color: '#16a34a', fontWeight: '500' }}>
              ↑ {increasePercentage}% increase
            </div>
          )}
        </div>

        {bidHistory.length > 0 && (
          <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #e5e7eb' }}>
            <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px', fontWeight: '500', margin: '0 0 8px 0' }}>
              Recent bids:
            </p>
            <div>
              {bidHistory.map((bid, index) => (
                <div key={index} style={{ fontSize: '12px', display: 'flex', justifyContent: 'space-between', color: '#4b5563', marginBottom: '4px' }}>
                  <span style={{ fontWeight: '500' }}>${bid.amount}</span>
                  <span style={{ color: '#9ca3af' }}>
                    {new Date(bid.time).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuctionCard;

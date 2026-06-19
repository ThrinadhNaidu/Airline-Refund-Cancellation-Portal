import React, { useState, useEffect } from "react";

const AdminDashboard = () => {
  const [cancelledBookings, setCancelledBookings] = useState([]);
  const [adminMessages, setAdminMessages] = useState({});

  // 1. Gather all cancelled bookings across ALL users from localStorage
  useEffect(() => {
    const records = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("bookings_")) {
        const userId = key.replace("bookings_", "");
        const userFlights = JSON.parse(localStorage.getItem(key)) || [];
        
        userFlights.forEach((flight, index) => {
          if (flight.status === "Cancelled") {
            records.push({
              ...flight,
              userId,
              originalIndex: index, // Track position to update specific row later
            });
          }
        });
      }
    }
    setCancelledBookings(records);

    // Load any existing admin messages sent out
    const savedMessages = localStorage.getItem("admin_notifications");
    if (savedMessages) {
      setAdminMessages(JSON.parse(savedMessages));
    }
  }, []);

  // 2. Handle the administrative "Next Step" action updates
  const updateRefundStep = (userId, originalIndex, currentStep) => {
    const key = `bookings_${userId}`;
    const userFlights = JSON.parse(localStorage.getItem(key)) || [];
    
    // Progressing the refund step dynamically inside the object
    userFlights[originalIndex].refundStep = currentStep;
    localStorage.setItem(key, JSON.stringify(userFlights));

    // Refresh dashboard UI state matching updates
    setCancelledBookings(prev => prev.map(item => 
      (item.userId === userId && item.originalIndex === originalIndex) 
        ? { ...item, refundStep: currentStep } 
        : item
    ));
    alert(`Status advanced to: ${currentStep}`);
  };

  // 3. Handle saving custom broadcast messages back to specific user streams
  const sendMessageToUser = (userId, originalIndex) => {
    const messageKey = `${userId}_${originalIndex}`;
    const textToSend = adminMessages[messageKey] || "";

    if (!textToSend.trim()) {
      alert("Please type a message before sending.");
      return;
    }

    const currentNotifications = JSON.parse(localStorage.getItem("admin_notifications")) || {};
    currentNotifications[messageKey] = textToSend;
    localStorage.setItem("admin_notifications", JSON.stringify(currentNotifications));
    
    alert(`Notification dispatched to User ${userId}!`);
  };

  const handleTextChange = (messageKey, val) => {
    setAdminMessages(prev => ({ ...prev, [messageKey]: val }));
  };

  return (
    <div className="page-container admin-dashboard">
      <h1>Admin Command Center</h1>
      <p className="admin-subtitle">Real-Time Cancellation, Refund Actions & Passenger Support Logs</p>

      {cancelledBookings.length === 0 ? (
        <p className="no-records">No cancellation requests logs found across user databases.</p>
      ) : (
        <div className="admin-grid">
          {cancelledBookings.map((record, idx) => {
            const msgKey = `${record.userId}_${record.originalIndex}`;
            return (
              <div key={idx} className="admin-card">
                <div className="card-header">
                  <h3>{record.airline}</h3>
                  <span className="user-badge">User: {record.userId}</span>
                </div>
                
                <p><strong>Passenger:</strong> {record.passengerName || "Guest"}</p>
                <p><strong>Route:</strong> {record.from} → {record.to}</p>
                <p><strong>Seat Assigned:</strong> {record.seat} | <strong>Price Paid:</strong> ₹{record.price}</p>
                
                <hr className="divider" />
                
                {/* Administrative Workflow Milestone Step Actions */}
                <div className="admin-actions">
                  <h4>Workflow Milestone Tracking:</h4>
                  <div className="action-buttons-group">
                    <button 
                      className={`step-btn ${record.refundStep === "Verified" ? "active" : ""}`}
                      onClick={() => updateRefundStep(record.userId, record.originalIndex, "Verified")}
                    >
                      Verify Cancel
                    </button>
                    <button 
                      className={`step-btn ${record.refundStep === "Processing" ? "active" : ""}`}
                      onClick={() => updateRefundStep(record.userId, record.originalIndex, "Processing")}
                    >
                      Process Bank
                    </button>
                    <button 
                      className={`step-btn ${record.refundStep === "Refunded" ? "active" : ""}`}
                      onClick={() => updateRefundStep(record.userId, record.originalIndex, "Refunded")}
                    >
                      Complete Refund
                    </button>
                  </div>
                  <p className="current-step-display">
                    Current Milestone: <span>{record.refundStep || "Awaiting Verification"}</span>
                  </p>
                </div>

                <hr className="divider" />

                {/* Direct Communications Input */}
                <div className="admin-messaging">
                  <h4>Send Passenger Dispatch Notification:</h4>
                  <textarea
                    placeholder="Type customized flight status or payment updates to passenger..."
                    value={adminMessages[msgKey] || ""}
                    onChange={(e) => handleTextChange(msgKey, e.target.value)}
                  />
                  <button className="send-msg-btn" onClick={() => sendMessageToUser(record.userId, record.originalIndex)}>
                    Dispatch Message
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
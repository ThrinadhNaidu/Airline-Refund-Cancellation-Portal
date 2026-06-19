import React, { useEffect, useState } from "react";

const BookingCard = ({
  booking,
  index,
  bookings,
  setBookings
}) => {
  const [adminMessage, setAdminMessage] = useState("");
  const currentUserId = localStorage.getItem("user");

  useEffect(() => {
    // Look up if admin dispatched an update for this specific flight listing indices
    const savedNotifications = JSON.parse(localStorage.getItem("admin_notifications")) || {};
    const msgKey = `${currentUserId}_${index}`;
    if (savedNotifications[msgKey]) {
      setAdminMessage(savedNotifications[msgKey]);
    }
  }, [index, currentUserId]);

  const cancelBooking = () => {
    const updatedBookings = [...bookings];
    updatedBookings[index].status = "Cancelled";
    updatedBookings[index].refundStep = "Awaiting Verification"; // Set initial milestone step

    setBookings(updatedBookings);

    localStorage.setItem(
      `bookings_${currentUserId}`,
      JSON.stringify(updatedBookings)
    );
  };

  return (
    <div className="booking-card">
      <h3>{booking.airline}</h3>
      <p>Passenger Name: {booking.passengerName || "Guest User"}</p>
      <p>{booking.from} → {booking.to}</p>
      <p>Passenger Seat: {booking.seat}</p>
      <p>Boarding Time: {booking.boarding}</p>
      <p>Arrival Time: {booking.arrival}</p>
      <p>
        Status:
        <span className={booking.status === "Cancelled" ? "cancelled" : "booked"}>
          {" "} {booking.status}
        </span>
      </p>

      {booking.status !== "Cancelled" && (
        <button onClick={cancelBooking}>Cancel Booking</button>
      )}

      {booking.status === "Cancelled" && (
        <div className="user-refund-status-box">
          <p className="refund-text">Refund Track Step: <strong>{booking.refundStep || "Awaiting Verification"}</strong></p>
          
          {/* Display direct admin communication updates if they exist */}
          {adminMessage && (
            <div className="admin-alert-note">
              <span>📩 Support Update:</span>
              <p>"{adminMessage}"</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default BookingCard;
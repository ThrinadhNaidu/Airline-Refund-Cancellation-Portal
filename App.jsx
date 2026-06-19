import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import LoginModal from "./components/LoginModal";
import AdminDashboard from "./pages/AdminDashboard"; // Import the new admin page

function App() {
  const [user, setUser] = useState(localStorage.getItem("user") || "");
  const [currentPage, setCurrentPage] = useState("home");
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [bookings, setBookings] = useState([]);

  const isAdmin = user === "0000000000"; // Define admin condition (10-digit ID)

  useEffect(() => {
    if (user && !isAdmin) {
      const userBookings = localStorage.getItem(`bookings_${user}`);
      setBookings(userBookings ? JSON.parse(userBookings) : []);
    } else {
      setBookings([]);
    }
  }, [user, isAdmin]);

  const renderPage = () => {
    // If an admin logs in, default them to the Admin Dashboard
    if (isAdmin) {
      return <AdminDashboard />;
    }

    switch (currentPage) {
      case "about":
        return <About />;
      case "contact":
        return <Contact />;
      case "home":
      default:
        return (
          <Home
            openLogin={() => setIsLoginOpen(true)}
            user={user}
            bookings={bookings}
            setBookings={setBookings}
          />
        );
    }
  };

  return (
    <div className="app-container">
      <Navbar 
        user={isAdmin ? "Admin (Control Panel)" : user} 
        setCurrentPage={setCurrentPage} 
        setUser={setUser} 
      />
      
      <main className="main-content">
        {renderPage()}
      </main>

      {isLoginOpen && (
        <LoginModal 
          setUser={setUser} 
          closeModal={() => setIsLoginOpen(false)} 
        />
      )}
    </div>
  );
}

export default App;
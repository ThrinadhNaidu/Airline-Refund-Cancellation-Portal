import React, { useState } from "react";

const LoginModal = ({ setUser, closeModal }) => {
  const [authMode, setAuthMode] = useState("signin"); // Options: "signin", "signup", "admin"
  const [username, setUsername] = useState("");       // User ID or Admin ID
  const [password, setPassword] = useState("");       // Password string
  const [fullName, setFullName] = useState("");       // Profile registration: Name
  const [mobile, setMobile] = useState("");         // Profile registration: Mobile Number
  const [error, setError] = useState("");

  const handleAction = () => {
    setError("");

    // --- ADMIN LOGIN LOGIC ---
    if (authMode === "admin") {
      if (username === "0000000000" && password === "admin123") {
        localStorage.setItem("user", "0000000000");
        setUser("0000000000");
        closeModal();
      } else {
        setError("Invalid Admin ID or Security Password credential.");
      }
      return;
    }

    // --- USER LOGIC (SIGN IN / SIGN UP) ---
    // 1. Validation: Username must be exactly 10 digits
    const usernameRegex = /^\d{10}$/;
    if (!usernameRegex.test(username)) {
      setError("Username ID must be exactly a 10-digit number.");
      return;
    }

    // 2. Validation: Password must be at least 6 characters
    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (authMode === "signup") {
      // 3. Registration Validation
      if (!fullName.trim()) {
        setError("Please enter your Full Name.");
        return;
      }
      const mobileRegex = /^\d{10}$/;
      if (!mobileRegex.test(mobile)) {
        setError("Please enter a valid 10-digit Mobile Number.");
        return;
      }

      // Save user account data & profile details locally
      const userData = { username, fullName, mobile, password };
      localStorage.setItem(`user_profile_${username}`, JSON.stringify(userData));
      localStorage.setItem("user", username);
      setUser(username);
      closeModal();
    } else {
      // 4. Sign In Logic
      const storedProfile = localStorage.getItem(`user_profile_${username}`);
      
      if (!storedProfile) {
        setError("Account registration records not found. Switch to Register mode.");
        return;
      }

      const parsedProfile = JSON.parse(storedProfile);
      if (parsedProfile.password !== password) {
        setError("Incorrect password credential. Try again.");
        return;
      }

      localStorage.setItem("user", username);
      setUser(username);
      closeModal();
    }
  };

  return (
    <div className="modal-overlay">
      <div className="login-modal">
        <h2>
          {authMode === "admin" && "Admin Control Access"}
          {authMode === "signup" && "Create Passenger Account"}
          {authMode === "signin" && "Welcome Back"}
        </h2>
        
        <p className="modal-subtitle">
          {authMode === "admin" && "Enter corporate terminal access keys to manage refunds."}
          {authMode === "signup" && "Provide your details to register your profile layout."}
          {authMode === "signin" && "Sign in using your 10-digit ID and account password."}
        </p>

        {error && <div className="error-message-box">❌ {error}</div>}

        {/* Dynamic Field Label Setup */}
        <input
          type="text"
          placeholder={authMode === "admin" ? "Enter Admin System ID" : "Enter 10-Digit Username ID"}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        {authMode === "signup" && (
          <>
            <input
              type="text"
              placeholder="Enter Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <input
              type="text"
              placeholder="Enter 10-Digit Mobile Number"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
            />
          </>
        )}

        <input
          type="password"
          placeholder="Enter Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button onClick={handleAction}>
          {authMode === "admin" && "Access Dashboard"}
          {authMode === "signup" && "Register Account"}
          {authMode === "signin" && "Sign In"}
        </button>

        {/* Universal Links Controls Block */}
        <div className="toggle-auth-mode">
          {authMode === "signin" && (
            <>
              <p>New to SkyLens? <span onClick={() => { setAuthMode("signup"); setError(""); }}>Register/Sign Up here</span></p>
              <p className="admin-link-row">System Operator? <span onClick={() => { setAuthMode("admin"); setUsername(""); setPassword(""); setError(""); }}>Admin Sign In</span></p>
            </>
          )}

          {authMode === "signup" && (
            <>
              <p>Already have an account? <span onClick={() => { setAuthMode("signin"); setError(""); }}>Sign In here</span></p>
              <p className="admin-link-row">System Operator? <span onClick={() => { setAuthMode("admin"); setUsername(""); setPassword(""); setError(""); }}>Admin Sign In</span></p>
            </>
          )}

          {authMode === "admin" && (
            <p>Back to Passenger Portals? <span onClick={() => { setAuthMode("signin"); setUsername(""); setPassword(""); setError(""); }}>User Sign In</span></p>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginModal;
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

function Signup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    full_name: "",
    mobile: "",
    dob: "",
    email: "",
    gender: "",
    course: "",
    address: "",
    password: "",
    confirm_password: "",
    terms: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let val = type === "checkbox" ? checked : value;
    
    if (typeof val === "string" && val.length > 0) {
      if (type !== "password" && name !== "mobile" && type !== "radio" && type !== "checkbox") {
        val = val.charAt(0).toUpperCase() + val.slice(1);
      }
    }

    setFormData({
      ...formData,
      [name]: val,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    // Password validation: at least 8 characters, one uppercase, one lowercase, one number, one special character
    const password = formData.password;
    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long!");
      return;
    }
    if (!/[A-Z]/.test(password)) {
      setErrorMessage("Password must contain at least one uppercase letter!");
      return;
    }
    if (!/[a-z]/.test(password)) {
      setErrorMessage("Password must contain at least one lowercase letter!");
      return;
    }
    if (!/[0-9]/.test(password)) {
      setErrorMessage("Password must contain at least one number!");
      return;
    }
    if (!/[^A-Za-z0-9]/.test(password)) {
      setErrorMessage("Password must contain at least one special character!");
      return;
    }

    if (password !== formData.confirm_password) {
      setErrorMessage("Passwords do not match!");
      return;
    }

    if (!formData.terms) {
      setErrorMessage("You must accept the Terms & Conditions!");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: formData.full_name,
          mobile: formData.mobile,
          dob: formData.dob,
          email: formData.email,
          gender: formData.gender,
          course: formData.course,
          address: formData.address,
          password: formData.password
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Signup failed. Please try again.");
      }

      setSuccessMessage("Registration successful! Redirecting to login...");
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const passwordVal = formData.password;
  const isPasswordEmpty = passwordVal === "";
  const validations = {
    length: passwordVal.length >= 8,
    hasUppercase: /[A-Z]/.test(passwordVal),
    hasLowercase: /[a-z]/.test(passwordVal),
    hasNumber: /[0-9]/.test(passwordVal),
    hasSpecial: /[^A-Za-z0-9]/.test(passwordVal),
  };

  const getReqClass = (isMet) => {
    if (isPasswordEmpty) return "empty";
    return isMet ? "met" : "unmet";
  };

  const getReqIcon = (isMet) => {
    if (isPasswordEmpty) return "○";
    return isMet ? "✓" : "✗";
  };

  return (
    <div className="app-container">
      <div className="glass-card" style={{ maxWidth: "600px" }}>
        <h2 className="card-title">Institute Signup Form</h2>
        <div className="text-center" style={{ marginBottom: "25px", color: "var(--text-secondary)" }}>
          Register a new student account
        </div>

        {errorMessage && (
          <div className="alert-error">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="alert-success">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="reg-name">Full Name</label>
            <input
              id="reg-name"
              type="text"
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              placeholder="Enter Full Name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-mobile">Mobile Number</label>
            <input
              id="reg-mobile"
              type="text"
              name="mobile"
              value={formData.mobile}
              onChange={handleChange}
              placeholder="Enter Mobile Number"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-dob">Date of Birth</label>
            <input
              id="reg-dob"
              type="date"
              name="dob"
              value={formData.dob}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-email">Email ID</label>
            <input
              id="reg-email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter Email"
              required
            />
          </div>

          <div className="form-group">
            <label>Gender</label>
            <div className="gender-container">
              <label className="gender-option">
                <input
                  type="radio"
                  name="gender"
                  value="Male"
                  checked={formData.gender === "Male"}
                  onChange={handleChange}
                  required
                />
                Male
              </label>
              <label className="gender-option">
                <input
                  type="radio"
                  name="gender"
                  value="Female"
                  checked={formData.gender === "Female"}
                  onChange={handleChange}
                  required
                />
                Female
              </label>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="reg-course">Course</label>
            <select
              id="reg-course"
              name="course"
              value={formData.course}
              onChange={handleChange}
              required
            >
              <option value="">Select Course</option>
              <option value="B.Tech">B.Tech</option>
              <option value="BCA">BCA</option>
              <option value="MCA">MCA</option>
              <option value="MBA">MBA</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="reg-address">Address</label>
            <textarea
              id="reg-address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter Address"
              rows="3"
              required
            ></textarea>
          </div>

          <div className="form-group">
            <label htmlFor="reg-password">Password</label>
            <div className="password-input-container">
              <input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter Password"
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                    <path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                    <line x1="2" y1="2" x2="22" y2="22" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
            <div className="password-requirements">
              <div className={`requirement-item ${getReqClass(validations.length)}`}>
                <span className="req-icon">{getReqIcon(validations.length)}</span>
                <span>At least 8 characters</span>
              </div>
              <div className={`requirement-item ${getReqClass(validations.hasUppercase)}`}>
                <span className="req-icon">{getReqIcon(validations.hasUppercase)}</span>
                <span>One uppercase letter (A-Z)</span>
              </div>
              <div className={`requirement-item ${getReqClass(validations.hasLowercase)}`}>
                <span className="req-icon">{getReqIcon(validations.hasLowercase)}</span>
                <span>One lowercase letter (a-z)</span>
              </div>
              <div className={`requirement-item ${getReqClass(validations.hasNumber)}`}>
                <span className="req-icon">{getReqIcon(validations.hasNumber)}</span>
                <span>One number (0-9)</span>
              </div>
              <div className={`requirement-item ${getReqClass(validations.hasSpecial)}`}>
                <span className="req-icon">{getReqIcon(validations.hasSpecial)}</span>
                <span>One special character</span>
              </div>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="reg-confirm-password">Confirm Password</label>
            <div className="password-input-container">
              <input
                id="reg-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                name="confirm_password"
                value={formData.confirm_password}
                onChange={handleChange}
                placeholder="Confirm Password"
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              >
                {showConfirmPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                    <path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                    <line x1="2" y1="2" x2="22" y2="22" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <label className="checkbox-container">
            <input
              type="checkbox"
              name="terms"
              checked={formData.terms}
              onChange={handleChange}
              required
            />
            <span>I accept Terms & Conditions</span>
          </label>

          <button 
            type="submit" 
            className="btn-primary"
            disabled={isLoading}
            id="signup-btn"
          >
            {isLoading ? "Registering..." : "Signup"}
          </button>
          
          <div className="auth-footer">
            Already have an account? <Link to="/login" className="auth-link">Login</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Signup;
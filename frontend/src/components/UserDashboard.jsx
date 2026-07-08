import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function UserDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [editData, setEditData] = useState({
    full_name: "",
    mobile: "",
    dob: "",
    email: "",
    gender: "",
    course: "",
    address: ""
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const role = localStorage.getItem("userRole");
    const storedUser = localStorage.getItem("currentUser");
    
    if (!storedUser || role !== "user") {
      localStorage.clear();
      navigate("/login");
      return;
    }
    
    const parsedUser = JSON.parse(storedUser);
    setUser(parsedUser);
    setEditData({
      full_name: parsedUser.full_name || "",
      mobile: parsedUser.mobile || "",
      dob: parsedUser.dob || "",
      email: parsedUser.email || "",
      gender: parsedUser.gender || "",
      course: parsedUser.course || "",
      address: parsedUser.address || ""
    });
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const handleEditChange = (e) => {
    setEditData({
      ...editData,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setIsLoading(true);

    try {
      const response = await fetch(`http://127.0.0.1:5000/users/${user.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(editData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to update profile.");
      }

      // Update state and storage
      const updatedUser = { ...user, ...editData };
      setUser(updatedUser);
      localStorage.setItem("currentUser", JSON.stringify(updatedUser));
      setSuccessMessage("Profile updated successfully!");
      
      setTimeout(() => {
        setIsEditModalOpen(false);
        setSuccessMessage("");
      }, 1500);
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setErrorMessage("");
    setIsLoading(true);

    try {
      const response = await fetch(`http://127.0.0.1:5000/users/${user.id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to delete account.");
      }

      localStorage.clear();
      alert("Your account has been deleted successfully.");
      navigate("/login");
    } catch (err) {
      setErrorMessage(err.message);
      setIsDeleteConfirmOpen(false);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="text-center" style={{ marginTop: "100px" }}>
        Loading Profile...
      </div>
    );
  }

  return (
    <div>
      {/* Navigation Header */}
      <header className="glass-header">
        <h1 className="brand-title">Institute Portal</h1>
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <span className="user-tag" id="user-display-email">Student: {user.email}</span>
          <button 
            onClick={handleLogout} 
            className="btn-outline btn-sm"
            style={{ width: "auto" }}
            id="logout-btn"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="app-container">
        <div className="glass-card glass-card-large" style={{ marginTop: "20px" }}>
          <div className="flex-between mb-20" style={{ borderBottom: "1px solid var(--border-card)", paddingBottom: "15px" }}>
            <h2 className="brand-title" style={{ fontSize: "1.8rem", margin: 0 }}>My Registration Profile</h2>
            <span className={`status-badge ${user.status}`}>
              {user.status || "pending"}
            </span>
          </div>

          <div className="profile-grid">
            <div className="info-item">
              <div className="info-label">Full Name</div>
              <div className="info-value" id="profile-name">{user.full_name}</div>
            </div>

            <div className="info-item">
              <div className="info-label">Mobile Number</div>
              <div className="info-value" id="profile-mobile">{user.mobile}</div>
            </div>

            <div className="info-item">
              <div className="info-label">Date of Birth</div>
              <div className="info-value" id="profile-dob">{user.dob}</div>
            </div>

            <div className="info-item">
              <div className="info-label">Email Address</div>
              <div className="info-value" id="profile-email">{user.email}</div>
            </div>

            <div className="info-item">
              <div className="info-label">Gender</div>
              <div className="info-value" id="profile-gender">{user.gender}</div>
            </div>

            <div className="info-item">
              <div className="info-label">Course Applied</div>
              <div className="info-value" id="profile-course">{user.course}</div>
            </div>

            <div className="info-item" style={{ gridColumn: "span 2" }}>
              <div className="info-label">Address</div>
              <div className="info-value" id="profile-address">{user.address}</div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "15px", flexWrap: "wrap" }}>
            <button 
              onClick={() => setIsEditModalOpen(true)} 
              className="btn-primary"
              style={{ width: "auto" }}
              id="edit-profile-btn"
            >
              Edit Account Details
            </button>
          </div>

          <div className="danger-zone">
            <h3 style={{ color: "var(--danger)", fontSize: "1.2rem", marginTop: 0, marginBottom: "10px" }}>Danger Zone</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "15px" }}>
              Once you delete your account, there is no going back. Please be certain.
            </p>
            <button 
              onClick={() => setIsDeleteConfirmOpen(true)} 
              className="btn-danger"
              style={{ width: "auto" }}
              id="delete-account-btn"
            >
              Delete Account
            </button>
          </div>
        </div>
      </main>

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="card-title" style={{ fontSize: "1.5rem" }}>Edit Profile Details</h3>
            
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

            <form onSubmit={handleUpdateProfile}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="full_name"
                  value={editData.full_name}
                  onChange={handleEditChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Mobile Number</label>
                <input
                  type="text"
                  name="mobile"
                  value={editData.mobile}
                  onChange={handleEditChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Date of Birth</label>
                <input
                  type="date"
                  name="dob"
                  value={editData.dob}
                  onChange={handleEditChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email ID</label>
                <input
                  type="email"
                  name="email"
                  value={editData.email}
                  onChange={handleEditChange}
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
                      checked={editData.gender === "Male"}
                      onChange={handleEditChange}
                    />
                    Male
                  </label>
                  <label className="gender-option">
                    <input
                      type="radio"
                      name="gender"
                      value="Female"
                      checked={editData.gender === "Female"}
                      onChange={handleEditChange}
                    />
                    Female
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label>Course</label>
                <select
                  name="course"
                  value={editData.course}
                  onChange={handleEditChange}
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
                <label>Address</label>
                <textarea
                  name="address"
                  value={editData.address}
                  onChange={handleEditChange}
                  rows="3"
                  required
                ></textarea>
              </div>

              <div className="modal-actions">
                <button 
                  type="button" 
                  onClick={() => setIsEditModalOpen(false)} 
                  className="btn-outline"
                  id="cancel-edit-btn"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn-primary" 
                  disabled={isLoading}
                  id="save-profile-btn"
                >
                  {isLoading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteConfirmOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "400px", textAlign: "center" }}>
            <h3 style={{ color: "var(--danger)", fontSize: "1.4rem", marginTop: 0, marginBottom: "15px" }}>Delete Account?</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: "1.5", marginBottom: "25px" }}>
              Are you absolutely sure you want to delete your account? This action is permanent and cannot be undone.
            </p>
            <div className="modal-actions" style={{ justifyContent: "center" }}>
              <button 
                type="button" 
                onClick={() => setIsDeleteConfirmOpen(false)} 
                className="btn-outline"
                id="cancel-delete-btn"
              >
                No, Keep Account
              </button>
              <button 
                type="button" 
                onClick={handleDeleteAccount} 
                className="btn-danger" 
                disabled={isLoading}
                id="confirm-delete-btn"
              >
                {isLoading ? "Deleting..." : "Yes, Delete Account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserDashboard;

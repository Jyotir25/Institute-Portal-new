import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all, pending, approved, rejected
  const [stats, setStats] = useState({ total: 0, approved: 0, pending: 0, rejected: 0 });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  
  // Edit modal states
  const [editingUser, setEditingUser] = useState(null);
  const [editFormData, setEditFormData] = useState({
    full_name: "",
    mobile: "",
    dob: "",
    email: "",
    gender: "",
    course: "",
    address: ""
  });
  const [editError, setEditError] = useState("");
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Delete modal state
  const [deletingUserId, setDeletingUserId] = useState(null);

  // Check auth and fetch users
  useEffect(() => {
    const role = localStorage.getItem("userRole");
    const adminUser = localStorage.getItem("currentUser");
    
    if (!adminUser || role !== "admin") {
      localStorage.clear();
      navigate("/login");
      return;
    }

    fetchUsers();
  }, [navigate]);

  // Compute metrics whenever the users list changes
  useEffect(() => {
    const total = users.length;
    const approved = users.filter(u => u.status === "approved").length;
    const pending = users.filter(u => u.status === "pending" || !u.status).length;
    const rejected = users.filter(u => u.status === "rejected").length;
    setStats({ total, approved, pending, rejected });

    filterAndSearch(users, searchQuery, statusFilter);
  }, [users, searchQuery, statusFilter]);

  const fetchUsers = async () => {
    setIsLoading(true);
    setErrorMessage("");
    try {
      const response = await fetch("http://127.0.0.1:5000/admin/users");
      if (!response.ok) {
        throw new Error("Failed to fetch users list.");
      }
      const data = await response.json();
      setUsers(data);
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const filterAndSearch = (allUsers, query, filter) => {
    let result = [...allUsers];
    
    // Apply search query
    if (query.trim() !== "") {
      const q = query.toLowerCase();
      result = result.filter(
        user => 
          user.full_name?.toLowerCase().includes(q) ||
          user.email?.toLowerCase().includes(q) ||
          user.course?.toLowerCase().includes(q) ||
          user.mobile?.includes(q)
      );
    }

    // Apply status filter
    if (filter !== "all") {
      result = result.filter(user => {
        const uStatus = user.status || "pending";
        return uStatus === filter;
      });
    }

    setFilteredUsers(result);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const handleStatusUpdate = async (userId, newStatus) => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/admin/users/${userId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) {
        throw new Error("Failed to update status.");
      }

      // Update locally
      setUsers(prevUsers => 
        prevUsers.map(user => 
          user.id === userId ? { ...user, status: newStatus } : user
        )
      );
    } catch (err) {
      alert(err.message);
    }
  };

  // Open edit modal
  const openEditModal = (user) => {
    setEditingUser(user);
    setEditFormData({
      full_name: user.full_name || "",
      mobile: user.mobile || "",
      dob: user.dob || "",
      email: user.email || "",
      gender: user.gender || "",
      course: user.course || "",
      address: user.address || ""
    });
    setEditError("");
  };

  const handleEditChange = (e) => {
    setEditFormData({
      ...editFormData,
      [e.target.name]: e.target.value
    });
  };

  // Save admin edits
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setEditError("");
    setIsSavingEdit(true);

    try {
      const response = await fetch(`http://127.0.0.1:5000/admin/users/${editingUser.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(editFormData)
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || "Failed to update user.");
      }

      // Update local state
      setUsers(prevUsers => 
        prevUsers.map(user => 
          user.id === editingUser.id ? { ...user, ...editFormData } : user
        )
      );
      setEditingUser(null);
    } catch (err) {
      setEditError(err.message);
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Delete user
  const handleDeleteUser = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/admin/users/${deletingUserId}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Failed to delete user.");
      }

      setUsers(prevUsers => prevUsers.filter(user => user.id !== deletingUserId));
      setDeletingUserId(null);
    } catch (err) {
      alert(err.message);
      setDeletingUserId(null);
    }
  };

  return (
    <div>
      {/* Navigation Header */}
      <header className="glass-header">
        <h1 className="brand-title">Admin Dashboard</h1>
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <span className="user-tag" style={{ color: "var(--warning-hover)" }}>ROLE: Administrator</span>
          <button 
            onClick={handleLogout} 
            className="btn-outline btn-sm"
            style={{ width: "auto" }}
            id="admin-logout-btn"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="app-container">
        {/* Statistics Cards */}
        <section className="stats-grid">
          <div className="stat-card total" id="stat-total-card">
            <span className="stat-label">Total Registrations</span>
            <span className="stat-value" id="stat-total">{stats.total}</span>
          </div>
          <div className="stat-card approved" id="stat-approved-card">
            <span className="stat-label">Approved Students</span>
            <span className="stat-value" id="stat-approved">{stats.approved}</span>
          </div>
          <div className="stat-card pending" id="stat-pending-card">
            <span className="stat-label">Pending Reviews</span>
            <span className="stat-value" id="stat-pending">{stats.pending}</span>
          </div>
          <div className="stat-card rejected" id="stat-rejected-card">
            <span className="stat-label">Rejected Applications</span>
            <span className="stat-value" id="stat-rejected">{stats.rejected}</span>
          </div>
        </section>

        {/* Dashboard Tools */}
        <section className="glass-card glass-card-large" style={{ marginTop: "0", marginBottom: "30px", padding: "20px 30px" }}>
          <div className="search-bar-container">
            <div style={{ flex: 1 }}>
              <input
                type="text"
                className="search-input"
                placeholder="Search by name, email, course..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                id="admin-search-input"
              />
            </div>
            
            {/* Status Tabs */}
            <div className="tabs-container" style={{ margin: 0, minWidth: "320px" }}>
              <button 
                onClick={() => setStatusFilter("all")} 
                className={`tab-btn ${statusFilter === "all" ? "active" : ""}`}
                id="filter-all-btn"
              >
                All
              </button>
              <button 
                onClick={() => setStatusFilter("pending")} 
                className={`tab-btn ${statusFilter === "pending" ? "active" : ""}`}
                id="filter-pending-btn"
              >
                Pending
              </button>
              <button 
                onClick={() => setStatusFilter("approved")} 
                className={`tab-btn ${statusFilter === "approved" ? "active" : ""}`}
                id="filter-approved-btn"
              >
                Approved
              </button>
              <button 
                onClick={() => setStatusFilter("rejected")} 
                className={`tab-btn ${statusFilter === "rejected" ? "active" : ""}`}
                id="filter-rejected-btn"
              >
                Rejected
              </button>
            </div>
          </div>

          {errorMessage && (
            <div className="alert-error">
              {errorMessage}
            </div>
          )}

          {isLoading ? (
            <div className="text-center" style={{ padding: "40px" }}>
              Loading registered users...
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Full Name</th>
                    <th>Email</th>
                    <th>Mobile</th>
                    <th>Course</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center" style={{ color: "var(--text-secondary)", padding: "30px" }}>
                        No registered users match the criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => {
                      const uStatus = user.status || "pending";
                      return (
                        <tr key={user.id} id={`user-row-${user.id}`}>
                          <td style={{ fontWeight: 600 }}>{user.full_name}</td>
                          <td>{user.email}</td>
                          <td>{user.mobile}</td>
                          <td>{user.course}</td>
                          <td>
                            <span className={`status-badge ${uStatus}`}>
                              {uStatus}
                            </span>
                          </td>
                          <td>
                            <div className="actions-cell">
                              {uStatus !== "approved" && (
                                <button 
                                  onClick={() => handleStatusUpdate(user.id, "approved")}
                                  className="btn-success btn-sm"
                                  id={`approve-btn-${user.id}`}
                                >
                                  Approve
                                </button>
                              )}
                              {uStatus !== "rejected" && (
                                <button 
                                  onClick={() => handleStatusUpdate(user.id, "rejected")}
                                  className="btn-danger btn-sm"
                                  id={`reject-btn-${user.id}`}
                                >
                                  Reject
                                </button>
                              )}
                              <button 
                                onClick={() => openEditModal(user)}
                                className="btn-primary btn-sm"
                                id={`edit-btn-${user.id}`}
                              >
                                Edit
                              </button>
                              <button 
                                onClick={() => setDeletingUserId(user.id)}
                                className="btn-outline btn-sm"
                                style={{ color: "var(--danger)", borderColor: "#fca5a5" }}
                                id={`delete-btn-${user.id}`}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* Admin Edit Modal */}
      {editingUser && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="card-title" style={{ fontSize: "1.5rem" }}>Edit Student Record</h3>
            
            {editError && (
              <div className="alert-error">
                {editError}
              </div>
            )}

            <form onSubmit={handleSaveEdit}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="full_name"
                  value={editFormData.full_name}
                  onChange={handleEditChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Mobile Number</label>
                <input
                  type="text"
                  name="mobile"
                  value={editFormData.mobile}
                  onChange={handleEditChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Date of Birth</label>
                <input
                  type="date"
                  name="dob"
                  value={editFormData.dob}
                  onChange={handleEditChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={editFormData.email}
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
                      checked={editFormData.gender === "Male"}
                      onChange={handleEditChange}
                    />
                    Male
                  </label>
                  <label className="gender-option">
                    <input
                      type="radio"
                      name="gender"
                      value="Female"
                      checked={editFormData.gender === "Female"}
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
                  value={editFormData.course}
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
                  value={editFormData.address}
                  onChange={handleEditChange}
                  rows="3"
                  required
                ></textarea>
              </div>

              <div className="modal-actions">
                <button 
                  type="button" 
                  onClick={() => setEditingUser(null)} 
                  className="btn-outline"
                  id="admin-cancel-edit-btn"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn-primary" 
                  disabled={isSavingEdit}
                  id="admin-save-user-btn"
                >
                  {isSavingEdit ? "Saving..." : "Save Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete User Confirmation */}
      {deletingUserId && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "400px", textAlign: "center" }}>
            <h3 style={{ color: "var(--danger)", fontSize: "1.4rem", marginTop: 0, marginBottom: "15px" }}>Delete Student?</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: "1.5", marginBottom: "25px" }}>
              Are you sure you want to permanently delete this student record? This cannot be undone.
            </p>
            <div className="modal-actions" style={{ justifyContent: "center" }}>
              <button 
                type="button" 
                onClick={() => setDeletingUserId(null)} 
                className="btn-outline"
                id="admin-cancel-delete-btn"
              >
                Cancel
              </button>
              <button 
                type="button" 
                onClick={handleDeleteUser} 
                className="btn-danger"
                id="admin-confirm-delete-btn"
              >
                Delete Student
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;

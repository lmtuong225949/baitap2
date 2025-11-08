import React, { useState, useEffect } from "react";
import "../styles/ResultTable.css";

export default function ResultTable({ keyword, user, onAdded }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch("https://jsonplaceholder.typicode.com/users");
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setUsers(data);
      } catch (err) {
        console.error("Error fetching users:", err);
        setError("Không thể tải dữ liệu. Vui lòng thử lại sau.");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  useEffect(() => {
    if (user) {
      // Generate a more unique ID using timestamp
      const newId = Date.now();
      setUsers(prev => [...prev, { ...user, id: newId }]);
      onAdded?.();
    }
  }, [user, onAdded]);

  const filtered = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(keyword?.toLowerCase() || '') ||
      u.username?.toLowerCase().includes(keyword?.toLowerCase() || '')
  );

  const removeUser = (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa người dùng này?")) {
      setUsers((prev) => prev.filter((u) => u.id !== id));
    }
  };

  const handleEditChange = (field, value) => {
    if (!editing) return;
    
    setEditing(prev => {
      if (["street", "suite", "city"].includes(field)) {
        return {
          ...prev,
          address: { ...prev.address, [field]: value }
        };
      }
      return { ...prev, [field]: value };
    });
  };

  const saveUser = () => {
    if (!editing?.name?.trim() || !editing?.username?.trim()) {
      alert("Vui lòng điền đầy đủ thông tin");
      return;
    }
    setUsers((prev) => prev.map((u) => (u.id === editing.id ? editing : u)));
    setEditing(null);
  };

  if (loading) return <p>Đang tải dữ liệu...</p>;
  if (error) return <p className="error">{error}</p>;
  if (!users.length) return <p>Không có dữ liệu người dùng</p>;

  return (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Username</th>
            <th>Email</th>
            <th>City</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {filtered.length > 0 ? (
            filtered.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.name}</td>
                <td>{u.username}</td>
                <td>{u.email}</td>
                <td>{u.address?.city}</td>
                <td>
                  <button 
                    onClick={() => setEditing({ ...u, address: { ...u.address } })}
                    className="edit-btn"
                  >
                    Sửa
                  </button>
                  <button 
                    onClick={() => removeUser(u.id)}
                    className="delete-btn"
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" className="no-results">
                Không tìm thấy kết quả phù hợp
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {editing && (
        <div className="modal-overlay" onClick={() => setEditing(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>Sửa người dùng</h3>
            <div className="form-group">
              <label htmlFor="name">Tên:</label>
              <input
                id="name"
                value={editing.name || ''}
                onChange={(e) => handleEditChange("name", e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="username">Tên đăng nhập:</label>
              <input
                id="username"
                value={editing.username || ''}
                onChange={(e) => handleEditChange("username", e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email:</label>
              <input
                id="email"
                type="email"
                value={editing.email || ''}
                onChange={(e) => handleEditChange("email", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="city">Thành phố:</label>
              <input
                id="city"
                value={editing.address?.city || ''}
                onChange={(e) => handleEditChange("city", e.target.value)}
              />
            </div>
            <div className="modal-buttons">
              <button onClick={saveUser} className="save-btn">Lưu</button>
              <button onClick={() => setEditing(null)} className="cancel-btn">Hủy</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
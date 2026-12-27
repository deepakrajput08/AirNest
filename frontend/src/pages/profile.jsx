import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { FiUser, FiMail, FiPhone, FiEdit3, FiShield } from "react-icons/fi";
import Nav from "../components/Nav";
import { authDataContext } from "../context/authDataContext";
import { userDataContext } from "../context/userDataContext";
export default function Profile() {
  const { serverUrl } = useContext(authDataContext); const { userData, setUserData } = useContext(userDataContext);
  const [form, setForm] = useState({ name: userData?.name || "", phone: userData?.phone || "", bio: userData?.bio || "" }); const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" }); const [editing, setEditing] = useState(false); const [busy, setBusy] = useState(false); const [message, setMessage] = useState(""); const [error, setError] = useState("");
  const uploadAvatar = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const data = new FormData();
    data.append("avatar", file);
    setError(""); setMessage("Uploading photo…");
    try {
      const res = await axios.patch(`${serverUrl}/api/user/avatar`, data, { withCredentials: true });
      setUserData(res.data); setMessage("Photo updated.");
    } catch (err) {
      setMessage(""); setError(err.response?.data?.message || "Unable to upload photo");
    }
  };
  const save = async (e) => { e.preventDefault(); setBusy(true); setError(""); setMessage(""); try { const payload = { ...form, ...(passwords.newPassword ? passwords : {}) }; const { data } = await axios.patch(`${serverUrl}/api/user/profile`, payload, { withCredentials: true }); setUserData(data); setPasswords({ currentPassword: "", newPassword: "" }); setEditing(false); setMessage("Your profile has been updated."); } catch (e) { setError(e.response?.data?.message || "Unable to update profile"); } finally { setBusy(false); } };
  return <div className="app-shell"><Nav /><main className="content-wrap profile-page"><div className="page-heading"><p className="eyebrow">YOUR ACCOUNT</p><h1>Profile</h1><p>Manage your personal information and account details.</p></div>{message && <div className="alert-success">{message}</div>}{error && <div className="alert-error">{error}</div>}
    <div className="profile-layout"><aside className="profile-card">{userData?.avatar ? <img className="profile-avatar" src={userData.avatar} alt="Profile" /> : <div className="profile-avatar">{userData?.name?.[0]?.toUpperCase() || "U"}</div>}<label className="avatar-upload">Change photo<input type="file" accept="image/*" hidden onChange={uploadAvatar} /></label><h2>{userData?.name}</h2><p>{userData?.email}</p><span className="member-since">Member since {userData?.createdAt ? new Date(userData.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" }) : "—"}</span><div className="profile-links"><Link to="/my-bookings">My trips →</Link><Link to="/my-listings">My listings →</Link>{(userData?.role === "host" || userData?.role === "admin" || userData?.listings?.length > 0) && <Link to="/host-bookings">Guest reservations →</Link>}<Link to="/list-your-home">Become a host →</Link></div></aside>
      <section className="profile-edit-card"><div className="profile-section-head"><div><h2>Personal information</h2><p>Keep your details up to date.</p></div><button className="button-ghost" onClick={() => { setForm({ name: userData?.name || "", phone: userData?.phone || "", bio: userData?.bio || "" }); setPasswords({ currentPassword: "", newPassword: "" }); setEditing(!editing); }}><FiEdit3 /> {editing ? "Cancel" : "Edit profile"}</button></div>
      <form onSubmit={save} className="profile-form"><label>Full name<div className="input-icon"><FiUser /><input disabled={!editing} required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div></label><label>Email address<div className="input-icon"><FiMail /><input disabled value={userData?.email || ""} /></div><small>Email address cannot be changed here.</small></label><label>Phone number<div className="input-icon"><FiPhone /><input disabled={!editing} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Add a phone number" /></div></label><label>About you<textarea disabled={!editing} rows="4" maxLength="500" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Tell hosts a little about yourself" /></label>
        {editing && <div className="password-change"><h3><FiShield /> Change password (optional)</h3><label>Current password<input type="password" autoComplete="current-password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} /></label><label>New password<input type="password" minLength="8" autoComplete="new-password" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} placeholder="At least 8 characters" /></label></div>}
        {editing && <button className="button-primary" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>}</form></section></div>
  </main></div>;
}

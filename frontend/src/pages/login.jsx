import { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff, FiArrowLeft, FiMail, FiLock } from "react-icons/fi";
import axios from "axios";
import { authDataContext } from "../context/authDataContext";
import { userDataContext } from "../context/userDataContext";
export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" }); const [show, setShow] = useState(false); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const { serverUrl } = useContext(authDataContext); const { setUserData } = useContext(userDataContext); const navigate = useNavigate(); const location = useLocation();
  const submit = async (e) => { e.preventDefault(); setError(""); setBusy(true); try { const { data } = await axios.post(`${serverUrl}/api/auth/login`, form, { withCredentials: true }); setUserData(data); navigate(location.state?.from?.pathname || "/", { replace: true }); } catch (e) { setError(e.response?.data?.message || "Unable to sign in. Please try again."); } finally { setBusy(false); } };
  return <div className="auth-page"><Link to="/" className="auth-back"><FiArrowLeft /> Back to explore</Link><div className="auth-card"><div className="auth-brand"><span className="brand-mark">a</span><span>airnest</span></div><div className="auth-heading"><p className="eyebrow">WELCOME BACK</p><h1>Log in to your account</h1><p>Your next great stay is just around the corner.</p></div>
    <form onSubmit={submit} className="auth-form">{error && <div className="alert-error">{error}</div>}<label>Email address<div className="input-icon"><FiMail /><input type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></div></label><label>Password<div className="input-icon"><FiLock /><input type={show ? "text" : "password"} autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Enter your password" /><button type="button" onClick={() => setShow(!show)} aria-label="Toggle password visibility">{show ? <FiEyeOff /> : <FiEye />}</button></div></label><button className="button-primary auth-submit" disabled={busy}>{busy ? "Signing you in…" : "Log in"}</button></form>
    <p className="auth-switch">New to Airnest? <Link to="/signup">Create an account</Link></p><p className="auth-terms">By continuing, you agree to our Terms of Service and Privacy Policy.</p></div><div className="auth-side"><div><span>YOUR NEXT CHAPTER</span><h2>Go somewhere<br /><em>unexpected.</em></h2><p>Find stays that turn a trip into a story.</p></div></div></div>;
}

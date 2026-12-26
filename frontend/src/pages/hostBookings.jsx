import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { FiCalendar, FiMapPin } from "react-icons/fi";
import Nav from "../components/Nav";
import { authDataContext } from "../context/authDataContext";
export default function HostBookings() {
  const { serverUrl } = useContext(authDataContext); const [bookings, setBookings] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  useEffect(() => { axios.get(`${serverUrl}/api/booking/host-bookings`, { withCredentials: true }).then(({ data }) => setBookings(data)).catch((e) => setError(e.response?.data?.message || "Unable to load reservations")).finally(() => setLoading(false)); }, [serverUrl]);
  return <div className="app-shell"><Nav /><main className="content-wrap"><div className="page-heading"><p className="eyebrow">HOST DASHBOARD</p><h1>Guest reservations</h1><p>See who's staying at your places and when they're arriving.</p></div>{error && <div className="alert-error">{error}</div>}{loading ? <p className="page-loading">Loading reservations…</p> : bookings.length ? <div className="booking-list">{bookings.map((b) => <article className="booking-item" key={b._id}><img src={b.listing?.image1} alt={b.listing?.title || "Listing"} /><div className="booking-item-info"><span className={`status-pill ${b.status}`}>{b.status}</span><h2>{b.listing?.title || "Your listing"}</h2><p><strong>Guest:</strong> {b.guest?.name} · {b.guest?.email}</p><p><FiMapPin /> {b.listing?.city || "—"}</p><p><FiCalendar /> {new Date(b.checkIn).toLocaleDateString()} – {new Date(b.checkOut).toLocaleDateString()} · {b.nights} nights · {b.guests} guests</p><strong>₹{Number(b.totalPrice).toLocaleString("en-IN")}</strong><div className="booking-actions"><Link to={`/booking-details/${b._id}`} className="muted">View reservation →</Link></div></div></article>)}</div> : <div className="empty-state"><h3>No guest reservations yet</h3><p>When guests book your listings, their reservations will appear here.</p><Link to="/list-your-home" className="button-primary">Add a listing</Link></div>}</main></div>;
}

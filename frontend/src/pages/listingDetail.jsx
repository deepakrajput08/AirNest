import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { FiArrowLeft, FiMapPin, FiUsers, FiHome, FiCalendar, FiStar } from "react-icons/fi";
import Nav from "../components/Nav";
import { authDataContext } from "../context/authDataContext";
import { userDataContext } from "../context/userDataContext";
export default function ListingDetail() {
  const { listingId } = useParams(); const { serverUrl } = useContext(authDataContext); const { userData } = useContext(userDataContext); const navigate = useNavigate();
  const [listing, setListing] = useState(null); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  useEffect(() => { let active = true; axios.get(`${serverUrl}/api/listing/${listingId}`).then(({ data }) => { if (active) setListing(data); }).catch((e) => { if (active) setError(e.response?.data?.message || "Unable to load this stay"); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, [listingId, serverUrl]);
  if (loading) return <div className="page-loading">Loading stay details…</div>;
  if (error || !listing) return <div className="app-shell"><Nav /><main className="content-wrap"><button className="button-ghost" onClick={() => navigate(-1)}><FiArrowLeft /> Go back</button><div className="empty-state"><h2>Stay unavailable</h2><p>{error || "This listing could not be found."}</p><Link to="/" className="button-primary">Explore stays</Link></div></main></div>;
  const photos = [listing.image1, listing.image2, listing.image3].filter(Boolean);
  return <div className="app-shell"><Nav /><main className="content-wrap detail-wrap"><button className="button-ghost back-link" onClick={() => navigate(-1)}><FiArrowLeft /> Back</button><div className="detail-heading"><div><h1>{listing.title}</h1><p><FiMapPin /> {listing.landmark}, {listing.city} · <FiStar /> New listing</p></div><span className="detail-category">{listing.category}</span></div>
    <div className="photo-gallery">{photos.map((src, i) => <img key={src || i} src={src} alt={`${listing.title} view ${i + 1}`} className={i === 0 ? "gallery-main" : ""} />)}</div>
    <div className="detail-columns"><section className="detail-description"><div className="host-summary"><div className="host-avatar">{listing.host?.name?.[0] || "H"}</div><div><h2>Hosted by {listing.host?.name || "Airnest host"}</h2><p className="muted">Your host welcomes you</p></div></div><div className="feature-row"><span><FiUsers /> {listing.maxGuests || 8} guests</span><span><FiHome /> {listing.bedrooms || 1} bedroom</span><span><FiCalendar /> {listing.bathrooms || 1} bathroom</span></div><hr /><h2>About this place</h2><p className="description-copy">{listing.description}</p><h2>Where you'll be</h2><p className="muted"><FiMapPin /> {listing.landmark}, {listing.city}</p></section>
      <aside className="booking-card"><h2>₹{Number(listing.rent).toLocaleString("en-IN")} <small>/ night</small></h2><p className="muted">Choose your dates to reserve this stay.</p><div className="booking-card-meta"><span>Guest capacity</span><strong>{listing.maxGuests || 8}</strong></div><button className="button-primary full-button" onClick={() => navigate(userData ? `/booking/${listing._id}` : "/login", { state: { from: { pathname: `/booking/${listing._id}` } } })}>Reserve</button><p className="fine-print">You won't be charged yet.</p></aside></div>
  </main></div>;
}

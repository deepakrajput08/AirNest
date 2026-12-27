import { Link } from "react-router-dom";
import { FiStar } from "react-icons/fi";
import useSaved from "./useSaved";
export default function ListingCard({ listing, onDelete }) {
  const [saved, toggle] = useSaved();
  return <article className="listing-card">
    <div className="listing-photo-wrap"><Link to={`/listing/${listing._id}`} aria-label={`View ${listing.title}`}><img src={listing.image1} alt={listing.title} className="listing-photo" loading="lazy" /></Link><span className="photo-category">{listing.category}</span></div>
    <div className="listing-info"><div className="listing-title-row"><Link to={`/listing/${listing._id}`}><h3>{listing.title}</h3></Link><span className="rating"><FiStar /> New</span></div>
      <p className="muted">{listing.city}{listing.landmark ? ` · ${listing.landmark}` : ""}</p><p className="muted">{listing.maxGuests || 2} guests · {listing.bedrooms || 1} bedroom</p>
      <p className="listing-price">₹{Number(listing.rent).toLocaleString("en-IN")} <span>/ night</span></p>
      <button type="button" className="save-btn" onClick={() => toggle(listing._id)}>{saved.includes(listing._id) ? "♥ Saved" : "♡ Save"}</button>
      {onDelete && <Link className="save-btn" to={`/edit-listing/${listing._id}`}>Edit listing</Link>}
      {onDelete && <button className="text-danger" type="button" onClick={() => onDelete(listing._id)}>Delete listing</button>}
    </div>
  </article>;
}

import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Nav from "../components/Nav";
import { authDataContext } from "../context/authDataContext";

const fields = [["title", "Title", "text", 100], ["city", "City", "text"], ["landmark", "Nearby landmark", "text"], ["rent", "Price per night (₹)", "number"], ["maxGuests", "Maximum guests (1-20)", "number"]];
const categories = ["Villa", "Farm House", "Pool House", "Rooms", "Flat", "PG", "Cabins", "Shops", "City"];

export default function EditListing() {
  const { listingId } = useParams();
  const { serverUrl } = useContext(authDataContext);
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    axios.get(`${serverUrl}/api/listing/mine`, { withCredentials: true }).then(({ data }) => {
      const item = data.find((listing) => listing._id === listingId);
      if (!item) return setError("Listing not found");
      const { title, description, city, landmark, category, rent, maxGuests = 8 } = item;
      setForm({ title, description, city, landmark, category, rent, maxGuests });
    }).catch((e) => setError(e.response?.data?.message || "Unable to load listing"));
  }, [listingId, serverUrl]);

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const save = async (event) => {
    event.preventDefault();
    if (photos.length && photos.length !== 3) return setError("Choose exactly 3 photos, or none.");
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    photos.forEach((file, i) => data.append(`image${i + 1}`, file));
    setBusy(true); setError("");
    try {
      await axios.patch(`${serverUrl}/api/listing/${listingId}`, data, { withCredentials: true });
      navigate("/my-listings");
    } catch (e) {
      setError(e.response?.data?.message || "Unable to save changes");
      setBusy(false);
    }
  };

  return <div className="app-shell"><Nav /><main className="content-wrap"><div className="page-heading"><h1>Edit listing</h1></div>
    {error && <div className="alert-error">{error}</div>}
    {form && <form onSubmit={save} className="profile-form">
      {fields.map(([name, label, type, max]) => <label key={name}>{label}<div className="input-icon"><input name={name} type={type} min={type === "number" ? 1 : undefined} max={name === "maxGuests" ? 20 : undefined} maxLength={max} required value={form[name]} onChange={change} /></div></label>)}
      <label>Category<select name="category" required value={form.category} onChange={change}>{categories.map((c) => <option key={c}>{c}</option>)}</select></label>
      <label>Description<textarea name="description" rows="5" maxLength="3000" required value={form.description} onChange={change} /></label>
      <label>New photos (optional, choose all 3 together, max 5 MB each)<input type="file" multiple accept="image/*" onChange={(e) => setPhotos([...e.target.files])} /></label>
      <button className="button-primary" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
    </form>}
  </main></div>;
}

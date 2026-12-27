import { useCallback, useContext, useEffect, useState } from "react";
import { FiSliders, FiSearch, FiMapPin, FiCalendar, FiUsers, FiGlobe } from "react-icons/fi";
import { useSearchParams } from "react-router-dom";
import Nav from "../components/Nav";
import ListingCard from "../components/ListingCard";
import useSaved from "../components/useSaved";
import { listingDataContext } from "../context/listingDataContext";
const today = new Date().toISOString().slice(0, 10);
export default function Home() {
  const { getListings, isLoading, listings } = useContext(listingDataContext);
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState({ city: searchParams.get("q") || "", category: searchParams.get("category") || "", minPrice: "", maxPrice: "", guests: "", checkIn: "", checkOut: "", sort: "newest" });
  const [showFilters, setShowFilters] = useState(false);
  const [error, setError] = useState("");
  const [saved] = useSaved();
  const [savedOnly, setSavedOnly] = useState(false);
  const shown = savedOnly ? listings.filter((l) => saved.includes(l._id)) : listings;
  const load = useCallback(async (next = filters) => { setError(""); try { const params = Object.fromEntries(Object.entries(next).filter(([, v]) => v !== "")); await getListings(params); } catch (e) { setError(e.response?.data?.message || "We couldn't load stays. Please try again."); } }, [filters, getListings]);
  useEffect(() => { load(filters); }, []);
  const update = (key, value) => setFilters((old) => ({ ...old, [key]: value }));
  const searchFromNav = (text, category) => { const next = { ...filters, ...(text !== undefined && (!category || text) ? { city: text } : {}), ...(category ? { category: category === "Trending" ? "" : category } : {}) }; setFilters(next); load(next); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const submit = (e) => { e.preventDefault(); load(); setShowFilters(false); };
  const reset = () => { const empty = { city: "", category: "", minPrice: "", maxPrice: "", guests: "", checkIn: "", checkOut: "", sort: "newest" }; setFilters(empty); load(empty); };
  return <div className="app-shell"><Nav onSearch={searchFromNav} activeCategory={filters.category} />
    <main className="content-wrap">
      <section className="home-intro"><div><p className="eyebrow">FIND YOUR NEXT GETAWAY</p><h1>Find a place that feels <em>like yours.</em></h1><p>Unique stays, thoughtful hosts, and memorable moments start here.</p></div><div className="intro-bubble"><span>✦</span><small>Stay curious.<br />Travel more.</small></div></section>
      <form className="quick-search" onSubmit={submit}>
        <label><FiMapPin /><span>Where<input value={filters.city} onChange={(e) => update("city", e.target.value)} placeholder="Search destinations" /></span></label>
        <label><FiCalendar /><span>Check in<input type="date" min={today} value={filters.checkIn} onChange={(e) => update("checkIn", e.target.value)} /></span></label>
        <label><FiCalendar /><span>Check out<input type="date" min={filters.checkIn || today} value={filters.checkOut} onChange={(e) => update("checkOut", e.target.value)} /></span></label>
        <label><FiUsers /><span>Guests<input type="number" min="1" max="20" value={filters.guests} onChange={(e) => update("guests", e.target.value)} placeholder="Add guests" /></span></label>
        <button className="search-submit"><FiSearch /> Search</button>
      </form>
      <div className="results-toolbar"><div><h2>Explore stays</h2><p>{shown.length} places to discover</p></div><button className="filter-toggle" onClick={() => setSavedOnly(!savedOnly)}>{savedOnly ? "Show all" : "♥ Saved"}</button><button className="filter-toggle" onClick={() => setShowFilters(!showFilters)}><FiSliders /> Filters</button></div>
      {showFilters && <form className="filter-panel" onSubmit={submit}>
        <label>Minimum price (₹)<input type="number" min="0" value={filters.minPrice} onChange={(e) => update("minPrice", e.target.value)} placeholder="No minimum" /></label>
        <label>Maximum price (₹)<input type="number" min="0" value={filters.maxPrice} onChange={(e) => update("maxPrice", e.target.value)} placeholder="No maximum" /></label>
        <label>Property type<select value={filters.category} onChange={(e) => update("category", e.target.value)}><option value="">Any type</option>{["Villa", "Farm House", "Pool House", "Rooms", "Flat", "PG", "Cabins", "Shops", "City"].map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>Sort by<select value={filters.sort} onChange={(e) => update("sort", e.target.value)}><option value="newest">Recently added</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="oldest">Oldest first</option></select></label>
        <div className="filter-actions"><button type="button" className="button-ghost" onClick={reset}>Clear all</button><button className="button-primary">Show stays</button></div>
      </form>}
      {error && <div className="alert-error">{error}</div>}
      {isLoading ? <div className="listing-grid">{Array.from({ length: 8 }).map((_, i) => <div className="skeleton-card" key={i}><div /><span /><span /></div>)}</div> : shown.length ? <div className="listing-grid">{shown.map((listing) => <ListingCard key={listing._id} listing={listing} />)}</div> : <div className="empty-state"><div>⌂</div><h3>No stays found</h3><p>Try another destination or clear some filters to see more places.</p><button className="button-primary" onClick={reset}>Clear filters</button></div>}
    </main><footer className="site-footer"><span>© 2026 Airnest</span><span>Made for the love of travel</span><span><FiGlobe /> India · English · ₹ INR</span></footer>
  </div>;
}

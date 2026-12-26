import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiSearch, FiMenu, FiUser, FiGlobe } from "react-icons/fi";
import { MdWhatshot, MdOutlinePool, MdBedroomParent } from "react-icons/md";
import { GiFamilyHouse, GiWoodCabin } from "react-icons/gi";
import { BiBuildingHouse } from "react-icons/bi";
import { authDataContext } from "../context/authDataContext";
import { userDataContext } from "../context/userDataContext";
import axios from "axios";
const categories = [
  ["Trending", <MdWhatshot />], ["Villa", <GiFamilyHouse />], ["Farm House", <GiFamilyHouse />],
  ["Pool House", <MdOutlinePool />], ["Rooms", <MdBedroomParent />], ["Flat", <BiBuildingHouse />],
  ["PG", <MdBedroomParent />], ["Cabins", <GiWoodCabin />],
];
export default function Nav({ onSearch, activeCategory = "" }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { userData, setUserData } = useContext(userDataContext);
  const { serverUrl } = useContext(authDataContext);
  const navigate = useNavigate();
  const submitSearch = (event) => { event?.preventDefault(); if (onSearch) onSearch(search); else navigate(`/?q=${encodeURIComponent(search)}`); };
  const logout = async () => {
    try { await axios.post(`${serverUrl}/api/auth/logout`, {}, { withCredentials: true }); }
    catch { /* Clear the local session even if the network is unavailable. */ }
    setUserData(null); setMenuOpen(false); navigate("/");
  };
  return <header className="site-header">
    <div className="nav-main">
      <Link to="/" className="brand"><span className="brand-mark">a</span><span>airnest</span></Link>
      <form className="nav-search" onSubmit={submitSearch}>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search destinations, stays…" aria-label="Search destinations" />
        <button aria-label="Search"><FiSearch /></button>
      </form>
      <div className="nav-actions">
        {userData && <Link to="/list-your-home" className="host-link">Become a host</Link>}
        <button className="profile-menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen}><FiMenu />{userData?.avatar ? <img src={userData.avatar} alt="Profile" /> : <FiUser />}</button>
        {menuOpen && <div className="profile-dropdown">
          {!userData ? <><Link to="/login" onClick={() => setMenuOpen(false)}>Log in</Link><Link to="/signup" onClick={() => setMenuOpen(false)}>Sign up</Link></> : <>
            <div className="dropdown-user"><strong>{userData.name}</strong><small>{userData.email}</small></div>
            <Link to="/profile" onClick={() => setMenuOpen(false)}>My profile</Link>
            <Link to="/my-bookings" onClick={() => setMenuOpen(false)}>My trips</Link>
            <Link to="/my-listings" onClick={() => setMenuOpen(false)}>My listings</Link>
            <Link to="/list-your-home" onClick={() => setMenuOpen(false)}>List your home</Link>
            <button onClick={logout}>Log out</button>
          </>}</div>}
      </div>
    </div>
    <div className="category-strip">{categories.map(([name, icon]) => <button key={name} className={activeCategory === name ? "category active" : "category"} onClick={() => onSearch ? onSearch(search, name) : navigate(name === "Trending" ? "/" : `/?category=${encodeURIComponent(name)}`)}>{icon}<span>{name}</span></button>)}</div>
  </header>;
}

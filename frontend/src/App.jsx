import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useContext } from "react";
import { userDataContext } from "./context/userDataContext";
import ChatBox from "./components/ChatBox";
import EditListing from "./pages/editListing";
import Home from "./pages/home";
import Login from "./pages/login";
import SignUp from "./pages/signUp";
import CreateListing from "./pages/createListing";
import MyListings from "./pages/myListings";
import ListingDetail from "./pages/listingDetail";
import BookingPage from "./pages/bookingPage";
import MyBookings from "./pages/myBookings";
import Profile from "./pages/profile";
import BookingDetails from "./pages/bookingDetails";
import HostBookings from "./pages/hostBookings";

function ProtectedRoute() {
  const { userData, isUserLoading } = useContext(userDataContext);
  const location = useLocation();
  if (isUserLoading) return <div className="page-loading"><span className="spinner" />Checking your account…</div>;
  return userData ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />;
}
function HostRoute() {
  const { userData, isUserLoading } = useContext(userDataContext);
  if (isUserLoading) return <div className="page-loading"><span className="spinner" />Checking host access…</div>;
  if (!userData) return <Navigate to="/login" replace />;
  return userData.role === "host" || userData.role === "admin" || userData.listings?.length > 0 ? <Outlet /> : <Navigate to="/profile" replace />;
}
function GuestRoute({ children }) {
  const { userData, isUserLoading } = useContext(userDataContext);
  const location = useLocation();
  if (isUserLoading) return <div className="page-loading"><span className="spinner" />Loading…</div>;
  return userData ? <Navigate to={location.state?.from?.pathname || "/"} replace /> : children;
}
export default function App() {
  return <><ChatBox /><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
    <Route path="/signup" element={<GuestRoute><SignUp /></GuestRoute>} />
    <Route path="/listing/:listingId" element={<ListingDetail />} />
    <Route element={<ProtectedRoute />}>
      <Route path="/list-your-home" element={<CreateListing />} />
      <Route path="/edit-listing/:listingId" element={<EditListing />} />
      <Route path="/my-listings" element={<MyListings />} />
      <Route path="/booking/:listingId" element={<BookingPage />} />
      <Route path="/my-bookings" element={<MyBookings />} />
      <Route path="/booking-details/:bookingId" element={<BookingDetails />} />
      <Route element={<HostRoute />}><Route path="/host-bookings" element={<HostBookings />} /></Route>
      <Route path="/profile" element={<Profile />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></>;
}

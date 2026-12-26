import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ListingCard from "../components/ListingCard";
import Nav from "../components/Nav";
import { listingDataContext } from "../context/listingDataContext";
import { userDataContext } from "../context/userDataContext";

const MyListings = () => {
  const navigate = useNavigate();
  const { userData, isUserLoading } = useContext(userDataContext);
  const { deleteListing, getMyListings, isLoading, myListings } = useContext(listingDataContext);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isUserLoading || !userData) return;
    getMyListings().catch((requestError) => setError(requestError.response?.data?.message || "Unable to load your listings"));
  }, [getMyListings, isUserLoading, userData]);

  const handleDelete = async (listingId) => {
    if (!window.confirm("Delete this listing? This cannot be undone.")) return;
    try {
      await deleteListing(listingId);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to delete listing");
    }
  };

  if (isUserLoading) {
    return <div className="min-h-screen bg-gray-50"><Nav /><main className="p-8 text-center text-gray-600">Checking your account…</main></div>;
  }

  if (!userData) {
    return (
      <div className="min-h-screen bg-gray-50"><Nav />
        <main className="mx-auto max-w-xl p-8 text-center">
          <h1 className="text-2xl font-semibold">Sign in to manage your listings</h1>
          <button type="button" onClick={() => navigate("/login")} className="mt-5 rounded-lg bg-red-500 px-5 py-2 text-white">Go to login</button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Nav />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div><h1 className="text-3xl font-semibold text-gray-900">My listings</h1><p className="mt-2 text-gray-600">Manage your published stays, photos and nightly prices.</p></div>
          <button type="button" onClick={() => navigate("/list-your-home")} className="rounded-lg bg-red-500 px-5 py-2.5 font-medium text-white">Add listing</button>
        </div>
        {isLoading && <p className="text-gray-600">Loading your listings…</p>}
        {error && <p className="mb-5 rounded-lg bg-red-50 p-4 text-red-700">{error}</p>}
        {!isLoading && !error && myListings.length === 0 && <p className="rounded-lg border border-dashed border-gray-300 bg-white p-8 text-center text-gray-600">You have not published a listing yet.</p>}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {myListings.map((listing) => <ListingCard key={listing._id} listing={listing} onDelete={handleDelete} />)}
        </div>
      </main>
    </div>
  );
};

export default MyListings;

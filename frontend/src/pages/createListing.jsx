import { useContext, useState } from "react";
import axios from "axios";
import { authDataContext } from "../context/authDataContext";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import { listingDataContext } from "../context/listingDataContext";
import { userDataContext } from "../context/userDataContext";

const categories = ["Villa", "Farm House", "Pool House", "Rooms", "Flat", "PG", "Cabins", "Shops", "City"];

const CreateListing = () => {
  const navigate = useNavigate();
  const { userData, setUserData, isUserLoading } = useContext(userDataContext);
  const {
    title, setTitle, description, setDescription, rent, setRent, city, setCity,
    landmark, setLandmark, category, setCategory, maxGuests, setMaxGuests, setBackEndImage1, setBackEndImage2,
    setBackEndImage3, handleAddListing, backEndImage1, backEndImage2, backEndImage3,
  } = useContext(listingDataContext);
  const [previews, setPreviews] = useState([null, null, null]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const setImage = (index, file) => {
    const setters = [setBackEndImage1, setBackEndImage2, setBackEndImage3];
    setters[index](file || null);
    if (!file) {
      setPreviews((current) => current.map((image, imageIndex) => imageIndex === index ? null : image));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setPreviews((current) => current.map((image, imageIndex) => imageIndex === index ? reader.result : image));
    reader.readAsDataURL(file);
  };

  const { serverUrl } = useContext(authDataContext);
  const [writing, setWriting] = useState(false);
  const writeDescription = async () => {
    setWriting(true); setMessage("");
    const data = new FormData();
    Object.entries({ title, city, landmark, category }).forEach(([k, v]) => data.append(k, v));
    [backEndImage1, backEndImage2, backEndImage3].filter(Boolean).forEach((file) => data.append("photos", file));
    try {
      const res = await axios.post(`${serverUrl}/api/ai/describe`, data, { withCredentials: true });
      setDescription(res.data.description);
    } catch (err) {
      setMessage(err.response?.data?.message || "Unable to write description");
    } finally { setWriting(false); }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage("");
    try {
      await handleAddListing();
      setUserData((user) => ({ ...user, role: "host" }));
      navigate("/my-listings");
    } catch (requestError) {
      setMessage(requestError.response?.data?.message || requestError.message || "Unable to create listing");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isUserLoading) {
    return <div className="min-h-screen bg-gray-50"><main className="p-8 text-center text-gray-600">Checking your account…</main></div>;
  }

  if (!userData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <main className="mx-auto max-w-xl p-8 text-center">
          <h1 className="text-2xl font-semibold">Sign in to list your home</h1>
          <button type="button" onClick={() => navigate("/login")} className="mt-5 rounded-lg bg-red-500 px-5 py-2 text-white">Go to login</button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <button type="button" onClick={() => navigate(-1)} className="mb-6 inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700"><FiArrowLeft /> Back</button>
        <h1 className="text-3xl font-semibold text-gray-900">List your home</h1>
        <p className="mt-2 text-gray-600">Add accurate details and three clear photos for your guests.</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-6 rounded-2xl bg-white p-6 shadow-sm">
          {message && <p className="rounded-lg bg-red-50 p-3 text-red-700">{message}</p>}
          <label className="block text-sm font-medium text-gray-700">Title
            <input required maxLength={100} value={title} onChange={(event) => setTitle(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" placeholder="Cozy apartment near the metro" />
          </label>
          <label className="block text-sm font-medium text-gray-700">Description
            <textarea required maxLength={3000} value={description} onChange={(event) => setDescription(event.target.value)} className="mt-1 min-h-28 w-full rounded-lg border border-gray-300 px-3 py-2" placeholder="Tell guests what makes your property special" />
          </label>
          <button type="button" onClick={writeDescription} disabled={writing} className="text-sm text-red-600 underline">{writing ? "Writing…" : "✨ Write description with AI"}</button>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-medium text-gray-700">Price per night (₹)
              <input required min="1" type="number" value={rent} onChange={(event) => setRent(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
            </label>
            <label className="block text-sm font-medium text-gray-700">Category
              <select required value={category} onChange={(event) => setCategory(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2">
                <option value="">Choose a category</option>
                {categories.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium text-gray-700">City
              <input required value={city} onChange={(event) => setCity(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
            </label>
            <label className="block text-sm font-medium text-gray-700">Maximum guests
              <input required min="1" max="20" type="number" value={maxGuests} onChange={(event) => setMaxGuests(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
            </label>
            <label className="block text-sm font-medium text-gray-700">Nearby landmark
              <input required value={landmark} onChange={(event) => setLandmark(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" />
            </label>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">Photos <span className="font-normal text-gray-500">(three required, max 5 MB each)</span></p>
            <div className="mt-2 grid gap-4 sm:grid-cols-3">
              {[0, 1, 2].map((index) => (
                <label key={index} className="flex h-40 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-dashed border-gray-300 bg-gray-50 text-center text-sm text-gray-500 hover:border-red-400">
                  {previews[index] ? <img src={previews[index]} alt={`Listing preview ${index + 1}`} className="h-full w-full object-cover" /> : `Add photo ${index + 1}`}
                  <input required type="file" accept="image/*" onChange={(event) => setImage(index, event.target.files?.[0])} className="sr-only" />
                </label>
              ))}
            </div>
          </div>
          <button disabled={isSubmitting} className="rounded-lg bg-red-500 px-5 py-2.5 font-medium text-white disabled:cursor-not-allowed disabled:bg-red-300">
            {isSubmitting ? "Publishing…" : "Publish listing"}
          </button>
        </form>
      </main>
    </div>
  );
};

export default CreateListing;

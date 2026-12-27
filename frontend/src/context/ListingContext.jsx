import { useCallback, useContext, useState } from "react";
import axios from "axios";
import { authDataContext } from "./authDataContext";
import { listingDataContext } from "./listingDataContext";

const ListingContext = ({ children }) => {
  const { serverUrl } = useContext(authDataContext);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [frontEndImage1, setFrontEndImage1] = useState(null);
  const [frontEndImage2, setFrontEndImage2] = useState(null);
  const [frontEndImage3, setFrontEndImage3] = useState(null);
  const [backEndImage1, setBackEndImage1] = useState(null);
  const [backEndImage2, setBackEndImage2] = useState(null);
  const [backEndImage3, setBackEndImage3] = useState(null);
  const [rent, setRent] = useState("");
  const [city, setCity] = useState("");
  const [landmark, setLandmark] = useState("");
  const [category, setCategory] = useState("");
  const [maxGuests, setMaxGuests] = useState("2");
  const [listings, setListings] = useState([]);
  const [myListings, setMyListings] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const resetListingForm = () => {
    setTitle("");
    setDescription("");
    setFrontEndImage1(null);
    setFrontEndImage2(null);
    setFrontEndImage3(null);
    setBackEndImage1(null);
    setBackEndImage2(null);
    setBackEndImage3(null);
    setRent("");
    setCity("");
    setLandmark("");
    setCategory("");
    setMaxGuests("2");
  };

  const handleAddListing = async () => {
    if (!backEndImage1 || !backEndImage2 || !backEndImage3) {
      throw new Error("Please select all three listing images");
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("rent", rent);
    formData.append("city", city);
    formData.append("landmark", landmark);
    formData.append("category", category);
    formData.append("maxGuests", maxGuests);
    formData.append("image1", backEndImage1);
    formData.append("image2", backEndImage2);
    formData.append("image3", backEndImage3);

    const result = await axios.post(`${serverUrl}/api/listing`, formData, {
      withCredentials: true,
    });
    setListings((current) => [result.data, ...current]);
    setMyListings((current) => [result.data, ...current]);
    resetListingForm();
    return result.data;
  };

  const getListings = useCallback(async (filters = {}) => {
    const more = filters.page > 1;
    if (!more) setIsLoading(true);
    try {
      const result = await axios.get(`${serverUrl}/api/listing`, { params: filters });
      setListings((current) => (more ? [...current, ...result.data] : result.data));
      return result.data;
    } finally {
      setIsLoading(false);
    }
  }, [serverUrl]);

  const getMyListings = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await axios.get(`${serverUrl}/api/listing/mine`, {
        withCredentials: true,
      });
      setMyListings(result.data);
      return result.data;
    } finally {
      setIsLoading(false);
    }
  }, [serverUrl]);

  const deleteListing = async (listingId) => {
    await axios.delete(`${serverUrl}/api/listing/${listingId}`, {
      withCredentials: true,
    });
    setListings((current) => current.filter((listing) => listing._id !== listingId));
    setMyListings((current) => current.filter((listing) => listing._id !== listingId));
  };

  const value = {
    title, setTitle,
    description, setDescription,
    frontEndImage1, setFrontEndImage1,
    frontEndImage2, setFrontEndImage2,
    frontEndImage3, setFrontEndImage3,
    backEndImage1, setBackEndImage1,
    backEndImage2, setBackEndImage2,
    backEndImage3, setBackEndImage3,
    rent, setRent,
    city, setCity,
    landmark, setLandmark,
    category, setCategory,
    maxGuests, setMaxGuests,
    listings,
    myListings,
    isLoading,
    handleAddListing,
    getListings,
    getMyListings,
    deleteListing,
    resetListingForm,
  };

  return <listingDataContext.Provider value={value}>{children}</listingDataContext.Provider>;
};

export default ListingContext;

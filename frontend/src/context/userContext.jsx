import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { authDataContext } from "./authDataContext";
import { userDataContext } from "./userDataContext";


function UserContext({ children }) {
  const { serverUrl } = useContext(authDataContext);
  const [userData, setUserData] = useState(null);
  const [isUserLoading, setIsUserLoading] = useState(true);


  useEffect(() => {
    let isMounted = true;

    axios.get(`${serverUrl}/api/user/currentuser`, { withCredentials: true })
      .then((result) => {
        if (isMounted) setUserData(result.data);
      })
      .catch(() => {
        if (isMounted) setUserData(null);
      })
      .finally(() => {
        if (isMounted) setIsUserLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [serverUrl]);
  // Session khatam ho jaaye (401) to UI bhi logout ho jaaye
  useEffect(() => {
    const id = axios.interceptors.response.use((response) => response, (error) => {
      if (error.response?.status === 401) setUserData(null);
      return Promise.reject(error);
    });
    return () => axios.interceptors.response.eject(id);
  }, []);
  const value = {
    userData,
    setUserData,
    isUserLoading,
  };
  return <userDataContext.Provider value={value}>{children}</userDataContext.Provider>;
}
export default UserContext;

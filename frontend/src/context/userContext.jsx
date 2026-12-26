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
  const value = {
    userData,
    setUserData,
    isUserLoading,
  };
  return <userDataContext.Provider value={value}>{children}</userDataContext.Provider>;
}
export default UserContext;

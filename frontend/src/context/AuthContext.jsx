import { authDataContext } from "./authDataContext";

const AuthContext = ({ children }) => {
  const serverUrl = import.meta.env.PROD ? "" : "http://localhost:8000";
  return <authDataContext.Provider value={{ serverUrl }}>{children}</authDataContext.Provider>;
};

export default AuthContext;

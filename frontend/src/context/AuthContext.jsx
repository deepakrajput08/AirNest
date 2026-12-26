import { authDataContext } from "./authDataContext";

const AuthContext = ({ children }) => {
  const serverUrl = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");
  return <authDataContext.Provider value={{ serverUrl }}>{children}</authDataContext.Provider>;
};

export default AuthContext;

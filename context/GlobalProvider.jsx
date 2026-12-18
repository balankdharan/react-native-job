import { createContext, useContext, useEffect, useState } from "react";
import { getCurrentUser, getToken, setToken } from "../lib/api";

const GlobalContext = createContext(null);
export const useGlobalContext = () => useContext(GlobalContext);

// Keeps the signed-in user for the whole app. The token itself lives in AsyncStorage.
export default function GlobalProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        if (await getToken()) setUser(await getCurrentUser());
      } catch (err) {
        // Only forget the token when the server says it's no longer valid.
        if (err.status === 401) await setToken(null);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const login = async ({ token, user }) => {
    await setToken(token);
    setUser(user);
  };

  const logout = async () => {
    await setToken(null);
    setUser(null);
  };

  return (
    <GlobalContext.Provider value={{ user, isLoggedIn: !!user, isLoading, login, logout }}>
      {children}
    </GlobalContext.Provider>
  );
}

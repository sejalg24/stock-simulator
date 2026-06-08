import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../api/axios";

const AuthContext = createContext();

export const AuthProvider = ({
  children,
}) => {

  const [user, setUser] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const login = (
    userData,
    accessToken
  ) => {

    localStorage.setItem(
      "accessToken",
      accessToken
    );

    setUser(userData);
  };

  // Logout
  const logout = () => {

    localStorage.removeItem(
      "accessToken"
    );

    setUser(null);
  };

  // App refresh hone pe user load karo
  useEffect(() => {

    const loadUser = async () => {

      try {

        const token =
          localStorage.getItem(
            "accessToken"
          );

        if (!token) {
          setLoading(false);
          return;
        }

        const res =
          await api.get(
            "/auth/me",
            {
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        setUser(
          res.data.user
        );

      } catch (err) {

        localStorage.removeItem(
          "accessToken"
        );

        setUser(null);

      } finally {

        setLoading(false);

      }
    };

    loadUser();

  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () =>
  useContext(AuthContext);
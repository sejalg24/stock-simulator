import axios from "axios";

const api = axios.create({
  baseURL: "https://stock-simulator-v0u3.onrender.com/api",
  withCredentials: true,
});

// REQUEST: attach access token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});


// RESPONSE: handle expired access token
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    // if access token expired
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // call refresh endpoint (cookie will go automatically)
        const res = await api.post("/auth/refresh");

        const newAccessToken = res.data.accessToken;

        // update storage
        localStorage.setItem("accessToken", newAccessToken);

        // update header and retry original request
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        return api(originalRequest);
      } catch (err) {
        // refresh token also expired → logout user
        localStorage.removeItem("accessToken");
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default api;
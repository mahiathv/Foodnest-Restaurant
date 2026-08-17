import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
});

// attach the JWT (if we have one) to every outgoing request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("fn_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// if the token is invalid/expired, bounce the user back to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response && err.response.status === 401) {
      localStorage.removeItem("fn_token");
      localStorage.removeItem("fn_user");
    }
    return Promise.reject(err);
  }
);

export default api;

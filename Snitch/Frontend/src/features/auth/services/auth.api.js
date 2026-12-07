import axios from "axios";

const authApi = axios.create({
  baseURL: "/api/auth",
  withCredentials: true,
});

export async function register(
  name,
  email,
  contact,
  password,
  isSeller = false,
) {
  const response = await authApi.post("/register", {
    name,
    email,
    contact,
    password,
    isSeller,
  });
  return response;
}

export async function login(identifier, password) {
  const response = await authApi.post("/login", {
    identifier,
    password,
  });
  return response;
}

export async function logout() {
  const response = await authApi.get("/logout");
  return response;
}

export async function getMe() {
  const response = await authApi.get("/me");
  return response;
}

export async function updateProfile(name = "", contact = "") {
  const response = await authApi.patch("/profile", {
    name,
    contact,
  });
  return response;
}

export async function setOrUpdatePassword(
  currentPassword = "",
  newPassword,
  confirmPassword = "",
) {
  const response = await authApi.patch("/password", {
    currentPassword,
    newPassword,
    confirmPassword,
  });
  return response;
}

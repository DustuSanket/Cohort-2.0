import axios from "axios";

const authApi = axios.create({
  baseURL: "http://localhost:3000/api/auth",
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

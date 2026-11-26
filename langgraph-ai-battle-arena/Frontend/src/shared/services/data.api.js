import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000",
  withCredentials: true,
});

export async function getData(problem) {
  const response = await api.post("/battle/", { problem });
  return response.data;
}

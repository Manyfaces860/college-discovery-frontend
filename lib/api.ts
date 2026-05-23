import axios from "axios";

const BASE_URL = "https://college-discovery-backend-kaom.onrender.com" + "/api" || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

// Colleges
export const fetchColleges = (params = {}) =>
  api.get("/colleges", { params }).then((r) => r.data);

export const fetchCollege = (id : string) =>
  api.get(`/colleges/${id}`).then((r) => r.data);

export const compareColleges = (ids: string[] = []) =>
  api
    .get("/colleges/compare", {
      params: { ids: ids.join(",") },
    })
    .then((r) => r.data);

export const fetchFilterMeta = () =>
  api.get("/colleges/filters/meta").then((r) => r.data);

// Predictor
export const predictColleges = (payload : { exam : string, rank: number, category: string }) =>
  api.post("/predictor", payload).then((r) => r.data);

export const fetchSupportedExams = () =>
  api.get("/predictor/exams").then((r) => r.data);

export default api;
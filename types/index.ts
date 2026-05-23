// ─── Shared Types ────────────────────────────────────────────────────────────

export interface Location {
  city: string;
  state: string;
}

export interface Course {
  name: string;
  duration: string;
  fees?: number;
  seats?: number;
  type: "UG" | "PG" | "PhD" | "Diploma";
}

export interface Review {
  author: string;
  rating: number;
  comment: string;
  date?: string;
  batch?: number;
}

export interface Placements {
  averagePackage?: number;
  highestPackage?: number;
  placementRate?: number;
  topRecruiters?: string[];
  year?: number;
}

export interface Cutoff {
  exam: string;
  category: string;
  rankMin?: number;
  rankMax?: number;
  course?: string;
}

export type CollegeType =
  | "IIT"
  | "NIT"
  | "IIIT"
  | "Government"
  | "Private"
  | "Deemed";

export interface College {
  _id?: string;
  name: string;
  slug: string;
  location: Location;
  fees?: number;
  maxFees?: number;
  rating?: number;
  totalRatings?: number;
  type: CollegeType;
  established?: number;
  description?: string;
  website?: string;
  nirf_rank?: number;
  accreditation?: string;
  image?: string;
  courses?: Course[];
  reviews?: Review[];
  placements?: Placements;
  cutoffs?: Cutoff[];
}

// Predictor-specific college with admission chance
export interface CollegeWithChance extends College {
  admissionChance: "High" | "Medium" | "Low";
  matchingCourses?: string[];
}

export interface PredictorResult {
  data: CollegeWithChance[];
  meta: {
    exam: string;
    rank: number;
    category: string;
  };
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  pagination?: PaginationMeta;
}
import { Suspense } from "react";
import CompareClient from "./compareClient";

export default function ComparePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CompareClient />
    </Suspense>
  );
}
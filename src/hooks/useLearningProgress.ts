"use client";

import { useContext } from "react";
import { LearningContext } from "@/context/LearningContext";

export function useLearningProgress() {
  return useContext(LearningContext);
}

import { analyzeMessage } from "../services/api.js";

export async function analyzePreparedInput(prepared) {
  return analyzeMessage(prepared);
}


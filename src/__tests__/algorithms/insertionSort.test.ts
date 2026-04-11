import { describe } from "vitest";
import { insertionSort } from "@/lib/algorithms/insertionSort";
import { runSharedSuite } from "./shared";

describe("insertionSort", () => {
  runSharedSuite(insertionSort);
});

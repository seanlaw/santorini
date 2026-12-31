import { expect, test } from "vitest";
import { seenFrom } from "./rotate.js";

test("a quarter turn moves the corners one place to the right", () => {
  expect(seenFrom(0, 0, 0)).toEqual([0, 0]);
  expect(seenFrom(1, 0, 0)).toEqual([0, 4]);
  expect(seenFrom(2, 0, 0)).toEqual([4, 4]);
  expect(seenFrom(3, 0, 0)).toEqual([4, 0]);
  expect(seenFrom(1, 1, 2)).toEqual([2, 3]);
});

test("four turns bring every square back", () => {
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) expect(seenFrom(4, row, col)).toEqual([row, col]);
  }
});

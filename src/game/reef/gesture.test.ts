import { gesture } from "./gesture";

test("dense boards ignore finger drift while tapping", () => {
  for (const cell of [26, 32, 38, 41]) {
    expect(gesture(8, -4, cell, true)).toBe("tap");
    expect(gesture(-3, 9, cell, true)).toBe("tap");
  }
});

test("ambiguous diagonal touches do not pick a direction", () => {
  expect(gesture(18, 18, 32, true)).toBe("cancel");
  expect(gesture(-22, 20, 39, true)).toBe("cancel");
});

test("clear swipes still move exactly one cell on either axis", () => {
  expect(gesture(19, -4, 39, true)).toEqual({ i: 0, j: 1 });
  expect(gesture(-54, 8, 32, true)).toEqual({ i: 0, j: -1 });
  expect(gesture(-3, 19, 32, true)).toEqual({ i: 1, j: 0 });
  expect(gesture(2, -25, 40, true)).toEqual({ i: -1, j: 0 });
});

test("other boards and mouse swipes retain their quarter-cell threshold", () => {
  expect(gesture(8, 2, 32, false)).toEqual({ i: 0, j: 1 });
  expect(gesture(7, 2, 32, false)).toBe("tap");
});

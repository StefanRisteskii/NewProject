import assert from "node:assert/strict";
import test from "node:test";
import { splitAmountEqually } from "./splitAmountEqually.js";

test("splits 900 MKD evenly between friends", () => {
  assert.deepEqual(splitAmountEqually(900, [1, 2, 3]), [
    { friendId: 1, amount: 300 },
    { friendId: 2, amount: 300 },
    { friendId: 3, amount: 300 },
  ]);
});

test("assigns remainder denars by ascending friend ID", () => {
  assert.deepEqual(splitAmountEqually(100, [3, 1, 2]), [
    { friendId: 1, amount: 34 },
    { friendId: 2, amount: 33 },
    { friendId: 3, amount: 33 },
  ]);
});

test("splits 5 MKD between friend IDs 2 and 3 without mutating input", () => {
  const friendIds = [3, 2];
  const shares = splitAmountEqually(5, friendIds);

  assert.deepEqual(shares, [
    { friendId: 2, amount: 3 },
    { friendId: 3, amount: 2 },
  ]);
  assert.equal(
    shares.reduce((total, share) => total + share.amount, 0),
    5,
  );
  assert.deepEqual(friendIds, [3, 2]);
});

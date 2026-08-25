import { describe, expect, test } from "vitest";
import { GraphQLError } from "graphql";
import { resolvers } from "../src/graphql/resolvers";

describe("Bookmark resolvers", () => {
  test("rejects a bookmark with an empty title", async () => {
    await expect(
      resolvers.Mutation.createBookmark(
        {},
        {
          title: "   ",
          url: "https://example.com",
          folderId: "test-folder-id",
        }
      )
    ).rejects.toThrow(GraphQLError);
  });
  test("rejects an invalid bookmark URL", async () => {
  await expect(
    resolvers.Mutation.createBookmark(
      {},
      {
        title: "Test Bookmark",
        url: "not-a-valid-url",
        folderId: "test-folder-id",
      }
    )
  ).rejects.toThrow("Bookmark URL is invalid");
});

test("rejects updating a bookmark that does not exist", async () => {
  await expect(
    resolvers.Mutation.updateBookmark(
      {},
      {
        id: "00000000-0000-0000-0000-000000000000",
        title: "Updated Bookmark",
      }
    )
  ).rejects.toThrow("Bookmark not found");
});

test("rejects deleting a bookmark that does not exist", async () => {
  await expect(
    resolvers.Mutation.deleteBookmark(
      {},
      {
        id: "00000000-0000-0000-0000-000000000000",
      }
    )
  ).rejects.toThrow("Bookmark not found");
});
});
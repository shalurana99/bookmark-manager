import { describe, expect, test, afterAll } from "vitest";
import { prisma } from "../src/db/prisma";

describe("PostgreSQL integration", () => {
  test("creates and reads a folder from PostgreSQL", async () => {
    const folder = await prisma.folder.create({
      data: {
        name: "Integration Test Folder",
      },
    });

    expect(folder.name).toBe("Integration Test Folder");

    const savedFolder = await prisma.folder.findUnique({
      where: {
        id: folder.id,
      },
    });

    expect(savedFolder).not.toBeNull();
    expect(savedFolder?.id).toBe(folder.id);
    expect(savedFolder?.name).toBe("Integration Test Folder");
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });
});
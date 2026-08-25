import { GraphQLError } from "graphql";
import { prisma } from "../db/prisma";

export const resolvers = {
  Query: {
    folders: async () => {
      return await prisma.folder.findMany({
        include: {
          bookmarks: true,
        },
      });
    },

    folder: async (_parent: unknown, args: { id: string }) => {
      return await prisma.folder.findUnique({
        where: {
          id: args.id,
        },
        include: {
          bookmarks: true,
        },
      });
    },

    bookmarks: async (
      _parent: unknown,
      args: {
        folderId?: string;
        search?: string;
        take?: number;
        cursor?: string;
      }
    ) => {
      return await prisma.bookmark.findMany({
        where: {
          ...(args.folderId && {
            folderId: args.folderId,
          }),

          ...(args.search && {
            title: {
              contains: args.search,
              mode: "insensitive",
            },
          }),
        },

        take: args.take ?? 10,

        ...(args.cursor && {
          skip: 1,
          cursor: {
            id: args.cursor,
          },
        }),

        orderBy: {
          createdAt: "asc",
        },
      });
    },
  },

  Mutation: {
    createFolder: async (_parent: unknown, args: { name: string }) => {
      return await prisma.folder.create({
        data: {
          name: args.name,
        },
      });
    },

    createBookmark: async (
      _parent: unknown,
      args: {
        title: string;
        url: string;
        tags?: string[];
        folderId: string;
      }
    ) => {
      if (!args.title.trim()) {
        throw new GraphQLError("Bookmark title cannot be empty");
      }

      try {
        new URL(args.url);
      } catch {
        throw new GraphQLError("Bookmark URL is invalid");
      }

      return await prisma.bookmark.create({
        data: {
          title: args.title,
          url: args.url,
          tags: args.tags ?? [],
          folderId: args.folderId,
        },
      });
    },

    updateBookmark: async (
      _parent: unknown,
      args: {
        id: string;
        title?: string;
        url?: string;
        tags?: string[];
      }
    ) => {
      // Validate title if provided
      if (args.title !== undefined && !args.title.trim()) {
        throw new GraphQLError("Bookmark title cannot be empty");
      }

      // Validate URL if provided
      if (args.url !== undefined) {
        try {
          new URL(args.url);
        } catch {
          throw new GraphQLError("Bookmark URL is invalid");
        }
      }

      // Check bookmark exists
      const existingBookmark = await prisma.bookmark.findUnique({
        where: {
          id: args.id,
        },
      });

      if (!existingBookmark) {
        throw new GraphQLError("Bookmark not found");
      }

      return await prisma.bookmark.update({
        where: {
          id: args.id,
        },
        data: {
          ...(args.title !== undefined && {
            title: args.title,
          }),

          ...(args.url !== undefined && {
            url: args.url,
          }),

          ...(args.tags !== undefined && {
            tags: args.tags,
          }),
        },
      });
    },

    deleteBookmark: async (
      _parent: unknown,
      args: { id: string }
    ) => {
      // Check bookmark exists
      const existingBookmark = await prisma.bookmark.findUnique({
        where: {
          id: args.id,
        },
      });

      if (!existingBookmark) {
        throw new GraphQLError("Bookmark not found");
      }

      return await prisma.bookmark.delete({
        where: {
          id: args.id,
        },
      });
    },

    moveBookmark: async (
      _parent: unknown,
      args: { id: string; folderId: string }
    ) => {
      // First check bookmark exists
      const existingBookmark = await prisma.bookmark.findUnique({
        where: {
          id: args.id,
        },
      });

      if (!existingBookmark) {
        throw new GraphQLError("Bookmark not found");
      }

      // Then check target folder exists
      const existingFolder = await prisma.folder.findUnique({
        where: {
          id: args.folderId,
        },
      });

      if (!existingFolder) {
        throw new GraphQLError("Folder not found");
      }

      // Move bookmark
      return await prisma.bookmark.update({
        where: {
          id: args.id,
        },
        data: {
          folderId: args.folderId,
        },
      });
    },
  },
};
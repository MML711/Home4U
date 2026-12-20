import prisma from "../lib/prisma.js";
import { checkId, HttpError, sendError } from "../lib/http.js";
import { userIdFromToken } from "../lib/session.js";
import { checkListing, LISTING_TYPES, PROPERTY_TYPES } from "../lib/listing.js";
import { optionalInt, requireOneOf } from "../lib/validate.js";

// A filter that's empty or "any" means no filter.
const given = (value) => value !== undefined && value !== "" && value !== "any";

// The ids of the given listings that this user saved.
async function savedIdsOf(userId, postIds) {
    if (!userId || postIds.length === 0) return new Set();
    const saved = await prisma.savedPost.findMany({
        where: { userId, postId: { in: postIds } },
        select: { postId: true },
    });
    return new Set(saved.map((s) => s.postId));
}

// Search. Every filter is optional; a value no listing can have is a 400.
// limit (1-50) returns only the newest matches, e.g. for the home page.
// For a signed-in visitor each listing says whether they saved it.
export const getPosts = async (req, res) => {
    const query = req.query;

    try {
        const limit = optionalInt(query.limit, "Limit", { min: 1, max: 50 });
        const city = typeof query.city === "string" ? query.city.trim() : "";
        const minPrice = optionalInt(query.minPrice, "Min price", { min: 0, max: 100000000 });
        // 0 is what the home page's search sends when no maximum was typed.
        const maxPrice = optionalInt(query.maxPrice, "Max price", { min: 0, max: 100000000 }) || null;
        const bedroom = optionalInt(query.bedroom, "Bedrooms", { min: 0, max: 50 });

        const findPosts = prisma.post.findMany({
            where: {
                city: city ? { equals: city, mode: "insensitive" } : undefined,
                type: given(query.type) ? requireOneOf(query.type, "Type", LISTING_TYPES) : undefined,
                property: given(query.property) ? requireOneOf(query.property, "Property", PROPERTY_TYPES) : undefined,
                bedroom: bedroom !== null ? { gte: bedroom } : undefined,
                price: {
                    gte: minPrice ?? undefined,
                    lte: maxPrice ?? undefined,
                },
            },
            orderBy: { createdAt: "desc" },
            take: limit ?? undefined,
        });
        // A missing or old token just means "not signed in" here.
        const [posts, userId] = await Promise.all([findPosts, userIdFromToken(req.cookies?.token)]);
        const savedIds = await savedIdsOf(userId, posts.map((p) => p.id));

        res.status(200).json(posts.map((p) => ({ ...p, isSaved: savedIds.has(p.id) })));
    } catch (err) {
        sendError(res, err, "Failed to get posts!");
    }
};

// Counts for the home page: listings, the cities they're in, and how many
// are for rent.
export const getSummary = async (req, res) => {
    try {
        const [homes, forRent, cities] = await Promise.all([
            prisma.post.count(),
            prisma.post.count({ where: { type: "rent" } }),
            prisma.post.findMany({ distinct: ["city"], select: { city: true } }),
        ]);
        // "New York" and "new york " are the same city.
        const cityCount = new Set(cities.map(({ city }) => city.trim().toLowerCase())).size;

        res.status(200).json({ homes, cities: cityCount, forRent });
    } catch (err) {
        sendError(res, err, "Failed to get the summary!");
    }
};

export const getPost = async (req, res) => {
    try {
        const id = checkId(req.params.id, "listing id");
        const post = await prisma.post.findUnique({
            where: {id},
            include: {
                postDetail: true,
                user: {
                    select: {
                        username: true,
                        avatar: true
                    }
                }
            }
        });
        if (!post) throw new HttpError(404, "Listing not found");

        // Anyone may view a listing. A signed-in visitor also learns whether
        // they saved it; a missing or old token just means "not saved".
        const userId = await userIdFromToken(req.cookies?.token);
        const saved = userId && await prisma.savedPost.findUnique({
            where: { userId_postId: { userId, postId: id } },
        });

        res.status(200).json({ ...post, isSaved: Boolean(saved) });
    } catch (err) {
        sendError(res, err, "Failed to get post!");
    }
};

export const addPost = async (req, res) => {
    const tokenUserId = req.userId;

    try {
        const { post, detail } = checkListing(req.body);
        const newPost = await prisma.post.create({
            data: {
                ...post,
                userId: tokenUserId,
                postDetail: {
                    create: detail,
                }
            }
        });
        res.status(201).json(newPost);
    } catch (err) {
        sendError(res, err, "Failed to create post!");
    }
};

export const deletePost = async (req, res) => {
    const tokenUserId = req.userId;

    try {
        const id = checkId(req.params.id, "listing id");
        const post = await prisma.post.findUnique({
            where: {id}
        });

        if (!post) throw new HttpError(404, "Listing not found");
        if (post.userId !== tokenUserId) return res.status(403).json({ message: "Not Authorized!" });

        // Prisma refuses to delete a listing that still has details, so the
        // details and everyone's saves of it go first, in one transaction:
        // all or nothing.
        await prisma.$transaction([
            prisma.savedPost.deleteMany({ where: { postId: id } }),
            prisma.postDetail.deleteMany({ where: { postId: id } }),
            prisma.post.delete({ where: { id } }),
        ]);

        res.status(200).json({message: "Post deleted!"});
    } catch (err) {
        sendError(res, err, "Failed to delete post!");
    }
};

import prisma from "../lib/prisma.js";
import { checkId, HttpError, sendError } from "../lib/http.js";
import { userIdFromToken } from "../lib/session.js";

export const getPosts = async (req, res) => {
    const query = req.query;

    console.log("Get posts");

    try {
        const posts = await prisma.post.findMany({
            where: {
                city: query.city || undefined,
                type: query.type != "any" ? query.type : undefined,
                property: query.property || undefined,
                bedroom: parseInt(query.bedroom) || undefined,
                price: {
                    gte: parseInt(query.minPrice) || undefined,
                    lte: parseInt(query.maxPrice) || undefined,
                },
            },
        });

        console.log(posts);

        res.status(200).json(posts);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Failed to get posts!" });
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
    const body = req.body;
    const tokenUserId = req.userId;

    console.log(body);
    

    try {
        const newPost = await prisma.post.create({
            data: {
                ...body.postData,
                userId: tokenUserId,
                postDetail: {
                    create: body.postDetail,
                }
            }
        });
        res.status(200).json(newPost);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Failed to create post!" });
    }
};

export const updatePost = async (req, res) => {
    try {
        
        res.status(200).json();
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Failed to update post!" });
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

        await prisma.post.delete({
            where: {id},
        })
        
        res.status(200).json({message: "Post deleted!"});
    } catch (err) {
        sendError(res, err, "Failed to delete post!");
    }
};

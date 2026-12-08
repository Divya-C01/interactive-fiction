import express from "express";
import { prisma } from "./db.js";


const app = express();
app.use(express.json());
app.use(express.static("public"));


app.get("/api/stories", async function (req, res) {
    const stories = await prisma.story.findMany();
    res.json(stories);
});

app.post("/api/stories", async function (req, res) {
    const { title, summary } = req.body ?? {};
    if (typeof title !== "string" || title.trim() === "") {
        return res.status(400).json({
            error: "A story title is required"
        });
    } else if (summary != null && typeof summary !== "string") {
        return res.status(400).json({
            error: "summary msut be text"
        });
    }
    const createdStory = await prisma.story.create({
        data: {
            title: title,
            summary: summary
        }
    });
    res.status(201).json(createdStory);
});

app.get("/api/stories/:id", async function (req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "invalid story ID"
        });
    };

    const story = await prisma.story.findUnique({
        where: { id: id }
    });

    if (story === null) {
        return res.status(404).json({
            error: "story not found"
        });
    } else {
        res.json(story);
    };
});

app.patch("/api/stories/:id", async function (req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "invalid story ID"
        });
    };

    const { title, summary } = req.body ?? {};

    if (title === undefined && summary === undefined) {
        return res.status(400).json({
            error: "No fields to update"
        });
    }
    if (title !== undefined &&
        (typeof title !== "string" || title.trim() === "")) {
        return res.status(400).json({
            error: "Title must be nonempty text"
        });
    };
    if (summary != null && typeof summary !== "string") {
        return res.status(400).json({
            error: "Summary must be text"
        });
    };
    try {
        const updatedStory = await prisma.story.update({
            where: { id: id },
            data: {
                title: title === undefined ? undefined : title.trim(),
                summary: summary
            }
        });
        res.json(updatedStory)
    } catch (error) {
        if (error.code === "P2025") {
            return res.status(404).json({
                error: "Story not found"
            });
        }
        console.error(error);

        return res.status(500).json({
            error: "Internal server error"
        });
    }
});

app.delete("/api/stories/:id", async function (req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "Invalid story ID"
        });
    }

    try {
        await prisma.story.delete({
            where: { id: id }
        });

        return res.status(204).send();

    } catch (error) {
        if (error.code === "P2025") {
            return res.status(404).json({
                error: "Story not found"
            });
        }

        if (error.code === "P2003") {
            return res.status(409).json({
                error: "Cannot delete a story that has related scenes"
            });
        }

        console.error(error);

        return res.status(500).json({
            error: "Internal server error"
        });
    }
});
app.listen(3000, function () {
    console.log("Interactive Fiction server running")
})


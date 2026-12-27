import express from "express";
import { prisma } from "./db.js";


const app = express();
app.use(express.json());
app.use(express.static("public"));


app.get("/api/stories", async function (req, res) {
    const page = Number(req.query.page ?? 1);
    const requestedPerPage = Number(req.query.perPage ?? 20);
    const { published, q } = req.query;

    if (!Number.isSafeInteger(page) || page <= 0 ||
        !Number.isSafeInteger(requestedPerPage) || requestedPerPage <= 0 ||
        (req.query.page !== undefined && typeof req.query.page !== "string") ||
        (req.query.perPage !== undefined && typeof req.query.perPage !== "string")) {
        return res.status(400).json({ error: "Invalid pagination" });
    }

    if (published !== undefined && published !== "true" && published !== "false") {
        return res.status(400).json({ error: "published must be true or false" });
    }

    if (q !== undefined && (typeof q !== "string" || q.length > 100)) {
        return res.status(400).json({ error: "Invalid search text" });
    }

    const perPage = Math.min(requestedPerPage, 20);
    const skip = (page - 1) * perPage;

    if (!Number.isSafeInteger(skip)) {
        return res.status(400).json({ error: "Page is too large" });
    }

    const where = {};

    if (published !== undefined) {
        where.published = published === "true";
    }

    if (q && q.trim()) {
        where.OR = [
            { title: { contains: q.trim() } },
            { summary: { contains: q.trim() } }
        ];
    }

    const stories = await prisma.story.findMany({
        where,
        orderBy: { id: "desc" },
        skip,
        take: perPage
    });
    const total = await prisma.story.count({ where });

    res.set("X-Total-Count", String(total));
    res.set("X-Per-Page", String(perPage));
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
            error: "Summary must be text"
        });
    }
    const createdStory = await prisma.story.create({
        data: {
            title: title.trim(),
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
        where: { id: id },
        include: { scenes: true }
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
    const updatedStory = await prisma.story.update({
        where: { id: id },
        data: {
            title: title === undefined ? undefined : title.trim(),
            summary: summary
        }
    });
    res.json(updatedStory)
});

app.delete("/api/stories/:id", async function (req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "Invalid story ID"
        });
    }

    await prisma.$transaction([
        prisma.playthrough.deleteMany({ where: { storyId: id } }),
        prisma.story.delete({ where: { id: id } })
    ]);

    return res.status(204).send();
});

app.post("/api/stories/:id/scenes", async function (req, res) {
    const storyId = Number(req.params.id);
    const { title, body, isEnding = false } = req.body ?? {};

    if (!Number.isInteger(storyId) || storyId <= 0) {
        return res.status(400).json({ error: "Invalid story ID" });
    }

    if (typeof title !== "string" || title.trim() === "" ||
        typeof body !== "string" || body.trim() === "") {
        return res.status(400).json({
            error: "Scene title and body are required"
        });
    }

    if (typeof isEnding !== "boolean") {
        return res.status(400).json({
            error: "isEnding must be a boolean"
        });
    }

    const story = await prisma.story.findUnique({
        where: { id: storyId }
    });

    if (story === null) {
        return res.status(404).json({ error: "Story not found" });
    }

    const scene = await prisma.scene.create({
        data: {
            title: title.trim(),
            body: body.trim(),
            isEnding,
            storyId
        }
    });

    return res.status(201).json(scene);
});

app.get("/api/stories/:id/scenes", async function (req, res) {
    const storyId = Number(req.params.id)

    if (!Number.isInteger(storyId) || storyId <= 0) {
        return res.status(400).json({
            error: "invalid story id"
        });
    }

    const story = await prisma.story.findUnique({
        where: { id: storyId }
    });

    if (story === null) {
        return res.status(404).json({
            error: "story not found"
        });
    }

    const scenes = await prisma.scene.findMany({
        where: { storyId: storyId }
    });

    res.json(scenes);
});

app.get("/api/scenes/:id", async function (req, res) {
    const sceneId = Number(req.params.id);

    if (!Number.isInteger(sceneId) || sceneId <= 0) {
        return res.status(400).json({ error: "Invalid scene ID" });
    }

    const scene = await prisma.scene.findUnique({
        where: { id: sceneId },
        include: { choicesFrom: true }
    });

    if (scene === null) {
        return res.status(404).json({ error: "Scene not found" });
    }

    return res.json(scene);
});

app.patch("/api/scenes/:id", async function (req, res) {
    const sceneId = Number(req.params.id);


    if (!Number.isInteger(sceneId) || sceneId <= 0) {
        return res.status(400).json({
            error: "Invalid scene ID"
        });
    }

    const { title, body, isEnding } = req.body ?? {};


    if (title === undefined &&
        body === undefined &&
        isEnding === undefined) {
        return res.status(400).json({
            error: "No fields to update"
        });
    }


    if (title !== undefined &&
        (typeof title !== "string" || title.trim() === "")) {
        return res.status(400).json({
            error: "Title must be nonempty text"
        });
    }

    if (body !== undefined &&
        (typeof body !== "string" || body.trim() === "")) {
        return res.status(400).json({
            error: "Body must be nonempty text"
        });
    }


    if (isEnding !== undefined && typeof isEnding !== "boolean") {
        return res.status(400).json({
            error: "isEnding must be a boolean"
        });
    }

    const updatedScene = await prisma.scene.update({
        where: { id: sceneId },
        data: {
            title: title === undefined ? undefined : title.trim(),
            body: body === undefined ? undefined : body.trim(),
            isEnding
        }
    });

    return res.status(200).json(updatedScene);
});

app.delete("/api/scenes/:id", async function (req, res) {
    const sceneId = Number(req.params.id);

    if (!Number.isInteger(sceneId) || sceneId <= 0) {
        return res.status(400).json({
            error: "Invalid scene ID"
        });
    }

    const scene = await prisma.scene.findUnique({
        where: { id: sceneId }
    });

    if (scene === null) {
        return res.status(404).json({
            error: "Scene not found"
        });
    }

    const startingStory = await prisma.story.findUnique({
        where: { startSceneId: sceneId }
    });

    if (startingStory !== null) {
        return res.status(409).json({
            error: "Cannot delete a starting Scene"
        });
    }
    const linkedPlaythroughs = await prisma.playthrough.count({
        where: {
            currentSceneId: sceneId
        }
    });

    if (linkedPlaythroughs > 0) {
        return res.status(409).json({
            error: "Cannot delete a Scene used by a Playthrough"
        });
    }
    const linkedChoices = await prisma.choice.count({
        where: {
            OR: [
                { fromSceneId: sceneId },
                { toSceneId: sceneId }
            ]
        }
    });

    if (linkedChoices > 0) {
        return res.status(409).json({
            error: "Remove connected choices before deleting this scene"
        });
    }

    await prisma.scene.delete({
        where: { id: sceneId }
    });

    return res.status(204).send();
});

app.post("/api/scenes/:id/choices", async function (req, res) {
    const fromSceneId = Number(req.params.id);
    const { text, toSceneId } = req.body ?? {};


    if (!Number.isInteger(fromSceneId) || fromSceneId <= 0 ||
        !Number.isInteger(toSceneId) || toSceneId <= 0) {
        return res.status(400).json({
            error: "Invalid scene ID"
        });
    }

    if (typeof text !== "string" || text.trim() === "") {
        return res.status(400).json({
            error: "Choice text is required"
        });
    }


    const fromScene = await prisma.scene.findUnique({
        where: { id: fromSceneId }
    });

    const toScene = await prisma.scene.findUnique({
        where: { id: toSceneId }
    });


    if (fromScene === null || toScene === null) {
        return res.status(404).json({
            error: "Scene not found"
        });
    }


    if (fromScene.storyId !== toScene.storyId) {
        return res.status(400).json({
            error: "Choices cannot connect different stories"
        });
    }


    const createdChoice = await prisma.choice.create({
        data: {
            text: text.trim(),
            fromSceneId,
            toSceneId
        }
    });

    return res.status(201).json(createdChoice);
});

app.get("/api/scenes/:id/choices", async function (req, res) {
    const sceneId = Number(req.params.id);

    if (!Number.isInteger(sceneId) || sceneId <= 0) {
        return res.status(400).json({
            error: "Invalid scene ID"
        });
    }

    const scene = await prisma.scene.findUnique({
        where: { id: sceneId }
    });

    if (scene === null) {
        return res.status(404).json({
            error: "Scene not found"
        });
    }

    const choices = await prisma.choice.findMany({
        where: { fromSceneId: sceneId }
    });

    return res.json(choices);
});

app.delete("/api/choices/:id", async function (req, res) {
    const choiceId = Number(req.params.id);

    if (!Number.isInteger(choiceId) || choiceId <= 0) {
        return res.status(400).json({
            error: "Invalid choice ID"
        });
    }

    await prisma.choice.delete({
        where: { id: choiceId }
    });

    return res.status(204).send();
});

app.patch("/api/stories/:id/start-scene", async function (req, res) {

    const storyId = Number(req.params.id);
    const { sceneId } = req.body ?? {};

    if (!Number.isInteger(storyId) || storyId <= 0) {
        return res.status(400).json({
            error: "Invalid story id"
        })
    };

    if (sceneId !== null &&
        (!Number.isInteger(sceneId) || sceneId <= 0)) {
        return res.status(400).json({
            error: "Invalid scene ID"
        });
    };

    const story = await prisma.story.findUnique({
        where: { id: storyId }
    });

    if (story === null) {
        return res.status(404).json({
            error: "story not found"
        });
    }
    if (sceneId !== null) {

        const startScene = await prisma.scene.findUnique({
            where: { id: sceneId }
        });

        if (startScene === null) {
            return res.status(404).json({
                error: "scene not found"
            });
        }

        if (startScene.storyId !== storyId) {
            return res.status(400).json({
                error: "Scene doesn't belong to this Story"
            });
        }

    }

    const updatedStory = await prisma.story.update({
        where: {
            id: storyId
        },
        data: {
            startSceneId: sceneId
        }
    });

    return res.status(200).json(updatedStory);
});

app.post("/api/stories/:id/playthroughs", async function (req, res) {

    const storyId = Number(req.params.id);

    if (!Number.isInteger(storyId) || storyId <= 0) {
        return res.status(400).json({
            error: "Invalid story ID"
        });
    }

    const story = await prisma.story.findUnique({
        where: { id: storyId }
    });

    if (story === null) {
        return res.status(404).json({
            error: "Story not found"
        });
    }


    if (story.startSceneId === null) {
        return res.status(409).json({
            error: "Story has no starting Scene"
        });
    }


    const playthrough = await prisma.playthrough.create({
        data: {
            storyId: storyId,
            currentSceneId: story.startSceneId
        }
    });

    return res.status(201).json(playthrough);
});

app.post("/api/playthroughs/:id/advance", async function (req, res) {
    const playthroughId = Number(req.params.id);
    const { choiceId } = req.body ?? {};

    if (!Number.isInteger(playthroughId) || playthroughId <= 0 ||
        !Number.isInteger(choiceId) || choiceId <= 0) {
        return res.status(400).json({
            error: "Invalid Playthrough or Choice ID"
        });
    }

    const playthrough = await prisma.playthrough.findUnique({
        where: { id: playthroughId }
    });

    const choice = await prisma.choice.findUnique({
        where: { id: choiceId }
    });

    if (playthrough === null || choice === null) {
        return res.status(404).json({
            error: "Playthrough or Choice not found"
        });
    }

    if (playthrough.currentSceneId !== choice.fromSceneId) {
        return res.status(409).json({
            error: "illegal move"
        })
    }

    const updatedPlaythrough = await prisma.playthrough.update({
        where: {
            id: playthroughId
        },

        data: {
            currentSceneId: choice.toSceneId
        }
    });
    return res.status(200).json(updatedPlaythrough)
});

app.get("/api/playthroughs/:id", async function (req, res) {
    const playthroughId = Number(req.params.id);

    if (!Number.isInteger(playthroughId) || playthroughId <= 0) {
        return res.status(400).json({
            error: "Invalid Playthrough ID"
        });
    }

    const playthrough = await prisma.playthrough.findUnique({
        where: { id: playthroughId },
        include: {
            currentScene: {
                include: {
                    choicesFrom: true
                }
            }
        }
    });

    if (playthrough === null) {
        return res.status(404).json({
            error: "Playthrough not found"
        });
    }

    return res.status(200).json(playthrough);
});

app.post("/api/stories/:id/publish", async function (req, res) {
    const storyId = Number(req.params.id);

    if (!Number.isInteger(storyId) || storyId <= 0) {
        return res.status(400).json({ error: "Invalid story ID" });
    }

    const story = await prisma.story.findUnique({
        where: { id: storyId },
        include: {
            scenes: {
                include: { choicesFrom: true }
            }
        }
    });

    if (story === null) {
        return res.status(404).json({ error: "Story not found" });
    }

    const scenesById = new Map(story.scenes.map(scene => [scene.id, scene]));
    const missingStart = story.startSceneId === null || !scenesById.has(story.startSceneId);
    const visited = new Set();
    const toVisit = missingStart ? [] : [story.startSceneId];

    while (toVisit.length > 0) {
        const sceneId = toVisit.pop();

        if (visited.has(sceneId)) {
            continue;
        }

        const scene = scenesById.get(sceneId);
        visited.add(sceneId);

        for (const choice of scene.choicesFrom) {
            if (scenesById.has(choice.toSceneId) && !visited.has(choice.toSceneId)) {
                toVisit.push(choice.toSceneId);
            }
        }
    }

    const unreachable = story.scenes
        .filter(scene => !visited.has(scene.id))
        .map(scene => ({ id: scene.id, title: scene.title }));

    const deadEnds = story.scenes
        .filter(scene => !scene.isEnding && scene.choicesFrom.length === 0)
        .map(scene => ({ id: scene.id, title: scene.title }));

    const invalidChoices = story.scenes.flatMap(scene => scene.choicesFrom)
        .filter(choice => !scenesById.has(choice.toSceneId))
        .map(choice => ({ id: choice.id, toSceneId: choice.toSceneId }));

    if (missingStart || unreachable.length > 0 || deadEnds.length > 0 || invalidChoices.length > 0) {
        return res.status(409).json({
            error: "Story cannot be published",
            details: { missingStart, unreachable, deadEnds, invalidChoices }
        });
    }

    const publishedStory = await prisma.story.update({
        where: { id: storyId },
        data: { published: true }
    });

    return res.status(200).json(publishedStory);
});

app.use(function (req, res) {
    return res.status(404).json({ error: "Route not found" });
});

app.use(function (error, req, res, next) {
    if (res.headersSent) {
        return next(error);
    }

    if (error.code === "P2002") {
        return res.status(409).json({ error: "A record with this value already exists" });
    }

    if (error.code === "P2025") {
        return res.status(404).json({ error: "Record not found" });
    }

    if (error.code === "P2003") {
        return res.status(409).json({ error: "Record is referenced by another record" });
    }

    if (error.type === "entity.parse.failed") {
        return res.status(400).json({ error: "Invalid JSON body" });
    }

    if (error.status === 413) {
        return res.status(413).json({ error: "Request body is too large" });
    }

    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
});

app.listen(3000, function () {
    console.log("Interactive Fiction server running")
})


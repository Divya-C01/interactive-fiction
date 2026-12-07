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

app.listen(3000, function () {
    console.log("Interactive Fiction server running")
})


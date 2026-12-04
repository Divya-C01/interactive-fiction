import express from "express";
import { prisma } from "./db.js";


const app = express();


app.get("/api/stories", async function(req, res){
    const stories = await prisma.story.findMany();
    res.json(stories);
});

app.listen(3000, function(){
    console.log("Interactive Fiction server running")
})
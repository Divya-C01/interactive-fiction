import express from "express";

const app = express();

app.get("/api/stories", function(req, res){
    res.json([]);
});

app.listen(3000, function(){
    console.log("Interactive Fiction server running")
})
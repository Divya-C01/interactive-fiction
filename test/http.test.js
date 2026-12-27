import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { app } from "../src/server.js";
import { prisma } from "../src/db.js";

test("HTTP: publishing, cross-story choices and illegal moves", async (t) => {
    const server = app.listen(0, "127.0.0.1");
    const storyIds = [];
    await once(server, "listening");
    const base = `http://127.0.0.1:${server.address().port}/api`;

    async function request(path, method = "GET", body, expected = 200) {
        const options = { method };
        if (body !== undefined) {
            options.headers = { "Content-Type": "application/json" };
            options.body = JSON.stringify(body);
        }
        const response = await fetch(base + path, options);
        const text = await response.text();
        assert.equal(response.status, expected, `${method} ${path}: ${text}`);
        return text ? JSON.parse(text) : null;
    }

    async function createStory(title) {
        const story = await request("/stories", "POST", { title }, 201);
        storyIds.push(story.id);
        return story;
    }

    async function createScene(storyId, title, isEnding) {
        return request(`/stories/${storyId}/scenes`, "POST", { title, body: title, isEnding }, 201);
    }

    try {
        const story = await createStory(`HTTP test ${Date.now()}`);
        await t.test("theme defaults, validation and persistence", async () => {
            assert.equal(story.theme, "everyday");
            await request("/stories", "POST", { title: "Invalid theme", theme: "unknown" }, 400);
            await request(`/stories/${story.id}`, "PATCH", { theme: null }, 400);
            const changed = await request(`/stories/${story.id}`, "PATCH", { theme: "darkness" });
            assert.equal(changed.theme, "darkness");
            assert.equal((await request(`/stories/${story.id}`)).theme, "darkness");
            const fantasy = await request("/stories", "POST", { title: `Fantasy test ${Date.now()}`, theme: "enchantment" }, 201);
            storyIds.push(fantasy.id);
            assert.equal(fantasy.theme, "enchantment");
            assert.equal((await request(`/stories/${fantasy.id}`)).theme, "enchantment");
        });
        const start = await createScene(story.id, "Start", false);
        const end = await createScene(story.id, "End", true);
        const otherStory = await createStory(`Other HTTP test ${Date.now()}`);
        const otherScene = await createScene(otherStory.id, "Other ending", true);

        await t.test("publication without a start is refused", async () => {
            const result = await request(`/stories/${story.id}/publish`, "POST", undefined, 409);
            assert.equal(result.details.missingStart, true);
        });

        await request(`/stories/${story.id}/start-scene`, "PATCH", { sceneId: start.id });

        await t.test("unreachable ending and dead end are reported", async () => {
            const result = await request(`/stories/${story.id}/publish`, "POST", undefined, 409);
            assert.ok(result.details.unreachable.some(scene => scene.id === end.id));
            assert.ok(result.details.deadEnds.some(scene => scene.id === start.id));
            assert.equal((await request(`/stories/${story.id}`)).published, false);
        });

        await t.test("cross-story choice is rejected with 400", async () => {
            await request(`/scenes/${start.id}/choices`, "POST", { text: "Invalid", toSceneId: otherScene.id }, 400);
            assert.deepEqual(await request(`/scenes/${start.id}/choices`), []);
        });

        const choice = await request(`/scenes/${start.id}/choices`, "POST", { text: "Finish", toSceneId: end.id }, 201);

        await t.test("fixed story publishes", async () => {
            const result = await request(`/stories/${story.id}/publish`, "POST");
            assert.equal(result.published, true);
        });

        await t.test("illegal move is rejected with 409 and position is unchanged", async () => {
            const play = await request(`/stories/${story.id}/playthroughs`, "POST", undefined, 201);
            assert.equal(play.currentSceneId, start.id);
            const moved = await request(`/playthroughs/${play.id}/advance`, "POST", { choiceId: choice.id });
            assert.equal(moved.currentSceneId, end.id);
            await request(`/playthroughs/${play.id}/advance`, "POST", { choiceId: choice.id }, 409);
            const saved = await request(`/playthroughs/${play.id}`);
            assert.equal(saved.currentSceneId, end.id);
            assert.equal(saved.currentScene.isEnding, true);
            assert.equal(saved.story.theme, "darkness");
        });
    } finally {
        try {
            for (const id of storyIds) await request(`/stories/${id}`, "DELETE", undefined, 204);
        } finally {
            await new Promise(resolve => server.close(resolve));
            await prisma.$disconnect();
        }
    }
});

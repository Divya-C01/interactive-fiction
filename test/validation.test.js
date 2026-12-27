import test from "node:test";
import assert from "node:assert/strict";
import { validateStory } from "../src/validation.js";

function scene(id, isEnding, destinations = []) {
    return { id, title: `Scene ${id}`, isEnding,
        choicesFrom: destinations.map((toSceneId, i) => ({ id: id * 100 + i, toSceneId })) };
}

test("a complete branching story passes validation", () => {
    const result = validateStory({ startSceneId: 1, scenes: [scene(1, false, [2, 3]), scene(2, true), scene(3, true)] });
    assert.deepEqual(result, { missingStart: false, unreachable: [], deadEnds: [], invalidChoices: [] });
});

test("a missing start is detected", () => {
    const result = validateStory({ startSceneId: null, scenes: [scene(1, true)] });
    assert.equal(result.missingStart, true);
});

test("an unreachable ending is reported", () => {
    const result = validateStory({ startSceneId: 1, scenes: [scene(1, false, [2]), scene(2, true), scene(3, true)] });
    assert.deepEqual(result.unreachable, [{ id: 3, title: "Scene 3" }]);
    assert.deepEqual(result.deadEnds, []);
});

test("a reachable non-ending scene without choices is a dead end", () => {
    const result = validateStory({ startSceneId: 1, scenes: [scene(1, false, [2]), scene(2, false)] });
    assert.deepEqual(result.unreachable, []);
    assert.deepEqual(result.deadEnds, [{ id: 2, title: "Scene 2" }]);
});

test("traversal terminates even when choices form a cycle", () => {
    const result = validateStory({ startSceneId: 1, scenes: [scene(1, false, [2]), scene(2, false, [1, 3]), scene(3, true)] });
    assert.deepEqual(result.unreachable, []);
    assert.deepEqual(result.deadEnds, []);
});

test("choices outside the story are rejected by graph validation", () => {
    const result = validateStory({ startSceneId: 1, scenes: [scene(1, false, [99])] });
    assert.deepEqual(result.invalidChoices, [{ id: 100, toSceneId: 99 }]);
});

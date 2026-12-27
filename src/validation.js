export function validateStory(story) {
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

    return { missingStart, unreachable, deadEnds, invalidChoices };
}

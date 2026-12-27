import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { prisma } from './db.js';
import { validateStory } from './validation.js';
import { stories } from './stories.js';

function checkGraph(graph) {
    const result = validateStory(graph);
    if (result.missingStart || result.unreachable.length || result.deadEnds.length || result.invalidChoices.length) {
        throw new Error(`Invalid story: ${graph.title}`);
    }
}

function matchesEntry(story, entry) {
    if (story.title !== entry.title || story.theme !== entry.theme ||
        story.summary !== entry.summary || !story.published ||
        story.scenes.length !== entry.scenes.length) return false;

    const scenes = entry.scenes.map(([title, body, isEnding = false]) =>
        story.scenes.find(scene => scene.title === title && scene.body === body && scene.isEnding === isEnding)
    );
    if (scenes.some(scene => !scene) || new Set(scenes.map(scene => scene.id)).size !== scenes.length ||
        story.startSceneId !== scenes[0].id) return false;

    const choices = scenes.flatMap(scene => scene.choicesFrom);
    if (choices.length !== entry.choices.length) return false;
    return entry.choices.every(([from, to, text]) =>
        scenes[from].choicesFrom.some(choice => choice.toSceneId === scenes[to].id && choice.text === text)
    );
}

async function seedStory(entry) {
    await prisma.$transaction(async tx => {
        const candidates = await tx.story.findMany({
            where: { title: entry.title },
            include: { scenes: { include: { choicesFrom: true } } }
        });
        const existing = candidates.find(story => matchesEntry(story, entry));
        if (existing) {
            checkGraph(existing);
            console.log(`Already exists: ${entry.title}`);
            return;
        }

        const story = await tx.story.create({
            data: { title: entry.title, summary: entry.summary, theme: entry.theme }
        });
        const ids = [];

        for (const [title, body, isEnding = false] of entry.scenes) {
            const scene = await tx.scene.create({ data: { title, body, isEnding, storyId: story.id } });
            ids.push(scene.id);
        }
        for (const [from, to, text] of entry.choices) {
            await tx.choice.create({ data: { text, fromSceneId: ids[from], toSceneId: ids[to] } });
        }

        const graph = await tx.story.findUnique({
            where: { id: story.id },
            include: { scenes: { include: { choicesFrom: true } } }
        });
        graph.startSceneId = ids[0];
        checkGraph(graph);
        await tx.story.update({ where: { id: story.id }, data: { startSceneId: ids[0], published: true } });
        console.log(`Created: ${entry.title} (${entry.theme})`);
    }, { timeout: 20000 });
}

async function cleanOldStories() {
    const library = await prisma.story.findMany({
        include: { scenes: { include: { choicesFrom: true } } },
        orderBy: { id: 'asc' }
    });
    const keep = [];
    for (const entry of stories) {
        const match = library.find(story => matchesEntry(story, entry));
        if (!match) throw new Error(`Cannot clean: missing complete featured story ${entry.title}.`);
        checkGraph(match);
        keep.push(match.id);
    }
    const extra = library.filter(story => !keep.includes(story.id));
    if (!extra.length) {
        console.log('Library already contains only the six featured stories.');
        return;
    }
    console.log('\nThe following stories and their scenes, choices and saved playthroughs will be deleted:');
    console.table(extra.map(story => ({ id: story.id, title: story.title, scenes: story.scenes.length, published: story.published })));
    const prompt = createInterface({ input: stdin, output: stdout });
    let answer;
    try {
        answer = await prompt.question('Type DELETE to remove every listed story, or press Enter to keep them: ');
    } finally {
        prompt.close();
    }
    if (answer !== 'DELETE') {
        console.log('Cleanup cancelled. No existing stories were deleted.');
        return;
    }
    const ids = extra.map(story => story.id);
    await prisma.$transaction([
        prisma.playthrough.deleteMany({ where: { storyId: { in: ids } } }),
        prisma.story.deleteMany({ where: { id: { in: ids } } })
    ]);
    console.log(`Removed ${ids.length} old stories. The six featured stories remain.`);
}

async function main() {
    for (const entry of stories) await seedStory(entry);
    if (process.argv.includes('--clean')) await cleanOldStories();
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
}).finally(async () => {
    await prisma.$disconnect();
});

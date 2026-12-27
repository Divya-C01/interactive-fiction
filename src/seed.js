import { prisma } from './db.js';
import { validateStory } from './validation.js';

const title = 'The Last Departure — Sample Adventure';

const scenes = [
    ['The Last Platform', 'The station clock has stopped at 11:59. An empty train waits beyond the mist. Your ticket has a name printed on it, but it is not yours.', false],
    ['The Ticket Window', 'A clerk sits behind dusty glass. She turns over a photograph and whispers, "You have been here before."', false],
    ['The Empty Carriage', 'Every seat is empty, except for a coat folded neatly beneath a flickering light. The doors lock behind you.', false],
    ['The Signal Room', 'An old radio repeats tomorrow\'s date. One lever points toward daylight. Another points toward the tunnel.', false],
    ['The Conductor', 'The conductor checks your ticket without looking at it. "You can still choose," he says.', false],
    ['The Locked Door', 'A metal door separates the last carriage from the engine. A warning is scratched into the paint: DO NOT LOOK BACK.', false],
    ['The Morning Train', 'You step off into the first sunlight. The station is gone, but the ticket in your hand finally bears your own name.', true],
    ['The Lost Passenger', 'The train stops beside a deserted platform. A photograph falls from your pocket. You recognize the person waiting in it.', true],
    ['The Endless Station', 'The clocks begin ticking again. When the doors open, you are standing on the same platform, one minute before midnight.', true]
];

const choices = [
    [0, 1, 'Ask about the name on the ticket'],
    [0, 2, 'Board the waiting train'],
    [1, 3, 'Follow the clerk into the signal room'],
    [1, 4, 'Ask to speak with the conductor'],
    [2, 4, 'Search for the conductor'],
    [2, 5, 'Try the locked door at the rear'],
    [3, 6, 'Pull the lever toward daylight'],
    [3, 8, 'Pull the lever toward the tunnel'],
    [4, 6, 'Give the conductor your ticket'],
    [4, 7, 'Refuse to leave without answers'],
    [5, 7, 'Open the door and look behind you'],
    [5, 8, 'Stay inside as the train enters the tunnel']
];

async function main() {
    await prisma.$transaction(async tx => {
        const existing = await tx.story.findFirst({ where: { title } });
        if (existing) {
            console.log('Sample story already exists.');
            return;
        }

        const story = await tx.story.create({
            data: {
                title,
                summary: 'A midnight train, a borrowed ticket, and a choice between three endings.',
                theme: 'enigma'
            }
        });

        const ids = [];
        for (const [sceneTitle, body, isEnding] of scenes) {
            const scene = await tx.scene.create({
                data: { title: sceneTitle, body, isEnding, storyId: story.id }
            });
            ids.push(scene.id);
        }

        for (const [from, to, text] of choices) {
            await tx.choice.create({
                data: { text, fromSceneId: ids[from], toSceneId: ids[to] }
            });
        }

        const graph = await tx.story.findUnique({
            where: { id: story.id },
            include: { scenes: { include: { choicesFrom: true } } }
        });
        graph.startSceneId = ids[0];
        const result = validateStory(graph);
        if (result.missingStart || result.unreachable.length || result.deadEnds.length || result.invalidChoices.length) {
            throw new Error("Invalid sample story");
        }

        await tx.story.update({
            where: { id: story.id },
            data: { startSceneId: ids[0], published: true }
        });
        console.log(`Created sample story: ${title}`);
    });
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
}).finally(async () => {
    await prisma.$disconnect();
});

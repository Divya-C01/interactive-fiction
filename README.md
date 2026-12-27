# Folio — Interactive Fiction

**Divya Chaudhary · EPITA · Web Programming 2**

Create, publish and play branching stories. Folio combines a vanilla JavaScript interface with an Express API, Prisma and SQLite. The main technical focus is server-side validation and persistent game state.

**Self-assessed level: 18/20.** The implementation includes the three server-side rules, structured graph validation, bounded pagination and automated unit and HTTP tests.

## Run the project

Requires Node.js 24 and npm. From a clean clone:

```bash
npm install
npm run setup
npm start
```

Open <http://localhost:3000>. Setup generates the Prisma client, applies six migrations and seeds six published adventures (60 scenes, 90 choices and 18 endings). The database is local and is not committed.

To run the tests: `npm test` (after setup).

**Video demonstration:** (https://youtu.be/iwUgoUtCnjs)

## Backend: three essential rules

| Rule | Implementation |
| --- | --- |
| Choices belong to one story | `POST /api/scenes/:id/choices` checks both scenes' story IDs. Cross-story choices return **400**. |
| The server owns the game state | `POST /api/playthroughs/:id/advance` accepts a choice ID, not a destination. It compares the choice's source with the stored current scene. An illegal move returns **409**, not 400, because it conflicts with the current game state. The saved position remains unchanged. |
| A broken story cannot be published | `POST /api/stories/:id/publish` refuses missing starts, unreachable scenes, non-ending dead ends and invalid destinations with **409** and structured details. |

Publication uses depth-first search (`src/validation.js`). A `Map` indexes scenes, a stack holds pending IDs, and a `Set` prevents revisiting scenes in cycles. Time complexity is **O(V + E)** for V scenes and E choices.

## Database and API decisions

- **Story:** owns its scenes; the starting scene is nullable so authors can create drafts before writing scenes.
- **Scene and Choice:** `StoryScenes` and `StoryStartScene` distinguish ownership from the starting point. `ChoicesFromScene` and `ChoicesToScene` distinguish outgoing from incoming choices.
- **Playthrough:** `CurrentStory` and `CurrentScene` associate saved progress with a story and its current scene.

| Relation | Deletion policy in Prisma schema |
| --- | --- |
| Scene → Story | Cascade: remove scenes with their story. |
| Story → starting Scene | SetNull: keep the story if its starting reference is removed. |
| Choice → source / target Scene | Cascade: prevent orphaned choices. |
| Playthrough → current Scene | Cascade; the API protects active positions from individual scene deletion. |
| Playthrough → Story | Restrict (default); story deletion explicitly removes playthroughs first, in a transaction. |

Individual scene deletion returns 409 if the scene is a start, has connected choices or is used by a playthrough. The API validates inputs, returns 201 for creation and empty 204 responses for deletion, and uses a final JSON 404 layer followed by error middleware (`P2002` → 409, `P2025` → 404). Story search and publication filters support pagination capped at 20 results per page.

## Verification

**13/13 tests passed**, including a clean-clone run with all six migrations applied (before the final expansion of the seed collection).

- Unit tests: valid graphs, missing starts, unreachable scenes, dead ends, cycles and invalid destinations.
- HTTP tests: cross-story choices, publication refusal and success, illegal movement with unchanged position, and theme validation/persistence.

The library, story editor, scene editor and player also support six selectable genre atmospheres. These reuse the same backend logic.

## Development and contributions

**Divya Chaudhary:** My primary learning and development focus was backend programming, particularly database relationships, Prisma queries, Express routes, HTTP responses and server-side validation. The backend was developed incrementally while occasionally AI-assisted support and amost constant guidance for learning new concepts, debugging and implementation support, followed by local testing and Git commits. AI was used extensively for frontend development, UI/UX, visual assets and assistance with automated testing and story content. I performed local integration and functional verification.

## Known limitations

Drafts can be previewed. Editing a published story does not automatically unpublish it; publication validation should be run again after structural changes. Concurrent moves are not protected against races. The clean-install npm audit reported two high-severity dependency findings, not yet resolved. Optional graph visualization and JSON import/export are not implemented.

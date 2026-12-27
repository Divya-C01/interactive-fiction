const app = document.querySelector('#app');
let libraryPage = 1;
let librarySearch = '';
let libraryFilter = '';
let totalStories = 0;
let navigationId = 0;

const themes = [
    { id: 'darkness', name: 'Darkness', genre: 'Horror & supernatural', symbol: '✦' },
    { id: 'enchantment', name: 'Enchantment', genre: 'Magic & fantasy', symbol: '✧' },
    { id: 'odyssey', name: 'Odyssey', genre: 'Adventure & survival', symbol: '✳' },
    { id: 'everyday', name: 'Everyday', genre: 'Life & romance', symbol: '❋' },
    { id: 'beyond', name: 'Beyond', genre: 'Science fiction', symbol: '✶' },
    { id: 'enigma', name: 'Enigma', genre: 'Mystery & crime', symbol: '◆' }
];

function getTheme(id) {
    return themes.find(theme => theme.id === id) || themes.find(theme => theme.id === 'everyday');
}

function themePicker(value = 'everyday') {
    const selected = getTheme(value).id;
    return `<fieldset class="theme-picker"><legend>Choose an atmosphere</legend><div class="theme-options">${themes.map(theme => `
        <label class="theme-option">
            <input type="radio" name="theme" value="${theme.id}" ${theme.id === selected ? 'checked' : ''} required>
            <span class="theme-card"><img src="/themes/${theme.id}.webp" alt="" loading="lazy"><span class="theme-card-text"><strong>${theme.name}</strong><small>${theme.genre}</small></span></span>
        </label>`).join('')}</div></fieldset>`;
}

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
}

async function request(url, options = {}) {
    let response;
    try {
        response = await fetch(url, {
            ...options,
            headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers }
        });
    } catch {
        throw new Error('Cannot connect to the server.');
    }

    if (response.status === 204) return null;
    if (url.startsWith('/api/stories?') && response.ok) {
        const count = response.headers.get('X-Total-Count');
        if (count === null) throw new Error('The server is missing the pagination update. Restart with the latest src/server.js.');
        totalStories = Number(count);
    }
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
        const error = new Error(result.error || `Request failed (${response.status}): ${url}`);
        error.details = result.details;
        error.status = response.status;
        throw error;
    }
    return result;
}

function notice(message = '', type = '') {
    const target = document.querySelector('#notice');
    if (!target) return;
    target.className = `status ${type}`;
    target.textContent = message;
}

function showError(error) {
    const target = document.querySelector('#notice');
    if (!target) {
        viewError(error);
        return;
    }
    target.className = 'status error';
    target.replaceChildren();
    const text = document.createElement('strong');
    text.textContent = error.message || 'Something went wrong.';
    target.append(text);
    const details = error.details;
    if (!details) return;
    const items = [];
    if (details.missingStart) items.push('Select a starting Scene.');
    for (const scene of details.unreachable || []) items.push(`Unreachable: ${scene.title} (Scene ${scene.id})`);
    for (const scene of details.deadEnds || []) items.push(`No choices and not an ending: ${scene.title} (Scene ${scene.id})`);
    for (const choice of details.invalidChoices || []) items.push(`Invalid destination in Choice ${choice.id} (Scene ${choice.toSceneId})`);
    if (items.length) {
        const list = document.createElement('ul');
        for (const item of items) {
            const li = document.createElement('li');
            li.textContent = item;
            list.append(li);
        }
        target.append(list);
    }
}

function setLoading() {
    app.innerHTML = '<p class="loading">Loading…</p>';
}

function sectionHeading(label, title, description = '') {
    return `<div class="page-head"><div class="eyebrow">${escapeHtml(label)}</div><h1>${escapeHtml(title)}</h1>${description ? `<p class="muted">${escapeHtml(description)}</p>` : ''}</div>`;
}

function viewError(error) {
    app.innerHTML = `${sectionHeading('Error', 'Unable to open this page')}<div id="notice" class="status error"></div><a class="button secondary" href="#library">Back to library</a>`;
    showError(error);
}

async function showLibrary(token) {
    app.innerHTML = `${sectionHeading('The reading room / 01', 'Stories worth getting lost in.', 'Read an adventure, follow its paths, or write a world of your own.')}
        <div class="layout library-layout">
            <section>
                <div class="shelf-heading"><h2>On the shelf</h2><span class="muted">The collection</span></div>
                <form id="search-stories" class="panel soft row">
                    <input aria-label="Search titles" name="q" placeholder="Search stories" value="${escapeHtml(librarySearch)}" style="flex:1;min-width:160px">
                    <select aria-label="Publication status" name="published" style="width:auto"><option value="" ${libraryFilter === '' ? 'selected' : ''}>All stories</option><option value="true" ${libraryFilter === 'true' ? 'selected' : ''}>Published</option><option value="false" ${libraryFilter === 'false' ? 'selected' : ''}>Drafts</option></select>
                    <button class="secondary">Search</button>
                </form>
                <div id="stories" class="grid"><p class="loading">Loading stories…</p></div>
                <div id="pagination" class="row actions"></div>
            </section>
            <aside class="panel writing-desk">
                <span class="eyebrow">The writing desk</span>
                <h2>Start a new story.</h2><p class="muted">A title, a premise, and a world to explore.</p>
                <form id="new-story">
                    <div class="field"><label for="story-title">Title</label><input id="story-title" name="title" required maxlength="120" placeholder="A story title"></div>
                    <div class="field"><label for="story-summary">Summary</label><textarea id="story-summary" name="summary" placeholder="What is the story about?"></textarea></div>
                    ${themePicker()}
                    <button type="submit">Create Story</button>
                </form>
                <div id="notice" role="status" aria-live="polite"></div>
            </aside>
        </div>`;

    document.querySelector('#new-story').addEventListener('submit', async event => {
        event.preventDefault();
        const form = event.currentTarget;
        const button = form.querySelector('button');
        button.disabled = true;
        notice('Creating Story…');
        try {
            const story = await request('/api/stories', {
                method: 'POST',
                body: JSON.stringify({ title: form.elements.title.value, summary: form.elements.summary.value, theme: form.elements.theme.value })
            });
            location.hash = `#story/${story.id}`;
        } catch (error) {
            showError(error);
            button.disabled = false;
        }
    });

    document.querySelector('#search-stories').addEventListener('submit', event => {
        event.preventDefault();
        librarySearch = event.currentTarget.elements.q.value.trim();
        libraryFilter = event.currentTarget.elements.published.value;
        libraryPage = 1;
        showLibrary(++navigationId).catch(viewError);
    });

    document.querySelector('#search-stories select').addEventListener('change', event => {
        event.currentTarget.form.requestSubmit();
    });

    const q = new URLSearchParams({ page: libraryPage, perPage: 12 });
    if (librarySearch) q.set('q', librarySearch);
    if (libraryFilter) q.set('published', libraryFilter);
    const stories = await request(`/api/stories?${q}`);
    if (token !== navigationId) return;
    document.querySelector('#stories').innerHTML = stories.length
        ? stories.map(story => `<article class="story-card"><div class="book-cover genre-${getTheme(story.theme).id}"><div class="book-top"><span>Folio / ${String(story.id).padStart(2, '0')}</span><span class="book-symbol" aria-hidden="true">${getTheme(story.theme).symbol}</span></div><h2>${escapeHtml(story.title)}</h2><span class="book-bottom">${getTheme(story.theme).name} / Interactive fiction</span></div><div class="book-info"><div class="row between"><span class="tag ${story.published ? '' : 'draft'}">${story.published ? 'Published' : 'Draft'}</span></div><p class="muted">${escapeHtml(story.summary || 'A story waiting to be written.')}</p><div class="row"><button data-play="${story.id}">${story.published ? 'Read story' : 'Preview'}</button><a class="button secondary" href="#story/${story.id}">Edit</a></div></div></article>`).join('')
        : '<p class="empty">No stories found. Create your first story using the form.</p>';
    document.querySelectorAll('[data-play]').forEach(button => button.addEventListener('click', () => startPlay(Number(button.dataset.play), button)));

    const pagination = document.querySelector('#pagination');
    pagination.innerHTML = `<button id="previous" class="secondary" ${libraryPage === 1 ? 'disabled' : ''}>Previous</button><span class="muted">Page ${libraryPage}</span><button id="next" class="secondary" ${libraryPage * 12 >= totalStories ? 'disabled' : ''}>Next</button>`;
    pagination.querySelector('#previous').addEventListener('click', () => { libraryPage--; showLibrary(++navigationId).catch(viewError); });
    pagination.querySelector('#next').addEventListener('click', () => { libraryPage++; showLibrary(++navigationId).catch(viewError); });
}

async function startPlay(storyId, button) {
    if (button) button.disabled = true;
    notice('Starting game…');
    try {
        const play = await request(`/api/stories/${storyId}/playthroughs`, { method: 'POST' });
        location.hash = `#play/${play.id}`;
    } catch (error) {
        if (document.querySelector('#notice')) showError(error);
        else alert(error.message);
        if (button) button.disabled = false;
    }
}

async function showStory(id, token) {
    setLoading();
    const story = await request(`/api/stories/${id}`);
    if (token !== navigationId) return;
    const scenes = await request(`/api/stories/${id}/scenes`);
    if (token !== navigationId) return;
    const sceneOptions = scenes.map(scene => `<option value="${scene.id}" ${scene.id === story.startSceneId ? 'selected' : ''}>${escapeHtml(scene.title)}</option>`).join('');

    app.innerHTML = `${sectionHeading('Story editor', story.title, story.summary || 'Build the Scenes and connect them with Choices.')}
        <div class="row actions"><a class="button secondary" href="#library">← Library</a><button id="preview" class="secondary">Play / Preview</button><span class="tag ${story.published ? '' : 'draft'}">${story.published ? 'Published' : 'Draft'}</span></div>
        <div id="notice" role="status" aria-live="polite"></div>
        <div class="layout">
            <section>
                <div class="panel"><h2>Scenes <span class="muted">(${scenes.length})</span></h2>
                    ${scenes.length ? scenes.map(scene => `<article class="scene-item">
                        <div class="row between"><h3>${escapeHtml(scene.title)}</h3><div class="row">${scene.id === story.startSceneId ? '<span class="tag">Start</span>' : ''}${scene.isEnding ? '<span class="tag ending">Ending</span>' : ''}</div></div>
                        <p class="muted">${escapeHtml(scene.body.slice(0, 170))}</p>
                        <div class="row"><a class="button secondary" href="#scene/${scene.id}">Edit Scene & Choices</a></div>
                    </article>`).join('') : '<p class="empty">No Scenes yet. Add the opening Scene to begin.</p>'}
                </div>
                <div class="panel"><h2>Add a Scene</h2><form id="new-scene">
                    <div class="field"><label for="scene-title">Title</label><input id="scene-title" name="title" required></div>
                    <div class="field"><label for="scene-body">Scene text</label><textarea id="scene-body" name="body" required></textarea></div>
                    <div class="field checkbox"><input id="scene-ending" type="checkbox" name="isEnding"><label for="scene-ending">This is an ending</label></div>
                    <button>Add Scene</button></form></div>
            </section>
            <aside>
                <div class="panel"><h2>Story details</h2><form id="edit-story">
                    <div class="field"><label for="edit-title">Title</label><input id="edit-title" name="title" required value="${escapeHtml(story.title)}"></div>
                    <div class="field"><label for="edit-summary">Summary</label><textarea id="edit-summary" name="summary">${escapeHtml(story.summary || '')}</textarea></div>
                    ${themePicker(story.theme)}
                    <div class="row"><button class="secondary">Save details</button><button type="button" class="danger" id="delete-story">Delete Story</button></div></form></div>
                <div class="panel"><h2>Starting Scene</h2><form id="start-scene">
                    <div class="field"><label for="start-scene-select">Where should the player begin?</label><select id="start-scene-select" name="sceneId" required ${scenes.length ? '' : 'disabled'}><option value="">Select a Scene</option>${sceneOptions}</select></div>
                    <div class="row"><button class="secondary" ${scenes.length ? '' : 'disabled'}>Save Starting Scene</button>${story.startSceneId != null ? '<button type="button" class="secondary" id="clear-start">Clear</button>' : ''}</div></form><hr class="divider"><button id="publish">Publish Story</button>
                    <p class="muted">Publishing checks all paths and unfinished Scenes.</p></div>
            </aside>
        </div>`;

    document.querySelector('#preview').addEventListener('click', event => startPlay(story.id, event.currentTarget));
    document.querySelector('#delete-story').addEventListener('click', async event => {
        if (!confirm('Delete this Story and all its Scenes, Choices and Playthroughs?')) return;
        const button = event.currentTarget;
        button.disabled = true;
        notice('Deleting Story…');
        try {
            await request(`/api/stories/${id}`, { method: 'DELETE' });
            libraryPage = 1;
            location.hash = '#library';
        } catch (error) { showError(error); button.disabled = false; }
    });
    document.querySelector('#edit-story').addEventListener('submit', async event => {
        event.preventDefault();
        const form = event.currentTarget;
        const button = form.querySelector('button');
        button.disabled = true;
        notice('Saving Story…');
        try {
            await request(`/api/stories/${id}`, { method: 'PATCH', body: JSON.stringify({ title: form.elements.title.value, summary: form.elements.summary.value, theme: form.elements.theme.value }) });
            await showStory(id, ++navigationId);
            notice('Story saved.', 'success');
        } catch (error) { showError(error); }
        finally { button.disabled = false; }
    });
    document.querySelector('#new-scene').addEventListener('submit', async event => {
        event.preventDefault();
        const form = event.currentTarget;
        const button = form.querySelector('button');
        button.disabled = true;
        notice('Creating Scene…');
        try {
            const scene = await request(`/api/stories/${id}/scenes`, {
                method: 'POST',
                body: JSON.stringify({ title: form.elements.title.value, body: form.elements.body.value, isEnding: form.elements.isEnding.checked })
            });
            location.hash = `#scene/${scene.id}`;
        } catch (error) { showError(error); }
        finally { button.disabled = false; }
    });
    document.querySelector('#start-scene').addEventListener('submit', async event => {
        event.preventDefault();
        const value = event.currentTarget.elements.sceneId.value;
        if (!value) { notice('Select a starting Scene first.', 'error'); return; }
        const button = event.currentTarget.querySelector('button');
        button.disabled = true;
        notice('Saving Starting Scene…');
        try {
            await request(`/api/stories/${id}/start-scene`, { method: 'PATCH', body: JSON.stringify({ sceneId: Number(value) }) });
            await showStory(id, ++navigationId);
            notice('Starting Scene saved.', 'success');
        } catch (error) { showError(error); }
        finally { button.disabled = false; }
    });
    document.querySelector('#clear-start')?.addEventListener('click', async event => {
        const button = event.currentTarget;
        button.disabled = true;
        notice('Clearing Starting Scene…');
        try {
            await request(`/api/stories/${id}/start-scene`, { method: 'PATCH', body: JSON.stringify({ sceneId: null }) });
            await showStory(id, ++navigationId);
            notice('Starting Scene cleared.', 'success');
        } catch (error) { showError(error); button.disabled = false; }
    });
    document.querySelector('#publish').addEventListener('click', async event => {
        const button = event.currentTarget;
        button.disabled = true;
        notice('Checking the Story…');
        try {
            await request(`/api/stories/${id}/publish`, { method: 'POST' });
            await showStory(id, ++navigationId);
            notice('Story published successfully.', 'success');
        } catch (error) { showError(error); button.disabled = false; }
    });
}

async function showScene(id, token) {
    setLoading();
    const scene = await request(`/api/scenes/${id}`);
    const story = await request(`/api/stories/${scene.storyId}`);
    const scenes = await request(`/api/stories/${scene.storyId}/scenes`);
    if (token !== navigationId) return;
    const choices = scene.choicesFrom || [];
    const options = scenes.map(target => `<option value="${target.id}">${escapeHtml(target.title)}</option>`).join('');
    const titleById = new Map(scenes.map(s => [s.id, s.title]));

    app.innerHTML = `${sectionHeading('Scene editor', scene.title, `Part of ${story.title}`)}
        <div class="row actions"><a class="button secondary" href="#story/${story.id}">← Story editor</a><span class="tag ${scene.isEnding ? 'ending' : 'draft'}">${scene.isEnding ? 'Ending' : 'Regular Scene'}</span></div>
        <div id="notice" role="status" aria-live="polite"></div>
        <div class="layout"><section>
            <div class="panel"><h2>Edit Scene</h2><form id="edit-scene">
                <div class="field"><label for="edit-scene-title">Title</label><input id="edit-scene-title" name="title" required value="${escapeHtml(scene.title)}"></div>
                <div class="field"><label for="edit-scene-body">Story text</label><textarea id="edit-scene-body" name="body" required>${escapeHtml(scene.body)}</textarea></div>
                <div class="field checkbox"><input id="edit-scene-ending" name="isEnding" type="checkbox" ${scene.isEnding ? 'checked' : ''}><label for="edit-scene-ending">This is an ending</label></div>
                <div class="row"><button>Save Scene</button><button type="button" class="danger" id="delete-scene">Delete Scene</button></div>
            </form></div>
            <div class="panel"><h2>Choices</h2>
                ${choices.length ? choices.map(choice => `<div class="choice-item"><span><strong>${escapeHtml(choice.text)}</strong><br><span class="muted">→ ${escapeHtml(titleById.get(choice.toSceneId) || `Scene ${choice.toSceneId}`)}</span></span><button class="danger" data-delete-choice="${choice.id}">Delete</button></div>`).join('') : '<p class="muted">No Choices yet. Add one, or mark this Scene as an ending.</p>'}
            </div>
        </section><aside><div class="panel"><h2>Add a Choice</h2><form id="new-choice">
            <div class="field"><label for="choice-text">Choice text</label><input id="choice-text" name="text" placeholder="Open the door" required></div>
            <div class="field"><label for="choice-target">Destination Scene</label><select id="choice-target" name="toSceneId" required><option value="" disabled selected>Choose a destination…</option>${options}</select></div>
            <button ${scenes.length ? '' : 'disabled'}>Add Choice</button>
        </form></div></aside></div>`;

    document.querySelector('#edit-scene').addEventListener('submit', async event => {
        event.preventDefault();
        const form = event.currentTarget;
        const button = form.querySelector('button');
        button.disabled = true;
        notice('Saving Scene…');
        try {
            await request(`/api/scenes/${id}`, { method: 'PATCH', body: JSON.stringify({ title: form.elements.title.value, body: form.elements.body.value, isEnding: form.elements.isEnding.checked }) });
            await showScene(id, ++navigationId);
            notice('Scene saved.', 'success');
        } catch (error) { showError(error); }
        finally { button.disabled = false; }
    });
    document.querySelector('#new-choice').addEventListener('submit', async event => {
        event.preventDefault();
        const form = event.currentTarget;
        const button = form.querySelector('button');
        button.disabled = true;
        notice('Adding Choice…');
        try {
            await request(`/api/scenes/${id}/choices`, { method: 'POST', body: JSON.stringify({ text: form.elements.text.value, toSceneId: Number(form.elements.toSceneId.value) }) });
            await showScene(id, ++navigationId);
            notice('Choice added.', 'success');
        } catch (error) { showError(error); }
        finally { button.disabled = false; }
    });
    document.querySelectorAll('[data-delete-choice]').forEach(button => button.addEventListener('click', async () => {
        if (!confirm('Delete this Choice?')) return;
        notice('Deleting Choice…');
        try {
            await request(`/api/choices/${button.dataset.deleteChoice}`, { method: 'DELETE' });
            await showScene(id, ++navigationId);
            notice('Choice deleted.', 'success');
        } catch (error) { showError(error); }
    }));
    document.querySelector('#delete-scene').addEventListener('click', async () => {
        if (!confirm('Delete this Scene? Connected Choices and active Playthroughs may prevent deletion.')) return;
        notice('Deleting Scene…');
        try {
            await request(`/api/scenes/${id}`, { method: 'DELETE' });
            location.hash = `#story/${story.id}`;
        } catch (error) { showError(error); }
    });
}

async function showPlay(id, token) {
    setLoading();
    const play = await request(`/api/playthroughs/${id}`);
    if (token !== navigationId) return;
    const scene = play.currentScene;
    const theme = getTheme(play.story?.theme);
    document.body.dataset.playerTheme = theme.id;
    const choices = scene.choicesFrom || [];
    app.innerHTML = `<div class="player-nav row between"><a class="button secondary" href="#library">← Library</a><span class="player-meta">${escapeHtml(play.story?.title || 'Interactive story')} <span aria-hidden="true">·</span> ${theme.name}</span></div>
        <div id="notice" role="status" aria-live="polite"></div>
        <article class="play-scene"><div class="eyebrow chapter-label">${scene.isEnding ? 'The end' : 'The story continues'}</div><div class="chapter-ornament" aria-hidden="true">${theme.symbol}</div><h1>${escapeHtml(scene.title)}</h1>
        <p class="prose">${escapeHtml(scene.body)}</p><hr class="divider">
        ${scene.isEnding ? '<p class="tag ending">You have reached an ending</p>' : ''}
        <div id="play-choices">${choices.map(choice => `<button class="choice-button" data-advance="${choice.id}"><span>${escapeHtml(choice.text)}</span><span aria-hidden="true">→</span></button>`).join('')}</div>
        ${!choices.length && !scene.isEnding ? '<p class="muted">There are no Choices from this Scene yet.</p>' : ''}
        <div class="row actions"><button class="secondary" id="restart">Start over</button><a class="button secondary" href="#story/${play.storyId}">Edit Story</a></div></article><p class="player-session">Playthrough ${play.id} · Your progress is saved</p>`;

    document.querySelectorAll('[data-advance]').forEach(button => button.addEventListener('click', async () => {
        document.querySelectorAll('[data-advance]').forEach(b => b.disabled = true);
        notice('Following your Choice…');
        try {
            await request(`/api/playthroughs/${play.id}/advance`, { method: 'POST', body: JSON.stringify({ choiceId: Number(button.dataset.advance) }) });
            await showPlay(id, ++navigationId);
        } catch (error) {
            showError(error);
            document.querySelectorAll('[data-advance]').forEach(b => b.disabled = false);
        }
    }));
    document.querySelector('#restart').addEventListener('click', event => startPlay(play.storyId, event.currentTarget));
}

async function render() {
    const token = ++navigationId;
    delete document.body.dataset.playerTheme;
    const route = location.hash.replace(/^#/, '') || 'library';
    const [page, idText] = route.split('/');
    const id = Number(idText);
    try {
        if (page === 'story' && Number.isSafeInteger(id) && id > 0) await showStory(id, token);
        else if (page === 'scene' && Number.isSafeInteger(id) && id > 0) await showScene(id, token);
        else if (page === 'play' && Number.isSafeInteger(id) && id > 0) await showPlay(id, token);
        else await showLibrary(token);
    } catch (error) {
        if (token === navigationId) viewError(error);
    }
}

window.addEventListener('hashchange', render);
render();

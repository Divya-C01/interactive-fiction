export const stories = [
    {
        title: 'The Bell Beneath Blackwood',
        theme: 'darkness',
        summary: 'Every night a bell rings beneath the forest. Every morning another house stands empty. Tonight, the bell knows your name.',
        scenes: [
            ['The Last House', 'Blackwood has lost seven families in seven nights. At dusk, the old bell rings beneath the forest, although the village chapel burned down a century ago. Your sister Mara has left a note on the kitchen table: If you hear my voice outside, do not open the door. A lantern waits on the porch. From the abandoned chapel, someone is singing her childhood song.'],
            ['The Ruined Chapel', 'Rain falls through the chapel roof. A ledger rests beside the altar, recording each missing villager and the hour they vanished. The final page bears Mara’s name and yours. Behind the altar, stone steps descend into darkness. A pencilled message in the margin reads: A promise freely returned breaks the debt.'],
            ['The Lantern Path', 'The lantern burns blue as you enter the forest. Footprints lead toward an old well, but none lead away. A woman in a grey coat stands beside the path, holding Mara’s scarf. She says the forest does not steal people. It collects promises. The bell begins its first slow toll.'],
            ['Under the Chapel', 'Below the chapel, dozens of threads stretch from small brass bells into the earth. Each bears a name. The largest bell hangs above a shaft of black water. An inscription explains that the village once promised a life every year in exchange for protection. You hear Mara calling from below.'],
            ['The Keeper', 'The woman in grey opens a silver box containing the original covenant. She is its keeper, bound to remain until someone willingly ends the agreement. She offers two possibilities: return the village’s protection by breaking the covenant, or take responsibility for the debt yourself. She cannot make the decision for you.'],
            ['The Well of Names', 'Reflections of the missing villagers appear in the well. Mara looks up and tells you not to trade your life for hers. A chain runs down into the water toward a bronze seal. The bell is drawing closer to midnight. Somewhere behind you, branches crack in the dark.'],
            ['The Final Toll', 'You reach a clearing where the bell hangs from a dead oak. The bronze seal lies at its roots. The missing villagers stand like shadows beyond the trees. You understand at last that the agreement can be surrendered, inherited, or left untouched. The last toll is about to begin.'],
            ['Morning Without a Bell', 'You surrender the protection promised by the covenant. The bronze seal splits, and the bell falls silent. At sunrise, the missing villagers walk out of the forest, Mara among them. Blackwood will have to face ordinary storms and ordinary dangers again. For the first time in generations, the future belongs to its people.', true],
            ['The New Keeper', 'You accept the debt rather than let the village lose anyone else. Mara and the missing families return home as the keeper’s grey coat settles on your shoulders. You can no longer cross the forest boundary. Each evening you ring a warning instead of a summons, hoping another person will one day end the bargain.', true],
            ['The Empty Village', 'You leave the covenant untouched. The last toll echoes through the trees. At dawn you return to Blackwood, but every door stands open and every hearth is cold. Mara’s note is still on the table. Beneath it, a fresh line has appeared: Tomorrow, the bell will know another name.', true]
        ],
        choices: [
            [0,1,'Investigate the abandoned chapel'], [0,2,'Follow the blue lantern into the woods'],
            [1,3,'Descend behind the altar'], [1,4,'Search for the keeper of the covenant'],
            [2,4,'Ask the woman about the missing families'], [2,5,'Follow the footprints to the well'],
            [3,5,'Follow Mara’s voice toward the water'], [3,6,'Find the source of the largest bell'],
            [4,6,'Carry the covenant to the final toll'], [4,8,'Volunteer to inherit the debt'],
            [5,6,'Retrieve the bronze seal and face the bell'], [5,9,'Flee before midnight'],
            [6,7,'Break the covenant and surrender its protection'], [6,8,'Accept the keeper’s burden'], [6,9,'Leave the bargain untouched']
        ]
    },
    {
        title: 'The City That Forgot the Stars',
        theme: 'enchantment',
        summary: 'A young apprentice discovers why the stars have vanished and must choose how to return light to a kingdom that has forgotten wonder.',
        scenes: [
            ['A Sky Without Stars', 'The city of Lumen has not seen a star in eighty years. At the observatory, your mentor leaves you a glass compass whose needle points upward rather than north. Tonight it glows for the first time. A fox with silver fur watches from the balcony, while a summons bearing the royal seal arrives at your door.'],
            ['The Silver Fox', 'The fox introduces himself as Nox, a keeper of lost constellations. He leads you to a fountain where the water reflects a sky that no longer exists. He says the stars were not stolen; they were hidden to feed the palace’s endless light. He offers to guide you to the celestial gardens.'],
            ['The Lantern Court', 'The queen shows you a map of dark villages beyond the city walls. Long ago, she trapped the stars to prevent a terrible winter. The spell has kept the city warm, but magic is fading elsewhere. She asks you to find a way to undo it without leaving her people in darkness.'],
            ['The Celestial Gardens', 'Thousands of glass flowers glow beneath a dome. Inside each bloom lives a tiny star. The gardener explains that the flowers share their light with the palace through a single golden root. Cut it too quickly and the city’s lanterns will fail. A different arrangement might distribute light across the whole kingdom.'],
            ['The Clockwork Bridge', 'A bridge of bronze and moonstone crosses a valley of clouds. Its gears have stopped. The keeper tells you that the stars once travelled along this route into the sky. You repair the smallest gear, and the bridge hums again. On the other side, the old sky forge shines.'],
            ['The Sky Forge', 'The forge contains a mirror that can divide light without destroying it. An inscription says the mirror requires a community to tend it, not a single ruler. You can bring it to the city council, or return the stars to the sky at once. The compass grows warm in your palm.'],
            ['The Highest Tower', 'From the tower, you see both the glowing city and the dark countryside. The queen waits with the gardeners and villagers. Nox sits at your feet. The golden root is within reach, and the mirror catches the first hint of dawn. This is the moment to decide who will hold the kingdom’s light.'],
            ['A Thousand Small Suns', 'You return the stars gradually and divide the remaining light through the mirror. Villages build their own lantern gardens, and the city learns to share the warmth it once kept for itself. Nox disappears into the newly restored constellation of the fox. The compass finally points north.', true],
            ['The Night Restored', 'You release every star at once. Lumen’s enchanted lamps go dark, and its people spend a cold night lighting ordinary candles. Above them, the sky blooms with constellations. In the years that follow, the kingdom rebuilds its heating and lighting without taking magic from the heavens.', true],
            ['Guardian of the Lanterns', 'You leave the stars in their glass flowers and become their new guardian. The city remains comfortable, but the countryside must wait for change. You keep the mirror locked in the observatory and promise to find a fairer answer. Every night, the silent sky reminds you of the work still unfinished.', true]
        ],
        choices: [
            [0,1,'Follow the silver fox'], [0,2,'Answer the royal summons'],
            [1,3,'Enter the celestial gardens'], [1,4,'Ask how the stars once travelled'],
            [2,3,'Inspect the source of the palace light'], [2,5,'Search the old sky forge for a compromise'],
            [3,4,'Follow the golden root to the bridge'], [3,6,'Bring the gardeners to the highest tower'],
            [4,5,'Cross to the sky forge'], [4,6,'Return to the tower with the bridge restored'],
            [5,6,'Gather the queen and villagers'], [5,9,'Keep the existing enchantment for now'],
            [6,7,'Share the light and release the stars gradually'], [6,8,'Return all the stars to the sky'], [6,9,'Preserve the lantern spell']
        ]
    },
    {
        title: 'The Map Beneath the Mountain',
        theme: 'odyssey',
        summary: 'An incomplete explorer’s map leads to a forgotten valley. Reaching it is only the beginning of the expedition.',
        scenes: [
            ['The Broken Compass', 'An explorer named Ilya vanished twenty years ago while searching for the hidden valley of Aster. Her last map is now in your hands. At the mountain’s foot, your guide offers two routes: a steep ridge before the weather turns, or a longer passage through the old aqueduct. Your pack contains food for three days.'],
            ['The Snow Ridge', 'Wind tears across the ridge. Below, you spot the roof of a stone observatory. A cairn nearby contains Ilya’s initials and a scrap of her journal: The valley is inhabited. Arrival is not discovery. A storm is gathering beyond the summit, making the direct path increasingly risky.'],
            ['The Old Aqueduct', 'Water still runs through the underground aqueduct. On the wall, a carved symbol matches the mark on Ilya’s map. The tunnel divides: a staircase climbs toward a stone observatory, while the water leads toward a village built into the mountain. You can hear voices ahead.'],
            ['The Observatory', 'The observatory holds maps of a lush valley protected from the winter winds. Ilya’s journal reveals that she never vanished: she chose to remain with the people who live there. Her last entry asks future travellers not to publish the route without their permission. A bell rings from the village below.'],
            ['The Hidden Village', 'Villagers welcome you with hot broth and ask why you have come. Ilya, now older, recognizes her map immediately. She explains that outsiders have tried to take the valley’s rare minerals before. The council is willing to hear you, but your expedition must respect its decision.'],
            ['The Storm Shelter', 'The storm arrives faster than expected. You help repair a damaged shelter beside the mountain pass. A village messenger brings news that the western route is collapsing. You can return with the survivors, or continue to the council once the weather clears. Your guide reminds you that discovery is not worth someone’s life.'],
            ['The Council at Dawn', 'At sunrise, the council meets beneath a cedar tree. Ilya presents a proposal for a small, supervised research partnership. Others want the valley to remain private. Your report could bring resources, unwanted attention, or neither. You are asked what you will tell the world beyond the mountain.'],
            ['A Map with Permission', 'You agree to the council’s terms. The expedition returns with a record of the valley’s history and a carefully limited map approved by its inhabitants. A research partnership begins the following spring. Ilya’s name is remembered, but the valley’s people remain the authors of their own future.', true],
            ['The Hidden Valley', 'You decide not to publish the route. Ilya gives you a new compass and thanks you for listening. Your expedition report describes the mountain’s geology and the storm, but leaves the valley unnamed. Some call your journey a failure. You know that finding a place does not give you the right to reveal it.', true],
            ['The Journey Home', 'You turn back with the guide and the villagers travelling through the pass. Everyone reaches shelter before the trail collapses. The expedition ends without a public discovery, but your journal records a valuable lesson: reaching the summit is optional; returning safely is not.', true]
        ],
        choices: [
            [0,1,'Climb the exposed ridge'], [0,2,'Enter the old aqueduct'],
            [1,3,'Investigate the observatory'], [1,5,'Seek shelter before the storm'],
            [2,3,'Follow the staircase upward'], [2,4,'Follow the voices toward the village'],
            [3,4,'Find Ilya in the village'], [3,5,'Help prepare for the storm'],
            [4,6,'Request a meeting with the council'], [4,8,'Respect the request for privacy and leave'],
            [5,6,'Continue after the storm has passed'], [5,9,'Escort everyone back through the pass'],
            [6,7,'Accept the supervised research partnership'], [6,8,'Keep the valley’s location private'], [6,9,'End the expedition and return home']
        ]
    },
    {
        title: 'The Sunday We Stayed',
        theme: 'everyday',
        summary: 'One Sunday, two railway tickets, and a difficult conversation about what it means to move forward without leaving everyone behind.',
        scenes: [
            ['Coffee for Two', 'Your train leaves at six. Tomorrow you begin a new job in another city. At your usual café, your friend Camille arrives with two cups of coffee and a paper bag of pastries. She has been unusually quiet all week. Your phone vibrates with a message from your future manager asking when you will arrive.'],
            ['The Riverside Walk', 'You suggest a walk along the river. Camille admits she is not angry about your departure; she is afraid your friendship will fade into occasional birthday messages. You remember all the ordinary Sundays that once seemed endless. A small bookshop is holding its last open day before renovations.'],
            ['The Phone Call', 'Your future manager explains that the first day is mostly remote onboarding, although arriving tonight would make things easier. There is flexibility if you communicate early. You can ask for more time, or keep the plan you already made. Camille waits outside the café, watching the street.'],
            ['The Bookshop', 'The owner is packing boxes. On a shelf, you find a notebook that you and Camille filled with ideas years ago: places to visit, recipes to try, projects to start. Most pages remain empty. Camille laughs when she reads your promise to make time for one adventure every month.'],
            ['The Unspoken Thing', 'Camille finally says that she has been offered a training position herself, but she is uncertain whether to accept it. You realize both of you are moving toward unfamiliar lives. She does not need you to give up your new job. She needs a friendship that can change shape without disappearing.'],
            ['The Station Clock', 'It is five thirty. The station is crowded, and the departure board shows your train on time. You have enough time to make a plan together, or to request a later arrival from your manager. Camille offers to carry your suitcase to the platform. Neither of you wants the decision to be made by silence.'],
            ['A Promise That Fits', 'You sit on a station bench with the old notebook open between you. Instead of making impossible promises, you discuss dates, travel costs and the time you can realistically give each other. Your phone is ready, your train is approaching, and Camille asks what you want the next chapter to look like.'],
            ['Different Cities, Same Sundays', 'You board the train after agreeing on a monthly Sunday call and a visit whenever your schedules allow. Camille accepts her training position the following week. Months later, a new page in the notebook records your first trip together. Distance has changed your friendship, but it has not ended it.', true],
            ['One More Evening', 'You arrange a later arrival with your manager and exchange the ticket. You and Camille spend the evening cooking a meal from the notebook. The next morning, you leave with a clear plan for staying connected. You did not abandon your future; you made room for a goodbye.', true],
            ['The Quiet Departure', 'You leave on time without discussing what comes next. For a while, both of you are too busy to write. One Sunday, you finally send Camille a photograph of your old notebook and ask whether she is free to talk. The answer comes slowly, but it comes. Even an imperfect goodbye can be followed by a new beginning.', true]
        ],
        choices: [
            [0,1,'Put the phone away and take a walk'], [0,2,'Call your future manager'],
            [1,3,'Visit the old bookshop'], [1,4,'Ask Camille what she is worried about'],
            [2,4,'Return to Camille and talk openly'], [2,5,'Keep the original travel plan'],
            [3,4,'Ask about the unfinished plans in the notebook'], [3,6,'Bring the notebook to the station'],
            [4,6,'Make a realistic plan for staying in touch'], [4,5,'Walk to the station together'],
            [5,6,'Sit down and talk before boarding'], [5,9,'Board without making any further plans'],
            [6,7,'Leave today with a shared plan'], [6,8,'Request a later arrival and stay one more evening'], [6,9,'Say goodbye and take the train']
        ]
    },
    {
        title: 'A Signal from Tomorrow',
        theme: 'beyond',
        summary: 'A research station receives a distress call from itself, dated twenty-four hours in the future. The next decision could change the timeline.',
        scenes: [
            ['Transmission 07:41', 'The research station Meridian orbits an uncharted moon. At 07:41, a distress signal arrives bearing tomorrow’s timestamp and your own voice. The message warns of a reactor surge during an experimental jump. Mission control calls it interference, but the station’s independent diagnostic system has detected an unusual energy pattern.'],
            ['The Signal Archive', 'You compare the transmission with the station’s communication logs. The authentication code is genuine and will not be generated until tomorrow. A second fragment mentions a damaged cooling loop. The archivist suggests that the signal may be evidence of a possible future, not proof of an inevitable one.'],
            ['The Engineering Deck', 'Chief engineer Ren shows you a cooling valve that has been reporting contradictory readings. Replacing it would delay the experiment. The mission director argues that redundant systems should be enough. Ren asks whether you want a detailed diagnostic or a formal emergency review.'],
            ['The Quantum Laboratory', 'The experimental jump system has briefly connected two different moments in time. Its researchers believe tomorrow’s signal could have crossed that connection. A simulation suggests that aborting the experiment would be safe, while an additional diagnostic could allow a smaller, controlled test. The full jump remains poorly understood.'],
            ['The Emergency Council', 'The crew gathers in the observation room. You present the warning and the cooling anomalies. Some want to cancel the experiment; others fear losing years of work. Ren proposes isolating the faulty loop and reducing the power level. The final decision must prioritize the people aboard.'],
            ['The Cooling Loop', 'The diagnostic confirms a failing valve. You isolate it and install a spare. The replacement restores normal readings, but the experimental system is still capable of generating unknown feedback. Ren records the evidence and asks that you report it before the jump is authorized.'],
            ['The Launch Window', 'The repaired station waits for its next orbital window. The moon fills the observation glass. Mission control now knows about the warning and offers three options: cancel the jump, attempt a limited test with independent safeguards, or continue with the original high-energy experiment. The crew waits for your recommendation.'],
            ['A Different Tomorrow', 'You recommend the controlled test. The experimental field opens for a fraction of a second and shuts down safely when the independent monitor detects feedback. Meridian collects enough data to redesign the system. Tomorrow, at 07:41, you send a new message into the archive: We listened.', true],
            ['The Station Endures', 'You cancel the jump and preserve the crew’s safety. The moon’s surface is mapped using conventional instruments while the researchers investigate the warning. The mission is delayed, not destroyed. Months later, a redesigned experiment receives approval after independent review.', true],
            ['The Warning Repeats', 'The original jump proceeds. Unexpected feedback overloads the reactor protection system, forcing the crew to evacuate to the emergency module. Before the station loses power, you transmit a warning through the unstable field. Your voice echoes back from the archive, dated yesterday. The cycle has not yet been broken.', true]
        ],
        choices: [
            [0,1,'Authenticate the future transmission'], [0,2,'Inspect the engineering systems'],
            [1,3,'Consult the quantum researchers'], [1,4,'Call an emergency crew meeting'],
            [2,5,'Investigate the cooling loop'], [2,4,'Request a formal safety review'],
            [3,4,'Present the simulation to the council'], [3,5,'Compare the predictions with real hardware'],
            [4,5,'Authorize the cooling repair'], [4,8,'Recommend cancelling the experiment'],
            [5,6,'Report the repair and review the launch'], [5,8,'Recommend further research before any jump'],
            [6,7,'Authorize only the controlled low-energy test'], [6,8,'Cancel the jump and preserve the station'], [6,9,'Proceed with the original experiment']
        ]
    },
    {
        title: 'The Last Departure',
        theme: 'enigma',
        summary: 'A midnight train, a borrowed ticket, and a passenger who vanished twenty years ago. Every clue points to the same impossible departure.',
        scenes: [
            ['Platform Nine', 'The station clock has stopped at 11:59. An empty train waits beyond the mist. Your ticket bears the name Elise Varenne, a woman who disappeared from this station twenty years ago. A clerk watches you through dusty glass. The conductor signals that the train is about to depart.'],
            ['The Ticket Window', 'The clerk produces an old photograph of Elise standing beside the stationmaster. She disappeared after discovering that a shipment of stolen paintings was being moved on the midnight train. The clerk claims she boarded willingly. A torn page from the station register suggests otherwise.'],
            ['The Empty Carriage', 'Every seat is empty except for a folded coat. Inside its pocket is a receipt for a storage locker and a note: If I do not return, tell them where the paintings went. The date is twenty years old, but the ink looks fresh. You hear footsteps approaching from the next carriage.'],
            ['The Signal Room', 'The signal log records a diversion through an abandoned tunnel on the night Elise vanished. Someone changed the route after the departure was announced. A second entry shows that the same diversion is scheduled tonight. You copy the records and notice a key marked Storage 17.'],
            ['The Conductor', 'The conductor admits that his predecessor helped conceal the stolen paintings. Elise uncovered the arrangement and was threatened into disappearing. He has been waiting for someone carrying her ticket, hoping to pass on the evidence without attracting the people who still profit from the theft.'],
            ['Locker Seventeen', 'The locker contains a ledger, photographs of the missing paintings and a letter from Elise. She escaped under a new identity, but the stolen collection was never recovered. The documents identify the route and the people involved. The stationmaster appears at the end of the corridor and asks you to hand them over.'],
            ['The Final Departure', 'The last announcement echoes through the hall. You can take the evidence to investigators, arrange to meet Elise through the conductor, or leave the dangerous affair behind. The stationmaster insists that reopening the case will hurt innocent people. The documents in your hands tell a different story.'],
            ['The Case Reopened', 'You deliver the evidence to investigators. The stolen paintings are traced, and the old disappearance is reopened. Elise chooses to give a statement through her lawyer. Years of silence end without needing to expose her private life. The station’s clock begins ticking again.', true],
            ['The Passenger Returns', 'With the conductor’s help, you meet Elise in a quiet café. She confirms the documents and agrees to contact investigators on her own terms. You learn why she disappeared and why she was afraid to return. The mystery is no longer a legend; it is a person’s story.', true],
            ['The Unanswered Ticket', 'You leave without pursuing the case. The midnight train departs into the mist, and the station falls quiet. At home, you find the ticket still in your pocket. Elise’s name has not changed. The evidence remains hidden, and the truth will have to wait for someone else.', true]
        ],
        choices: [
            [0,1,'Ask the clerk about Elise'], [0,2,'Board the midnight train'],
            [1,3,'Inspect the old signal records'], [1,4,'Question the conductor'],
            [2,4,'Follow the approaching footsteps'], [2,5,'Use the receipt to find the locker'],
            [3,5,'Open Storage 17'], [3,6,'Take the signal records to the departure hall'],
            [4,5,'Retrieve the evidence the conductor describes'], [4,8,'Ask the conductor to arrange a meeting with Elise'],
            [5,6,'Refuse to surrender the documents'], [5,9,'Leave before the stationmaster reaches you'],
            [6,7,'Give the evidence to investigators'], [6,8,'Contact Elise through the conductor'], [6,9,'Walk away from the investigation']
        ]
    }
];

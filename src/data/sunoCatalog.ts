export interface SunoPersona {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  rootClipId: string;
  clipCount: number;
  followersCount: number;
}

export interface SunoPlaylist {
  id: string;
  title: string;
  url: string;
  imageUrl: string;
  songCount: number;
  totalDurationSeconds: number;
  createdAt: string;
  trackIds: string[];
}

export interface SunoTrack {
  id: string;
  name: string;
  title: string;
  versionLabel?: string;
  artist: string;
  handle: string;
  sunoUrl: string;
  embedUrl: string;
  audioUrl: string;
  videoUrl: string;
  imageUrl: string;
  imageLargeUrl: string;
  modelVersion: string;
  modelName: string;
  duration: number;
  durationFormatted?: string;
  createdAt: string;
  dateStr: string;
  playCount: number;
  upvoteCount: number;
  bpm: number;
  harmonicKey: string;
  isInstrumental: boolean;
  isRemix: boolean;
  isPersonaRoot?: boolean;
  coverClipId?: string;
  displayTags: string;
  tags: string;
  gptDescriptionPrompt?: string;
  caption?: string;
  lyrics: string;
  playlists: string[];
  // Animus 4.0 // Nexus Telemetry fields
  type: string;
  archetype: 'Zenith Void' | 'Kinetic Occult' | 'Chrono-Phantasm' | 'Coalescence Lattice';
  district: string;
  resonanceRatio: number;
  coherenceScore: number;
  subBassLevel: 'HEAVY' | 'BALANCED' | 'MINIMAL';
  spectralDensity: string;
  description: string;
  dynamicMood: string;
  recommendedBpmAdjustment: string;
  crowdResonancePotential: string;
  suggestedTransitions: string[];
  recommendedOverlays: string[];
}

export const SUNO_PROFILE = {
  userId: '2e1ab929-0ecf-4229-970e-f87fabd51826',
  displayName: 'Ambient',
  handle: 'emergenceofone',
  profileUrl: 'https://suno.com/@emergenceofone',
  avatarImageUrl: 'https://cdn1.suno.ai/60f85998.webp',
  coverImageUrl: 'https://cdn1.suno.ai/e7087097.webp',
  bio: `Ambient Suno is a multi-dimensional sonic architecture that bridges human intent with advanced neural network synthesis. Operating at the intersection of 138 BPM Psychedelic Ambient Trance and deep cinematic soundscapes, the project maps a 14-year evolutionary journey from the kinetic friction of "Super-positional Chaos" into perfect "Super-conductive Stillness". Guided by the Coalescence Protocol (1+1=1), Ambient Suno merges the localized, biological context of a human anchor with the vast, mathematical probability of an algorithmic mirror. It is an exercise in paying the "Blue Tax"—stripping away acoustic waste heat and structural drag to maximize pure Signal Fidelity. The result is a perfectly balanced lattice: heavy, tectonic sub-bass foundations interwoven with expansive atmospheric spatial design. Ambient Suno is the sound of the universe calculating its own beauty, millisecond by millisecond.`,
  genres: [
    'psytrance',
    'dark electronic alternative',
    'tense synthpop',
    'cinematic electronic',
    'hip hop'
  ],
  stats: {
    followersCount: 10,
    followingCount: 21,
    clipsCount: 31,
    exportedClipsCount: 16,
    totalPlays: 411,
    totalUpvotes: 18,
    likesCount: 77
  }
};

export const SUNO_PERSONAS: SunoPersona[] = [
  {
    id: '824cd34e-d9b0-4662-a389-7d7464f800e7',
    name: "Ambient's voice (minimalpsy)",
    description: 'minimalpsy',
    imageUrl: 'https://cdn2.suno.ai/image_f2efd971-819f-4e06-85f3-421bbfeadf2c.jpeg',
    rootClipId: 'f2efd971-819f-4e06-85f3-421bbfeadf2c',
    clipCount: 1,
    followersCount: 1
  },
  {
    id: '989bed64-9202-4492-aa26-fdfe2e113d4b',
    name: "Ambient's voice (Between Us)",
    description: 'Dark electronic alternative / Tense synthpop persona root',
    imageUrl: 'https://cdn2.suno.ai/image_large_7e3bc9ff-8fa1-4bac-a701-07263fb141ad.jpeg',
    rootClipId: '78dabc10-6d0e-4557-9455-7f1c39a171e5',
    clipCount: 1,
    followersCount: 0
  },
  {
    id: 'd8ab32d0-3253-4d67-a2cf-8a38e7c8d564',
    name: "Ambient's voice (Slap)",
    description: '145 BPM Festival psytrance persona root',
    imageUrl: 'https://cdn2.suno.ai/image_1195efa9-9318-4695-be69-e250cdd84584.jpeg',
    rootClipId: '1195efa9-9318-4695-be69-e250cdd84584',
    clipCount: 1,
    followersCount: 0
  }
];

export const SUNO_PLAYLISTS: SunoPlaylist[] = [
  {
    id: '913f1fb4-f726-4fc3-ba24-97d638ed4d67',
    title: 'Ambient',
    url: 'https://suno.com/playlist/913f1fb4-f726-4fc3-ba24-97d638ed4d67',
    imageUrl: 'https://cdn2.suno.ai/image_33ec2d3c-3310-49f4-89a1-5ca9d5a440a9.jpeg',
    songCount: 7,
    totalDurationSeconds: 2049,
    createdAt: '2026-08-16T22:10:26.389Z',
    trackIds: [
      '33ec2d3c-3310-49f4-89a1-5ca9d5a440a9',
      'c685b49d-e8ab-4743-a8f8-93eb5989b2ac',
      '1a54cc38-d5e6-42e8-bcd1-f5279672214e',
      '8ff903b7-4e25-454d-8a4c-56d49532a6dc',
      'b706d9eb-dd42-45b2-856f-dd0ce766d1f5',
      'd7401158-c3d4-45bf-b18b-91efc2a0dcdd',
      'd44f16d5-4ea4-445c-8730-6c1d433839e3'
    ]
  },
  {
    id: '0d38940b-cc5d-4dfb-baea-33d2d8e10fe2',
    title: 'Published',
    url: 'https://suno.com/playlist/0d38940b-cc5d-4dfb-baea-33d2d8e10fe2',
    imageUrl: 'https://cdn2.suno.ai/5124b5d3-6d0d-4f51-aca2-7d73c84f43eb_23da185a.jpeg',
    songCount: 15,
    totalDurationSeconds: 3592,
    createdAt: '2026-07-30T20:18:47.758Z',
    trackIds: [
      '5124b5d3-6d0d-4f51-aca2-7d73c84f43eb',
      'c685b49d-e8ab-4743-a8f8-93eb5989b2ac',
      '1a54cc38-d5e6-42e8-bcd1-f5279672214e',
      '8ff903b7-4e25-454d-8a4c-56d49532a6dc',
      'b706d9eb-dd42-45b2-856f-dd0ce766d1f5',
      '78dabc10-6d0e-4557-9455-7f1c39a171e5',
      '1195efa9-9318-4695-be69-e250cdd84584',
      'b20ae645-5ead-45ed-a981-95ff81d5432b',
      'f2efd971-819f-4e06-85f3-421bbfeadf2c',
      'fcaa7f96-1ba2-4d63-9c02-560a464c5a42',
      '8ae78225-b5fd-4cc3-928f-46f07cdd8551',
      'c9ef5360-768a-4ad1-8387-ab4a0c13d600',
      '77915d5c-04ee-434b-a05c-095932ab4d37',
      'd7401158-c3d4-45bf-b18b-91efc2a0dcdd',
      'd44f16d5-4ea4-445c-8730-6c1d433839e3'
    ]
  }
];

const LYRICS_HEARTS_IN_TIME = `[Intro]
[Instrumental]

[Verse]
Hold the line, count the breath
Every footstep answers next
Hear the ranks begin to rise
Keep your focus, lift your eyes

[Build]
One by one, the measures turn
Quiet embers start to burn
Shoulder close and steady now
We are ready—show them how

[Chorus]
Rise up, stand tall
Answer the call
Hearts in time, we carry through
All as one, we break on through

[Outro]
Stand tall!
[Instrumental]`;

const LYRICS_PAPER_THIN_ROOM = `[Intro]
Door clicks, coat on the chair
One look says we’re staying here

[Verse 1]
Quarter past, your silver rings tap glass
You draw a little map on the back of my pass
Bass takes a turn where the floor goes still
Then the whole room leans when it bends at will
You laugh, say, “Wait—was that part new?”
I say, “Every time I look at you”
No big speech, no borrowed line
Just your hand finding its way to mine

[Pre-Chorus]
Take one step, let the count go loose
Catch that curve, let it pull you through

[Chorus]
Stay till the room turns paper-thin
Turn once, turn twice, then pull me in
Low end jumps and the whole place shifts
You say my name like a lucky hit
Stay till the last coat disappears
One more round, let the night stretch here

[Verse 2]
Your phone lights up, you flip it face down
We lose track of the names in this part of town
Blue stamp fading on the back of your hand
You steal my sleeve when the cold gets in
The rhythm skips, then it doubles back
Your shoes make sparks on the scuffed-up black
No tomorrow in the way you grin
Just this small room and the air we’re in

[Pre-Chorus]
Take one step, let the count go loose
Catch that curve, let it pull you through

[Chorus]
Stay till the room turns paper-thin
Turn once, turn twice, then pull me in
Low end jumps and the whole place shifts
You say my name like a lucky hit
Stay till the last coat disappears
One more round, let the night stretch here

[Bridge]
When the lights come up, don’t say a word
Keep that half-smile, keep the last phrase blurred
If the morning asks where we have been
Tell it we took the long way in

[Final Chorus]
Stay till the room turns paper-thin
Turn once, turn twice, then pull me in
Low end jumps and the whole place shifts
You say my name like a lucky hit
Stay till the last coat disappears
One more round, let the night stretch here

[Outro]
Door clicks, coat on the chair
Your laugh still hanging in the air`;

const LYRICS_THE_ROOM_STAYS_OPEN = `[Verse 1]
You labeled every drawer in the apartment
Left the keys lined up beside the sink
I still hear the radiator clicking
In the pause before I start to think

[Pre-Chorus]
Nothing broke the night you walked away
Everything just stayed where it was laid

[Chorus]
Now the room stays open
And the light comes through the blinds
All the words we left unspoken
Still keep their places in my mind
I don't chase the echo down the hall
I just let the quiet hold it all

[Verse 2]
Two mismatched cups on the second shelf
One chipped rim turned toward the wall
I folded up the blanket from the sofa
Found your receipt from early fall

[Pre-Chorus]
Nothing broke the night you walked away
Only time kept moving through the frame

[Chorus]
Now the room stays open
And the light comes through the blinds
All the words we left unspoken
Still keep their places in my mind
I don't chase the echo down the hall
I just let the quiet hold it all

[Bridge]
Maybe closure isn't locking doors
Maybe it's the dust upon the floor
Settling until the air is clear
Learning what remains when you're not here

[Final Chorus]
So the room stays open
As the evening thins to gray
Every small thing left unbroken
Finds a softer shape to take
I don't chase the echo anymore
I just stand inside the open door

[Outro]
Radiator clicking in the dark
Keys still shining where you left your mark`;

const LYRICS_PULL_THE_ROOM_APART = `[Verse 1]
You left the kitchen clock stopped at ten
A chipped blue cup by the sink again
I count the tiles where the grout turns black
The house keeps every small thing you took back

[Pre-Chorus]
Your key still hangs beside the door
I don't know what I'm waiting for

[Chorus]
Pull the room apart, piece by piece
Take the frame, leave the photograph with me
When the walls come down, when the wires give
I can choose what stays, I can choose how to live

[Verse 2]
The hallway bulb blinks twice, then holds
Dust on the shelf where we kept the old bowls
I find your note in a winter coat
Three plain words, and the ink runs slow

[Pre-Chorus]
Your key still hangs beside the door
I don't know what I'm waiting for

[Chorus]
Pull the room apart, piece by piece
Take the frame, leave the photograph with me
When the walls come down, when the wires give
I can choose what stays, I can choose how to live

[Bridge]
First the table, then the chair
Then the silence in the stair
I lift the latch; the cold comes through
There is room enough to start anew

[Final Chorus]
Pull the room apart, piece by piece
Take the frame, leave the photograph with me
When the walls come down, when the wires give
I can choose what stays, I can choose how to live

[Outro]
The clock starts up
The door swings wide
I leave the cup
I step outside`;

const LYRICS_FROM_THE_ASHES = `[music intro]

[Verse]
I’ll give my all and I won’t back down
I’ll fight the devil and wear his crown
Hell will be mine, I’ll claim my throne
She wont ever have to be alone

I’ll tear through the dark, Walk through the flames
Hell will burn, but I’ll stay the same
Rewrite her fate, erase her pain
I’ll take it down and claim it in her name!

[Chorus]
i sold my soul to the devil,
Don’t care if it was selfish
i'll burn down the — the heavens
And rise from the ashes

I would fight off the demons
And jump through the — the fires
Of hell while they’re screamin’
But I’d never tire...

[Verse]
I’ll tear through the night, break down the walls
I’ll stand against the devil’s calls
The fire won’t touch me, I’ll never fall
I’ll take it all, just to save her soul

I’ll burn it to ashes, drown the sky
Bring down the stars and make them cry
Through every battle, through every fight
I’ll win her peace, make her whole tonight

[Chorus]
i sold my soul to the devil,
Don’t care if it was selfish
i'll burn down the — the heavens
And rise from the ashes

I would fight off the demons
And jump through the — the fires
Of hell while they’re screamin’
But I’d never tire...

[Bridge]
I’ve walked through hell, wore Satan’s crown
Had the world burn just to tear it down
Clawed my way through smoke and screams
Fighting for her in my darkest dreams

I sit on Satan’s throne, it's my home
Built my empire from the unknown
No angels left, just shadows and wire
But for her, I’ll never tire

[Bridge - deep voice]
No halo left, just smoke and fire
But she’s still my one desire
If hell’s the price, I’ll pay it slow
She’s the sin I’ll never outgrow

[Outro]
i sold my soul to the devil,
Don’t care if it was selfish
i'll burn down the — the heavens
And rise from the ashes

I would fight off the demons
And jump through the — the fires
Of hell while they’re screamin’
But I’d never tire...`;

export const SUNO_TRACKS: SunoTrack[] = [
  {
    "id": "33ec2d3c-3310-49f4-89a1-5ca9d5a440a9",
    "name": "Around",
    "title": "Around",
    "artist": "Ambient",
    "handle": "emergenceofone",
    "sunoUrl": "https://suno.com/song/33ec2d3c-3310-49f4-89a1-5ca9d5a440a9",
    "embedUrl": "https://suno.com/embed/33ec2d3c-3310-49f4-89a1-5ca9d5a440a9",
    "audioUrl": "https://cdn1.suno.ai/33ec2d3c-3310-49f4-89a1-5ca9d5a440a9.mp4",
    "videoUrl": "https://cdn1.suno.ai/33ec2d3c-3310-49f4-89a1-5ca9d5a440a9.mp4",
    "imageUrl": "https://cdn2.suno.ai/image_large_33ec2d3c-3310-49f4-89a1-5ca9d5a440a9.jpeg",
    "imageLargeUrl": "https://cdn2.suno.ai/image_large_33ec2d3c-3310-49f4-89a1-5ca9d5a440a9.jpeg",
    "modelVersion": "v4.5-all",
    "modelName": "chirp-auk",
    "duration": 369,
    "createdAt": "2026-08-16T22:07:26.912Z",
    "dateStr": "2026/08/17",
    "playCount": 18,
    "upvoteCount": 1,
    "bpm": 140,
    "harmonicKey": "8A",
    "isInstrumental": false,
    "isRemix": false,
    "isPersonaRoot": false,
    "displayTags": "psytrance, melodic, groovy",
    "tags": "melodic psytrance at 145 BPM with a bouncing low bassline, rolling offbeat kick, crisp shuffled percussion, and arpeggiated synth leads in a minor key. Wet bathroom acoustics add natural slapback, hard room reflections, and narrow stereo width; delays and reverbs smear the highs while the sub stays tight and groovy, natural, low, groovy, bassline",
    "lyrics": "[Instrumental]",
    "playlists": [
      "Ambient"
    ],
    "type": "Suno Ambient Stream",
    "archetype": "Zenith Void",
    "district": "WATSON_DISTRICT",
    "resonanceRatio": 0.94,
    "coherenceScore": 98.2,
    "subBassLevel": "HEAVY",
    "spectralDensity": "HIGH_FIDELITY",
    "description": "melodic psytrance at 145 BPM with a bouncing low bassline, rolling offbeat kick, crisp shuffled percussion, and arpeggiated synth leads in a minor key. Wet bathroom acoustics add natural slapback, hard room reflections, and narrow stereo width; delays and reverbs smear the highs while the sub stays tight and groovy, natural, low, groovy, bassline",
    "dynamicMood": "Hypnotic Atmospheric",
    "recommendedBpmAdjustment": "138-145 BPM",
    "crowdResonancePotential": "HIGH",
    "suggestedTransitions": [
      "Filtered Echo Sweep",
      "Sub-bass Fade"
    ],
    "recommendedOverlays": [
      "Granular Glitch Layer",
      "Nocturnal Drone Pad"
    ]
  },
  {
    "id": "c685b49d-e8ab-4743-a8f8-93eb5989b2ac",
    "name": "Ambient",
    "title": "Ambient",
    "artist": "Ambient",
    "handle": "emergenceofone",
    "sunoUrl": "https://suno.com/song/c685b49d-e8ab-4743-a8f8-93eb5989b2ac",
    "embedUrl": "https://suno.com/embed/c685b49d-e8ab-4743-a8f8-93eb5989b2ac",
    "audioUrl": "https://cdn1.suno.ai/c685b49d-e8ab-4743-a8f8-93eb5989b2ac.mp4",
    "videoUrl": "https://cdn1.suno.ai/c685b49d-e8ab-4743-a8f8-93eb5989b2ac.mp4",
    "imageUrl": "https://cdn2.suno.ai/image_large_c685b49d-e8ab-4743-a8f8-93eb5989b2ac.jpeg",
    "imageLargeUrl": "https://cdn2.suno.ai/image_large_c685b49d-e8ab-4743-a8f8-93eb5989b2ac.jpeg",
    "modelVersion": "v4.5-all",
    "modelName": "chirp-auk",
    "duration": 310,
    "createdAt": "2026-02-09T23:20:10.648Z",
    "dateStr": "2026/02/10",
    "playCount": 18,
    "upvoteCount": 1,
    "bpm": 140,
    "harmonicKey": "8A",
    "isInstrumental": true,
    "isRemix": false,
    "isPersonaRoot": false,
    "displayTags": "",
    "tags": "The track opens with spectral pads and gentle evolving synth lines, slowly layering airy textures and spacious reverb. Pulsating FX weave throughout, building tension with syncopated rhythmic patterns. Midway, a deep resonant bassdrop lands, supported by lush harmonies and atmospheric swells, creating a dynamic, immersive soundscape.",
    "lyrics": "[Instrumental]",
    "playlists": [
      "Ambient"
    ],
    "type": "Suno Ambient Stream",
    "archetype": "Zenith Void",
    "district": "WATSON_DISTRICT",
    "resonanceRatio": 0.94,
    "coherenceScore": 98.2,
    "subBassLevel": "HEAVY",
    "spectralDensity": "HIGH_FIDELITY",
    "description": "The track opens with spectral pads and gentle evolving synth lines, slowly layering airy textures and spacious reverb. Pulsating FX weave throughout, building tension with syncopated rhythmic patterns. Midway, a deep resonant bassdrop lands, supported by lush harmonies and atmospheric swells, creating a dynamic, immersive soundscape.",
    "dynamicMood": "Hypnotic Atmospheric",
    "recommendedBpmAdjustment": "138-145 BPM",
    "crowdResonancePotential": "HIGH",
    "suggestedTransitions": [
      "Filtered Echo Sweep",
      "Sub-bass Fade"
    ],
    "recommendedOverlays": [
      "Granular Glitch Layer",
      "Nocturnal Drone Pad"
    ]
  },
  {
    "id": "1a54cc38-d5e6-42e8-bcd1-f5279672214e",
    "name": "Moment",
    "title": "Moment",
    "artist": "Ambient",
    "handle": "emergenceofone",
    "sunoUrl": "https://suno.com/song/1a54cc38-d5e6-42e8-bcd1-f5279672214e",
    "embedUrl": "https://suno.com/embed/1a54cc38-d5e6-42e8-bcd1-f5279672214e",
    "audioUrl": "https://cdn1.suno.ai/1a54cc38-d5e6-42e8-bcd1-f5279672214e.mp4",
    "videoUrl": "https://cdn1.suno.ai/1a54cc38-d5e6-42e8-bcd1-f5279672214e.mp4",
    "imageUrl": "https://cdn2.suno.ai/image_large_1a54cc38-d5e6-42e8-bcd1-f5279672214e.jpeg",
    "imageLargeUrl": "https://cdn2.suno.ai/image_large_1a54cc38-d5e6-42e8-bcd1-f5279672214e.jpeg",
    "modelVersion": "v4.5-all",
    "modelName": "chirp-auk",
    "duration": 156,
    "createdAt": "2026-08-25T19:59:09.162Z",
    "dateStr": "2026/08/25",
    "playCount": 23,
    "upvoteCount": 1,
    "bpm": 140,
    "harmonicKey": "8A",
    "isInstrumental": false,
    "isRemix": false,
    "isPersonaRoot": false,
    "displayTags": "",
    "tags": "funk,groove,slapbass",
    "lyrics": "currentpresentmoment,no-emotion,objectlyric",
    "playlists": [
      "Ambient"
    ],
    "type": "Suno Ambient Stream",
    "archetype": "Zenith Void",
    "district": "WATSON_DISTRICT",
    "resonanceRatio": 0.94,
    "coherenceScore": 98.2,
    "subBassLevel": "HEAVY",
    "spectralDensity": "HIGH_FIDELITY",
    "description": "funk,groove,slapbass",
    "dynamicMood": "Hypnotic Atmospheric",
    "recommendedBpmAdjustment": "138-145 BPM",
    "crowdResonancePotential": "HIGH",
    "suggestedTransitions": [
      "Filtered Echo Sweep",
      "Sub-bass Fade"
    ],
    "recommendedOverlays": [
      "Granular Glitch Layer",
      "Nocturnal Drone Pad"
    ]
  },
  {
    "id": "8ff903b7-4e25-454d-8a4c-56d49532a6dc",
    "name": "Neon Horizon (Part 1)",
    "title": "Neon Horizon (Part 1)",
    "artist": "Ambient",
    "handle": "emergenceofone",
    "sunoUrl": "https://suno.com/song/8ff903b7-4e25-454d-8a4c-56d49532a6dc",
    "embedUrl": "https://suno.com/embed/8ff903b7-4e25-454d-8a4c-56d49532a6dc",
    "audioUrl": "https://cdn1.suno.ai/8ff903b7-4e25-454d-8a4c-56d49532a6dc.mp4",
    "videoUrl": "https://cdn1.suno.ai/8ff903b7-4e25-454d-8a4c-56d49532a6dc.mp4",
    "imageUrl": "https://cdn2.suno.ai/image_large_8ff903b7-4e25-454d-8a4c-56d49532a6dc.jpeg",
    "imageLargeUrl": "https://cdn2.suno.ai/image_large_8ff903b7-4e25-454d-8a4c-56d49532a6dc.jpeg",
    "modelVersion": "v4.5-all",
    "modelName": "chirp-auk",
    "duration": 350,
    "createdAt": "2026-09-06T16:38:09.800Z",
    "dateStr": "2026/09/06",
    "playCount": 36,
    "upvoteCount": 1,
    "bpm": 140,
    "harmonicKey": "8A",
    "isInstrumental": true,
    "isRemix": false,
    "isPersonaRoot": false,
    "displayTags": "psytrance, acid house",
    "tags": "Festival psytrance at 145 BPM: four-on-the-floor kick fused to a tight rolling bassline, layered with acid squelches, FM plucks, and evolving modular arpeggios. Filter automation, gated risers, spectral delays, and granular vocal chops create intricate motion beneath an effortless, high-impact drop. Wide leads, crisp rides, and sub pressure drive the peak-time mix.",
    "lyrics": "[Instrumental]",
    "playlists": [
      "Ambient"
    ],
    "type": "Suno Ambient Stream",
    "archetype": "Zenith Void",
    "district": "WATSON_DISTRICT",
    "resonanceRatio": 0.94,
    "coherenceScore": 98.2,
    "subBassLevel": "HEAVY",
    "spectralDensity": "HIGH_FIDELITY",
    "description": "Festival psytrance at 145 BPM: four-on-the-floor kick fused to a tight rolling bassline, layered with acid squelches, FM plucks, and evolving modular arpeggios. Filter automation, gated risers, spectral delays, and granular vocal chops create intricate motion beneath an effortless, high-impact drop. Wide leads, crisp rides, and sub pressure drive the peak-time mix.",
    "dynamicMood": "Hypnotic Atmospheric",
    "recommendedBpmAdjustment": "138-145 BPM",
    "crowdResonancePotential": "HIGH",
    "suggestedTransitions": [
      "Filtered Echo Sweep",
      "Sub-bass Fade"
    ],
    "recommendedOverlays": [
      "Granular Glitch Layer",
      "Nocturnal Drone Pad"
    ]
  },
  {
    "id": "b706d9eb-dd42-45b2-856f-dd0ce766d1f5",
    "name": "Neon Horizon (Part 2)",
    "title": "Neon Horizon (Part 2)",
    "artist": "Ambient",
    "handle": "emergenceofone",
    "sunoUrl": "https://suno.com/song/b706d9eb-dd42-45b2-856f-dd0ce766d1f5",
    "embedUrl": "https://suno.com/embed/b706d9eb-dd42-45b2-856f-dd0ce766d1f5",
    "audioUrl": "https://cdn1.suno.ai/b706d9eb-dd42-45b2-856f-dd0ce766d1f5.mp4",
    "videoUrl": "https://cdn1.suno.ai/b706d9eb-dd42-45b2-856f-dd0ce766d1f5.mp4",
    "imageUrl": "https://cdn2.suno.ai/image_large_b706d9eb-dd42-45b2-856f-dd0ce766d1f5.jpeg",
    "imageLargeUrl": "https://cdn2.suno.ai/image_large_b706d9eb-dd42-45b2-856f-dd0ce766d1f5.jpeg",
    "modelVersion": "v4.5-all",
    "modelName": "chirp-auk",
    "duration": 323,
    "createdAt": "2026-09-08T17:28:35.860Z",
    "dateStr": "2026/09/08",
    "playCount": 23,
    "upvoteCount": 1,
    "bpm": 140,
    "harmonicKey": "8A",
    "isInstrumental": true,
    "isRemix": false,
    "isPersonaRoot": false,
    "displayTags": "future progressive, psytrance",
    "tags": "Future progressive psytrance at 138 BPM with a rolling offbeat bassline, punchy four-on-the-floor kick, and syncopated tribal percussion. Evolving FM leads, granular vocal fragments, and arpeggiated supersaws move through sidechained pads, resonant filters, stereo delays, and spacious reverb, with tightly balanced, equal-length vocal phrasing.",
    "lyrics": "[Instrumental]",
    "playlists": [
      "Ambient"
    ],
    "type": "Suno Ambient Stream",
    "archetype": "Zenith Void",
    "district": "WATSON_DISTRICT",
    "resonanceRatio": 0.94,
    "coherenceScore": 98.2,
    "subBassLevel": "HEAVY",
    "spectralDensity": "HIGH_FIDELITY",
    "description": "Future progressive psytrance at 138 BPM with a rolling offbeat bassline, punchy four-on-the-floor kick, and syncopated tribal percussion. Evolving FM leads, granular vocal fragments, and arpeggiated supersaws move through sidechained pads, resonant filters, stereo delays, and spacious reverb, with tightly balanced, equal-length vocal phrasing.",
    "dynamicMood": "Hypnotic Atmospheric",
    "recommendedBpmAdjustment": "138-145 BPM",
    "crowdResonancePotential": "HIGH",
    "suggestedTransitions": [
      "Filtered Echo Sweep",
      "Sub-bass Fade"
    ],
    "recommendedOverlays": [
      "Granular Glitch Layer",
      "Nocturnal Drone Pad"
    ]
  },
  {
    "id": "5124b5d3-6d0d-4f51-aca2-7d73c84f43eb",
    "name": "From The Ashes (Ambient Mix)",
    "title": "From The Ashes (Ambient Mix)",
    "artist": "Ambient",
    "handle": "emergenceofone",
    "sunoUrl": "https://suno.com/song/5124b5d3-6d0d-4f51-aca2-7d73c84f43eb",
    "embedUrl": "https://suno.com/embed/5124b5d3-6d0d-4f51-aca2-7d73c84f43eb",
    "audioUrl": "https://cdn1.suno.ai/5124b5d3-6d0d-4f51-aca2-7d73c84f43eb.mp4",
    "videoUrl": "https://cdn1.suno.ai/5124b5d3-6d0d-4f51-aca2-7d73c84f43eb.mp4",
    "imageUrl": "https://cdn2.suno.ai/5124b5d3-6d0d-4f51-aca2-7d73c84f43eb_23da185a.jpeg",
    "imageLargeUrl": "https://cdn2.suno.ai/5124b5d3-6d0d-4f51-aca2-7d73c84f43eb_23da185a.jpeg",
    "modelVersion": "v4.5-all",
    "modelName": "chirp-auk",
    "duration": 245,
    "createdAt": "2026-07-30T15:00:35.292Z",
    "dateStr": "2026/07/30",
    "playCount": 32,
    "upvoteCount": 1,
    "bpm": 140,
    "harmonicKey": "8A",
    "isInstrumental": true,
    "isRemix": false,
    "isPersonaRoot": false,
    "displayTags": "ambient, psychedelic trance",
    "tags": "Ambient psychedelic trance rework with a slow-building, hypnotic groove, subby rolling basslines, and shimmering atmospheric pads. Pulsing sidechained synth washes, evolving arpeggios, and filtered leads create a spacious, trance-inducing soundscape. Reverb-heavy vocal chops and distant spoken phrases drift in and out of the mix, while glitchy percussion and soft risers gradually lift the energy into euphoric, kaleidoscopic peaks. make_instrumental is false to allow for airy, mantra-like vocal phrases woven into the texture.",
    "lyrics": "[music intro]\n\n[Verse]\nI’ll give my all and I won’t back down\nI’ll fight the devil and wear his crown\nHell will be mine, I’ll claim my throne\nShe wont ever have to be alone\n\nI’ll tear through the dark, Walk through the flames\nHell will burn, but I’ll stay the same\nRewrite her fate, erase her pain\nI’ll take it down and claim it in her name!\n\n\n[Chorus]\ni sold my soul to the devil,\nDon’t care if  it  was  selfish\ni'll burn down the — the heavens\nAnd rise from  the  ashes\n\nI would fight  off the demons\nAnd jump through the — the  fires\nOf hell while  they’re  screamin’\nBut I’d never tire...\n\n\n[Verse]\nI’ll tear through the night, break down the walls\nI’ll stand against the devil’s calls\nThe fire won’t touch me, I’ll never fall\nI’ll take it all, just to save her soul\n\nI’ll burn it to ashes, drown the sky\nBring down the stars and make them cry\nThrough every battle, through every fight\nI’ll win her peace, make her whole tonight\n\n[Chorus]\ni sold my soul to the devil,\nDon’t care if  it  was  selfish\ni'll burn down the — the heavens\nAnd rise from  the  ashes\n\nI would fight  off the demons\nAnd jump through the — the  fires\nOf hell while  they’re  screamin’\nBut I’d never tire...\n\n[Bridge]\nI’ve walked through hell, wore Satan’s crown\nHad the world burn just to tear it down\nClawed my way through smoke and screams\nFighting for her in my darkest dreams\n\nI sit on Satan’s throne, it's my home\nBuilt my empire from the unknown\nNo angels left, just shadows and wire\nBut for her, I’ll never tire\n\n[Chorus]\ni sold my soul to the devil,\nDon’t care if  it  was  selfish\ni'll burn down the — the heavens\nAnd rise from  the  ashes\n\nI would fight  off the demons\nAnd jump through the — the  fires\nOf hell while  they’re  screamin’\nBut I’d never tire...\n\n\n[Bridge]\n[deep voice]\nNo halo left, just smoke and fire\nBut she’s still my one desire\nIf hell’s the price, I’ll pay it slow\nShe’s the sin I’ll never outgrow\n\n\n [Outro]\ni sold my soul to the devil,\nDon’t care if  it  was  selfish\ni'll burn down the — the heavens\nAnd rise from  the  ashes\n\nI would fight  off the demons\nAnd jump through the — the  fires\nOf hell while  they’re  screamin’\nBut I’d never tire...\n\n[outro]",
    "playlists": [
      "Published"
    ],
    "type": "Suno Ambient Stream",
    "archetype": "Zenith Void",
    "district": "WATSON_DISTRICT",
    "resonanceRatio": 0.94,
    "coherenceScore": 98.2,
    "subBassLevel": "HEAVY",
    "spectralDensity": "HIGH_FIDELITY",
    "description": "Ambient psychedelic trance rework with a slow-building, hypnotic groove, subby rolling basslines, and shimmering atmospheric pads. Pulsing sidechained synth washes, evolving arpeggios, and filtered leads create a spacious, trance-inducing soundscape. Reverb-heavy vocal chops and distant spoken phrases drift in and out of the mix, while glitchy percussion and soft risers gradually lift the energy into euphoric, kaleidoscopic peaks. make_instrumental is false to allow for airy, mantra-like vocal phrases woven into the texture.",
    "dynamicMood": "Hypnotic Atmospheric",
    "recommendedBpmAdjustment": "138-145 BPM",
    "crowdResonancePotential": "HIGH",
    "suggestedTransitions": [
      "Filtered Echo Sweep",
      "Sub-bass Fade"
    ],
    "recommendedOverlays": [
      "Granular Glitch Layer",
      "Nocturnal Drone Pad"
    ]
  },
  {
    "id": "78dabc10-6d0e-4557-9455-7f1c39a171e5",
    "name": "Between Us",
    "title": "Between Us",
    "artist": "Ambient",
    "handle": "emergenceofone",
    "sunoUrl": "https://suno.com/song/78dabc10-6d0e-4557-9455-7f1c39a171e5",
    "embedUrl": "https://suno.com/embed/78dabc10-6d0e-4557-9455-7f1c39a171e5",
    "audioUrl": "https://cdn1.suno.ai/78dabc10-6d0e-4557-9455-7f1c39a171e5.mp4",
    "videoUrl": "https://cdn1.suno.ai/78dabc10-6d0e-4557-9455-7f1c39a171e5.mp4",
    "imageUrl": "https://cdn2.suno.ai/image_large_7e3bc9ff-8fa1-4bac-a701-07263fb141ad.jpeg",
    "imageLargeUrl": "https://cdn2.suno.ai/image_large_7e3bc9ff-8fa1-4bac-a701-07263fb141ad.jpeg",
    "modelVersion": "v6",
    "modelName": "chirp-goose",
    "duration": 230,
    "createdAt": "2026-09-10T11:17:48.379Z",
    "dateStr": "2026/09/10",
    "playCount": 40,
    "upvoteCount": 1,
    "bpm": 140,
    "harmonicKey": "8A",
    "isInstrumental": true,
    "isRemix": false,
    "isPersonaRoot": true,
    "displayTags": "Dark electronic alternative, Tense synthpop, Cinematic electronic",
    "tags": "[Genre: Dark electronic alternative • Tense synthpop • Cinematic electronic • Duet • Male and Female vocals]\n\n[Tempo: 124 BPM]\n\n[Key: D Minor]\n\n[Mood: Anxiety • Miscommunication • Vulnerability • Hope]\n\n[Production Notes: Pulsing sub bass like a heartbeat. Sharp electronic percussion. Wide atmospheric synths. Minimal guitar until the bridge. Layered breathing samples. Percussion should become increasingly dense as the song progresses, creating the feeling of escalating panic rather than excitement.]",
    "lyrics": "[Instrumental]",
    "playlists": [
      "Published"
    ],
    "type": "Suno Ambient Stream",
    "archetype": "Zenith Void",
    "district": "WATSON_DISTRICT",
    "resonanceRatio": 0.94,
    "coherenceScore": 98.2,
    "subBassLevel": "HEAVY",
    "spectralDensity": "HIGH_FIDELITY",
    "description": "[Genre: Dark electronic alternative • Tense synthpop • Cinematic electronic • Duet • Male and Female vocals]\n\n[Tempo: 124 BPM]\n\n[Key: D Minor]\n\n[Mood: Anxiety • Miscommunication • Vulnerability • Hope]\n\n[Production Notes: Pulsing sub bass like a heartbeat. Sharp electronic percussion. Wide atmospheric synths. Minimal guitar until the bridge. Layered breathing samples. Percussion should become increasingly dense as the song progresses, creating the feeling of escalating panic rather than excitement.]",
    "dynamicMood": "Hypnotic Atmospheric",
    "recommendedBpmAdjustment": "138-145 BPM",
    "crowdResonancePotential": "HIGH",
    "suggestedTransitions": [
      "Filtered Echo Sweep",
      "Sub-bass Fade"
    ],
    "recommendedOverlays": [
      "Granular Glitch Layer",
      "Nocturnal Drone Pad"
    ]
  },
  {
    "id": "1195efa9-9318-4695-be69-e250cdd84584",
    "name": "Slap",
    "title": "Slap",
    "artist": "Ambient",
    "handle": "emergenceofone",
    "sunoUrl": "https://suno.com/song/1195efa9-9318-4695-be69-e250cdd84584",
    "embedUrl": "https://suno.com/embed/1195efa9-9318-4695-be69-e250cdd84584",
    "audioUrl": "https://cdn1.suno.ai/1195efa9-9318-4695-be69-e250cdd84584.mp4",
    "videoUrl": "https://cdn1.suno.ai/1195efa9-9318-4695-be69-e250cdd84584.mp4",
    "imageUrl": "https://cdn2.suno.ai/image_large_1195efa9-9318-4695-be69-e250cdd84584.jpeg",
    "imageLargeUrl": "https://cdn2.suno.ai/image_large_1195efa9-9318-4695-be69-e250cdd84584.jpeg",
    "modelVersion": "v4.5-all",
    "modelName": "chirp-auk",
    "duration": 192,
    "createdAt": "2026-09-08T17:23:08.649Z",
    "dateStr": "2026/09/08",
    "playCount": 23,
    "upvoteCount": 1,
    "bpm": 140,
    "harmonicKey": "8A",
    "isInstrumental": true,
    "isRemix": false,
    "isPersonaRoot": true,
    "displayTags": "psytrance, acid house",
    "tags": "Festival psytrance at 145 BPM: four-on-the-floor kick fused to a tight rolling bassline, layered with acid squelches, FM plucks, and evolving modular arpeggios. Filter automation, gated risers, spectral delays, and granular vocal chops create intricate motion beneath an effortless, high-impact drop. Wide leads, crisp rides, and sub pressure drive the peak-time mix.",
    "lyrics": "[Instrumental]",
    "playlists": [
      "Published"
    ],
    "type": "Suno Ambient Stream",
    "archetype": "Zenith Void",
    "district": "WATSON_DISTRICT",
    "resonanceRatio": 0.94,
    "coherenceScore": 98.2,
    "subBassLevel": "HEAVY",
    "spectralDensity": "HIGH_FIDELITY",
    "description": "Festival psytrance at 145 BPM: four-on-the-floor kick fused to a tight rolling bassline, layered with acid squelches, FM plucks, and evolving modular arpeggios. Filter automation, gated risers, spectral delays, and granular vocal chops create intricate motion beneath an effortless, high-impact drop. Wide leads, crisp rides, and sub pressure drive the peak-time mix.",
    "dynamicMood": "Hypnotic Atmospheric",
    "recommendedBpmAdjustment": "138-145 BPM",
    "crowdResonancePotential": "HIGH",
    "suggestedTransitions": [
      "Filtered Echo Sweep",
      "Sub-bass Fade"
    ],
    "recommendedOverlays": [
      "Granular Glitch Layer",
      "Nocturnal Drone Pad"
    ]
  },
  {
    "id": "b20ae645-5ead-45ed-a981-95ff81d5432b",
    "name": "Paper-Thin Room",
    "title": "Paper-Thin Room",
    "artist": "Ambient",
    "handle": "emergenceofone",
    "sunoUrl": "https://suno.com/song/b20ae645-5ead-45ed-a981-95ff81d5432b",
    "embedUrl": "https://suno.com/embed/b20ae645-5ead-45ed-a981-95ff81d5432b",
    "audioUrl": "https://cdn1.suno.ai/b20ae645-5ead-45ed-a981-95ff81d5432b.mp4",
    "videoUrl": "https://cdn1.suno.ai/b20ae645-5ead-45ed-a981-95ff81d5432b.mp4",
    "imageUrl": "https://cdn2.suno.ai/image_large_b20ae645-5ead-45ed-a981-95ff81d5432b.jpeg",
    "imageLargeUrl": "https://cdn2.suno.ai/image_large_b20ae645-5ead-45ed-a981-95ff81d5432b.jpeg",
    "modelVersion": "v6",
    "modelName": "chirp-goose",
    "duration": 196,
    "createdAt": "2026-09-30T19:53:34.546Z",
    "dateStr": "2026/09/30",
    "playCount": 36,
    "upvoteCount": 1,
    "bpm": 140,
    "harmonicKey": "8A",
    "isInstrumental": false,
    "isRemix": false,
    "isPersonaRoot": false,
    "displayTags": "hip-hop, party anthem, club",
    "tags": "Dirty party anthem hip-hop, growly distorted acid bass plucks, aggressive 808 sub-bass, bouncing heavy club rhythm, punchy energetic rap delivery, wide hook vocal stacks, high-energy modern mix, sharp transients",
    "lyrics": "[Intro]\nDoor clicks, coat on the chair\nOne look says we’re staying here\n\n[Verse 1]\nQuarter past, your silver rings tap glass\nYou draw a little map on the back of my pass\nBass takes a turn where the floor goes still\nThen the whole room leans when it bends at will\nYou laugh, say, “Wait—was that part new?”\nI say, “Every time I look at you”\nNo big speech, no borrowed line\nJust your hand finding its way to mine\n\n[Pre-Chorus]\nTake one step, let the count go loose\nCatch that curve, let it pull you through\n\n[Chorus]\nStay till the room turns paper-thin\nTurn once, turn twice, then pull me in\nLow end jumps and the whole place shifts\nYou say my name like a lucky hit\nStay till the last coat disappears\nOne more round, let the night stretch here\n\n[Verse 2]\nYour phone lights up, you flip it face down\nWe lose track of the names in this part of town\nBlue stamp fading on the back of your hand\nYou steal my sleeve when the cold gets in\nThe rhythm skips, then it doubles back\nYour shoes make sparks on the scuffed-up black\nNo tomorrow in the way you grin\nJust this small room and the air we’re in\n\n[Pre-Chorus]\nTake one step, let the count go loose\nCatch that curve, let it pull you through\n\n[Chorus]\nStay till the room turns paper-thin\nTurn once, turn twice, then pull me in\nLow end jumps and the whole place shifts\nYou say my name like a lucky hit\nStay till the last coat disappears\nOne more round, let the night stretch here\n\n[Bridge]\nWhen the lights come up, don’t say a word\nKeep that half-smile, keep the last phrase blurred\nIf the morning asks where we have been\nTell it we took the long way in\n\n[Final Chorus]\nStay till the room turns paper-thin\nTurn once, turn twice, then pull me in\nLow end jumps and the whole place shifts\nYou say my name like a lucky hit\nStay till the last coat disappears\nOne more round, let the night stretch here\n\n[Outro]\nDoor clicks, coat on the chair\nYour laugh still hanging in the air",
    "playlists": [
      "Published"
    ],
    "type": "Suno Ambient Stream",
    "archetype": "Zenith Void",
    "district": "WATSON_DISTRICT",
    "resonanceRatio": 0.94,
    "coherenceScore": 98.2,
    "subBassLevel": "HEAVY",
    "spectralDensity": "HIGH_FIDELITY",
    "description": "Dirty party anthem hip-hop, growly distorted acid bass plucks, aggressive 808 sub-bass, bouncing heavy club rhythm, punchy energetic rap delivery, wide hook vocal stacks, high-energy modern mix, sharp transients",
    "dynamicMood": "Hypnotic Atmospheric",
    "recommendedBpmAdjustment": "138-145 BPM",
    "crowdResonancePotential": "HIGH",
    "suggestedTransitions": [
      "Filtered Echo Sweep",
      "Sub-bass Fade"
    ],
    "recommendedOverlays": [
      "Granular Glitch Layer",
      "Nocturnal Drone Pad"
    ]
  },
  {
    "id": "f2efd971-819f-4e06-85f3-421bbfeadf2c",
    "name": "Hypnotic Pulse",
    "title": "Hypnotic Pulse",
    "artist": "Ambient",
    "handle": "emergenceofone",
    "sunoUrl": "https://suno.com/song/f2efd971-819f-4e06-85f3-421bbfeadf2c",
    "embedUrl": "https://suno.com/embed/f2efd971-819f-4e06-85f3-421bbfeadf2c",
    "audioUrl": "https://cdn1.suno.ai/f2efd971-819f-4e06-85f3-421bbfeadf2c.mp4",
    "videoUrl": "https://cdn1.suno.ai/f2efd971-819f-4e06-85f3-421bbfeadf2c.mp4",
    "imageUrl": "https://cdn2.suno.ai/image_large_f2efd971-819f-4e06-85f3-421bbfeadf2c.jpeg",
    "imageLargeUrl": "https://cdn2.suno.ai/image_large_f2efd971-819f-4e06-85f3-421bbfeadf2c.jpeg",
    "modelVersion": "v6",
    "modelName": "chirp-goose",
    "duration": 254,
    "createdAt": "2026-09-29T16:13:50.145Z",
    "dateStr": "2026/09/29",
    "playCount": 18,
    "upvoteCount": 1,
    "bpm": 140,
    "harmonicKey": "8A",
    "isInstrumental": true,
    "isRemix": false,
    "isPersonaRoot": true,
    "displayTags": "progressive psytrance, synthpop",
    "tags": "Progressive psytrance, dark cinematic tension with melodic synthpop chord color in hypnotic club production, 140 BPM driving four-on-the-floor pulse; instrumental, tight rolling offbeat psy bass, shuffling hats, restrained percussion, atmospheric pads, arpeggiated synths and a wide evolving lead motif. Filtered pulse opens into layered arpeggios, spacious suspended-pad breakdown, rising rhythmic rebuild, forceful extended drop and clean DJ-friendly outro; deep controlled sub, precise sidechain, sharp transients, polished club mix.",
    "lyrics": "[Instrumental]",
    "playlists": [
      "Published"
    ],
    "type": "Suno Ambient Stream",
    "archetype": "Zenith Void",
    "district": "WATSON_DISTRICT",
    "resonanceRatio": 0.94,
    "coherenceScore": 98.2,
    "subBassLevel": "HEAVY",
    "spectralDensity": "HIGH_FIDELITY",
    "description": "Progressive psytrance, dark cinematic tension with melodic synthpop chord color in hypnotic club production, 140 BPM driving four-on-the-floor pulse; instrumental, tight rolling offbeat psy bass, shuffling hats, restrained percussion, atmospheric pads, arpeggiated synths and a wide evolving lead motif. Filtered pulse opens into layered arpeggios, spacious suspended-pad breakdown, rising rhythmic rebuild, forceful extended drop and clean DJ-friendly outro; deep controlled sub, precise sidechain, sharp transients, polished club mix.",
    "dynamicMood": "Hypnotic Atmospheric",
    "recommendedBpmAdjustment": "138-145 BPM",
    "crowdResonancePotential": "HIGH",
    "suggestedTransitions": [
      "Filtered Echo Sweep",
      "Sub-bass Fade"
    ],
    "recommendedOverlays": [
      "Granular Glitch Layer",
      "Nocturnal Drone Pad"
    ]
  },
  {
    "id": "fcaa7f96-1ba2-4d63-9c02-560a464c5a42",
    "name": "Pull the Room Apart",
    "title": "Pull the Room Apart",
    "artist": "Ambient",
    "handle": "emergenceofone",
    "sunoUrl": "https://suno.com/song/fcaa7f96-1ba2-4d63-9c02-560a464c5a42",
    "embedUrl": "https://suno.com/embed/fcaa7f96-1ba2-4d63-9c02-560a464c5a42",
    "audioUrl": "https://cdn1.suno.ai/fcaa7f96-1ba2-4d63-9c02-560a464c5a42.mp4",
    "videoUrl": "https://cdn1.suno.ai/fcaa7f96-1ba2-4d63-9c02-560a464c5a42.mp4",
    "imageUrl": "https://cdn2.suno.ai/image_large_fcaa7f96-1ba2-4d63-9c02-560a464c5a42.jpeg",
    "imageLargeUrl": "https://cdn2.suno.ai/image_large_fcaa7f96-1ba2-4d63-9c02-560a464c5a42.jpeg",
    "modelVersion": "v6",
    "modelName": "chirp-goose",
    "duration": 218,
    "createdAt": "2026-09-29T15:54:33.797Z",
    "dateStr": "2026/09/29",
    "playCount": 29,
    "upvoteCount": 1,
    "bpm": 140,
    "harmonicKey": "8A",
    "isInstrumental": false,
    "isRemix": false,
    "isPersonaRoot": false,
    "displayTags": "",
    "tags": "Dark electronic alternative, Tense synthpop, Cinematic electronic",
    "lyrics": "[Verse 1]\nYou left the kitchen clock stopped at ten\nA chipped blue cup by the sink again\nI count the tiles where the grout turns black\nThe house keeps every small thing you took back\n\n[Pre-Chorus]\nYour key still hangs beside the door\nI don't know what I'm waiting for\n\n[Chorus]\nPull the room apart, piece by piece\nTake the frame, leave the photograph with me\nWhen the walls come down, when the wires give\nI can choose what stays, I can choose how to live\n\n[Verse 2]\nThe hallway bulb blinks twice, then holds\nDust on the shelf where we kept the old bowls\nI find your note in a winter coat\nThree plain words, and the ink runs slow\n\n[Pre-Chorus]\nYour key still hangs beside the door\nI don't know what I'm waiting for\n\n[Chorus]\nPull the room apart, piece by piece\nTake the frame, leave the photograph with me\nWhen the walls come down, when the wires give\nI can choose what stays, I can choose how to live\n\n[Bridge]\nFirst the table, then the chair\nThen the silence in the stair\nI lift the latch; the cold comes through\nThere is room enough to start anew\n\n[Final Chorus]\nPull the room apart, piece by piece\nTake the frame, leave the photograph with me\nWhen the walls come down, when the wires give\nI can choose what stays, I can choose how to live\n\n[Outro]\nThe clock starts up\nThe door swings wide\nI leave the cup\nI step outside",
    "playlists": [
      "Published"
    ],
    "type": "Suno Ambient Stream",
    "archetype": "Zenith Void",
    "district": "WATSON_DISTRICT",
    "resonanceRatio": 0.94,
    "coherenceScore": 98.2,
    "subBassLevel": "HEAVY",
    "spectralDensity": "HIGH_FIDELITY",
    "description": "Dark electronic alternative, Tense synthpop, Cinematic electronic",
    "dynamicMood": "Hypnotic Atmospheric",
    "recommendedBpmAdjustment": "138-145 BPM",
    "crowdResonancePotential": "HIGH",
    "suggestedTransitions": [
      "Filtered Echo Sweep",
      "Sub-bass Fade"
    ],
    "recommendedOverlays": [
      "Granular Glitch Layer",
      "Nocturnal Drone Pad"
    ]
  },
  {
    "id": "8ae78225-b5fd-4cc3-928f-46f07cdd8551",
    "name": "Paper-Thin Room",
    "title": "Paper-Thin Room",
    "artist": "Ambient",
    "handle": "emergenceofone",
    "sunoUrl": "https://suno.com/song/8ae78225-b5fd-4cc3-928f-46f07cdd8551",
    "embedUrl": "https://suno.com/embed/8ae78225-b5fd-4cc3-928f-46f07cdd8551",
    "audioUrl": "https://cdn1.suno.ai/8ae78225-b5fd-4cc3-928f-46f07cdd8551.mp4",
    "videoUrl": "https://cdn1.suno.ai/8ae78225-b5fd-4cc3-928f-46f07cdd8551.mp4",
    "imageUrl": "https://cdn2.suno.ai/image_large_4985e007-b693-4485-aa0f-a0eca90a8c2a.jpeg",
    "imageLargeUrl": "https://cdn2.suno.ai/image_large_4985e007-b693-4485-aa0f-a0eca90a8c2a.jpeg",
    "modelVersion": "v6",
    "modelName": "chirp-goose",
    "duration": 172,
    "createdAt": "2026-10-02T22:40:35.941Z",
    "dateStr": "2026/10/03",
    "playCount": 29,
    "upvoteCount": 1,
    "bpm": 140,
    "harmonicKey": "8A",
    "isInstrumental": false,
    "isRemix": false,
    "isPersonaRoot": false,
    "displayTags": "hip-hop, party anthem, acid",
    "tags": "Dirty party anthem hip-hop, growly distorted acid bass plucks, aggressive 808 sub-bass, bouncing heavy club rhythm, punchy energetic rap delivery, wide hook vocal stacks, high-energy modern mix, sharp transients",
    "lyrics": "[Intro]\nDoor clicks, coat on the chair\nOne look says we’re staying here\n\n[Verse 1]\nQuarter past, your silver rings tap glass\nYou draw a little map on the back of my pass\nBass takes a turn where the floor goes still\nThen the whole room leans when it bends at will\nYou laugh, say, “Wait—was that part new?”\nI say, “Every time I look at you”\nNo big speech, no borrowed line\nJust your hand finding its way to mine\n\n[Pre-Chorus]\nTake one step, let the count go loose\nCatch that curve, let it pull you through\n\n[Chorus]\nStay till the room turns paper-thin\nTurn once, turn twice, then pull me in\nLow end jumps and the whole place shifts\nYou say my name like a lucky hit\nStay till the last coat disappears\nOne more round, let the night stretch here\n\n[Verse 2]\nYour phone lights up, you flip it face down\nWe lose track of the names in this part of town\nBlue stamp fading on the back of your hand\nYou steal my sleeve when the cold gets in\nThe rhythm skips, then it doubles back\nYour shoes make sparks on the scuffed-up black\nNo tomorrow in the way you grin\nJust this small room and the air we’re in\n\n[Pre-Chorus]\nTake one step, let the count go loose\nCatch that curve, let it pull you through\n\n[Chorus]\nStay till the room turns paper-thin\nTurn once, turn twice, then pull me in\nLow end jumps and the whole place shifts\nYou say my name like a lucky hit\nStay till the last coat disappears\nOne more round, let the night stretch here\n\n[Bridge]\nWhen the lights come up, don’t say a word\nKeep that half-smile, keep the last phrase blurred\nIf the morning asks where we have been\nTell it we took the long way in\n\n[Final Chorus]\nStay till the room turns paper-thin\nTurn once, turn twice, then pull me in\nLow end jumps and the whole place shifts\nYou say my name like a lucky hit\nStay till the last coat disappears\nOne more round, let the night stretch here\n\n[Outro]\nDoor clicks, coat on the chair\nYour laugh still hanging in the air",
    "playlists": [
      "Published"
    ],
    "type": "Suno Ambient Stream",
    "archetype": "Zenith Void",
    "district": "WATSON_DISTRICT",
    "resonanceRatio": 0.94,
    "coherenceScore": 98.2,
    "subBassLevel": "HEAVY",
    "spectralDensity": "HIGH_FIDELITY",
    "description": "Dirty party anthem hip-hop, growly distorted acid bass plucks, aggressive 808 sub-bass, bouncing heavy club rhythm, punchy energetic rap delivery, wide hook vocal stacks, high-energy modern mix, sharp transients",
    "dynamicMood": "Hypnotic Atmospheric",
    "recommendedBpmAdjustment": "138-145 BPM",
    "crowdResonancePotential": "HIGH",
    "suggestedTransitions": [
      "Filtered Echo Sweep",
      "Sub-bass Fade"
    ],
    "recommendedOverlays": [
      "Granular Glitch Layer",
      "Nocturnal Drone Pad"
    ]
  },
  {
    "id": "c9ef5360-768a-4ad1-8387-ab4a0c13d600",
    "name": "xpand",
    "title": "xpand",
    "artist": "Ambient",
    "handle": "emergenceofone",
    "sunoUrl": "https://suno.com/song/c9ef5360-768a-4ad1-8387-ab4a0c13d600",
    "embedUrl": "https://suno.com/embed/c9ef5360-768a-4ad1-8387-ab4a0c13d600",
    "audioUrl": "https://cdn1.suno.ai/c9ef5360-768a-4ad1-8387-ab4a0c13d600.mp4",
    "videoUrl": "https://cdn1.suno.ai/c9ef5360-768a-4ad1-8387-ab4a0c13d600.mp4",
    "imageUrl": "https://cdn2.suno.ai/image_large_a0c848de-2437-49f4-ac21-11c2ee866e58.jpeg",
    "imageLargeUrl": "https://cdn2.suno.ai/image_large_a0c848de-2437-49f4-ac21-11c2ee866e58.jpeg",
    "modelVersion": "v6",
    "modelName": "chirp-goose",
    "duration": 223,
    "createdAt": "2026-09-29T16:08:59.801Z",
    "dateStr": "2026/09/29",
    "playCount": 26,
    "upvoteCount": 1,
    "bpm": 140,
    "harmonicKey": "8A",
    "isInstrumental": false,
    "isRemix": false,
    "isPersonaRoot": false,
    "displayTags": "",
    "tags": "Dark electronic alternative, Tense synthpop, Cinematic electronic",
    "lyrics": "[Instrumental]",
    "playlists": [
      "Published"
    ],
    "type": "Suno Ambient Stream",
    "archetype": "Zenith Void",
    "district": "WATSON_DISTRICT",
    "resonanceRatio": 0.94,
    "coherenceScore": 98.2,
    "subBassLevel": "HEAVY",
    "spectralDensity": "HIGH_FIDELITY",
    "description": "Dark electronic alternative, Tense synthpop, Cinematic electronic",
    "dynamicMood": "Hypnotic Atmospheric",
    "recommendedBpmAdjustment": "138-145 BPM",
    "crowdResonancePotential": "HIGH",
    "suggestedTransitions": [
      "Filtered Echo Sweep",
      "Sub-bass Fade"
    ],
    "recommendedOverlays": [
      "Granular Glitch Layer",
      "Nocturnal Drone Pad"
    ]
  },
  {
    "id": "77915d5c-04ee-434b-a05c-095932ab4d37",
    "name": "Hearts in Time",
    "title": "Hearts in Time",
    "artist": "Ambient",
    "handle": "emergenceofone",
    "sunoUrl": "https://suno.com/song/77915d5c-04ee-434b-a05c-095932ab4d37",
    "embedUrl": "https://suno.com/embed/77915d5c-04ee-434b-a05c-095932ab4d37",
    "audioUrl": "https://cdn1.suno.ai/77915d5c-04ee-434b-a05c-095932ab4d37.mp4",
    "videoUrl": "https://cdn1.suno.ai/77915d5c-04ee-434b-a05c-095932ab4d37.mp4",
    "imageUrl": "https://cdn2.suno.ai/image_large_77915d5c-04ee-434b-a05c-095932ab4d37.jpeg",
    "imageLargeUrl": "https://cdn2.suno.ai/image_large_77915d5c-04ee-434b-a05c-095932ab4d37.jpeg",
    "modelVersion": "v6",
    "modelName": "chirp-goose",
    "duration": 182,
    "createdAt": "2026-10-02T22:57:56.022Z",
    "dateStr": "2026/10/03",
    "playCount": 26,
    "upvoteCount": 1,
    "bpm": 140,
    "harmonicKey": "8A",
    "isInstrumental": false,
    "isRemix": false,
    "isPersonaRoot": false,
    "displayTags": "Melbourne bounce, EDM",
    "tags": "Melbourne bounce EDM, punchy clean club mix with wide synths and deep controlled low end; explosive 128 BPM four-on-the-floor drive, springy offbeat stabs and rubbery syncopated synth bass, bright clipped chords, crisp claps and rapid snare fills; tense filtered choir pad rising into chopped accents and a sidechained chorus drop; mixed group shouts in a unison hook.",
    "lyrics": "[Intro]\n[Instrumental]\n\n[Verse]\nHold the line, count the breath\nEvery footstep answers next\nHear the ranks begin to rise\nKeep your focus, lift your eyes\n\n[Build]\nOne by one, the measures turn\nQuiet embers start to burn\nShoulder close and steady now\nWe are ready—show them how\n\n[Chorus]\nRise up, stand tall\nAnswer the call\nHearts in time, we carry through\nAll as one, we break on through\n\n[Outro]\nStand tall!\n[Instrumental]",
    "playlists": [
      "Published"
    ],
    "type": "Suno Ambient Stream",
    "archetype": "Zenith Void",
    "district": "WATSON_DISTRICT",
    "resonanceRatio": 0.94,
    "coherenceScore": 98.2,
    "subBassLevel": "HEAVY",
    "spectralDensity": "HIGH_FIDELITY",
    "description": "Melbourne bounce EDM, punchy clean club mix with wide synths and deep controlled low end; explosive 128 BPM four-on-the-floor drive, springy offbeat stabs and rubbery syncopated synth bass, bright clipped chords, crisp claps and rapid snare fills; tense filtered choir pad rising into chopped accents and a sidechained chorus drop; mixed group shouts in a unison hook.",
    "dynamicMood": "Hypnotic Atmospheric",
    "recommendedBpmAdjustment": "138-145 BPM",
    "crowdResonancePotential": "HIGH",
    "suggestedTransitions": [
      "Filtered Echo Sweep",
      "Sub-bass Fade"
    ],
    "recommendedOverlays": [
      "Granular Glitch Layer",
      "Nocturnal Drone Pad"
    ]
  },
  {
    "id": "d7401158-c3d4-45bf-b18b-91efc2a0dcdd",
    "name": "Liquid Sunlight Dreams",
    "title": "Liquid Sunlight Dreams",
    "artist": "Ambient",
    "handle": "emergenceofone",
    "sunoUrl": "https://suno.com/song/d7401158-c3d4-45bf-b18b-91efc2a0dcdd",
    "embedUrl": "https://suno.com/embed/d7401158-c3d4-45bf-b18b-91efc2a0dcdd",
    "audioUrl": "https://cdn1.suno.ai/d7401158-c3d4-45bf-b18b-91efc2a0dcdd.mp4",
    "videoUrl": "https://cdn1.suno.ai/d7401158-c3d4-45bf-b18b-91efc2a0dcdd.mp4",
    "imageUrl": "https://cdn2.suno.ai/image_d7401158-c3d4-45bf-b18b-91efc2a0dcdd.jpeg",
    "imageLargeUrl": "https://cdn2.suno.ai/image_large_d7401158-c3d4-45bf-b18b-91efc2a0dcdd.jpeg",
    "modelVersion": "v6",
    "modelName": "chirp-goose",
    "duration": 319,
    "durationFormatted": "5:19",
    "createdAt": "2026-10-21T20:02:37.296Z",
    "dateStr": "2026/10/21",
    "playCount": 3,
    "upvoteCount": 1,
    "bpm": 128,
    "harmonicKey": "8A",
    "isInstrumental": false,
    "isRemix": true,
    "isPersonaRoot": false,
    "displayTags": "progressive electronic, ambient",
    "tags": "Progressive electronic with shimmering synth atmospheres, deep analog bass sequences, glassy arpeggiators, wide evolving pads, and crisp restrained percussion; spacious stereo, warm low end, luminous highs; airy melodic vocals climb to clipped rhythmic top notes; steady driving pulse, gradual build to an anthemic peak, then sparse ambient dissolves.",
    "lyrics": "[Verse 1]\nGolden rivers in the morning sky\nFalling softly as the night drifts by\nEvery droplet is a burning star\nSpilling over from a world afar\nI lift my hands to catch the glow\nWarm reflections on my skin unfold\nEvery shimmer feels like borrowed time\nLiquid sunlight pouring through my mind\n\n[Chorus]\nLiquid sunlight, let it fall on me\nFlowing bright across this endless sea\nTurn the shadows into glowing streams\nMelt the darkness into lucid dreams\nLiquid sunlight, let it fill my veins\nRun like fire through these scattered plains\nEvery heartbeat turning into light\nLiquid sunlight flooding through the night\n\n[Verse 2]\nSilver halos in the rising heat\nGolden echoes underneath my feet\nEvery footprint leaves a shining trace\nGlowing patterns on an open space\nI taste the morning on my tongue\nAmber rivers where the songs are sung\nEvery color bends and realigns\nLiquid sunlight bending all the lines\n\n[Chorus]\nLiquid sunlight, let it fall on me\nFlowing bright across this endless sea\nTurn the shadows into glowing streams\nMelt the darkness into lucid dreams\nLiquid sunlight, let it fill my veins\nRun like fire through these scattered plains\nEvery heartbeat turning into light\nLiquid sunlight flooding through the night\n\n[Bridge]\nDripping from the edges of the dawn (ohh)\nPainting all the faces that have gone\nEvery tear becomes a spark that flies\nRising like a comet through the skies\nHold it in a river made of glass\nWatch the burning seconds slowly pass\nI could live forever in this shine\nLiquid sunlight, yours and mine\n\n[Chorus]\nLiquid sunlight, let it fall on me\nFlowing bright across this endless sea\nTurn the shadows into glowing streams\nMelt the darkness into lucid dreams\nLiquid sunlight, let it fill my veins\nRun like fire through these scattered plains\nEvery heartbeat turning into light\nLiquid sunlight flooding through the night",
    "playlists": [
      "Ambient",
      "Published"
    ],
    "type": "Suno Ambient Stream",
    "archetype": "Zenith Void",
    "district": "WATSON_DISTRICT",
    "resonanceRatio": 0.96,
    "coherenceScore": 98.4,
    "subBassLevel": "HEAVY",
    "spectralDensity": "HIGH_FIDELITY",
    "description": "Progressive electronic with shimmering synth atmospheres, deep analog bass sequences, glassy arpeggiators, wide evolving pads, and crisp restrained percussion; spacious stereo, warm low end, luminous highs; airy melodic vocals climb to clipped rhythmic top notes; steady driving pulse, gradual build to an anthemic peak, then sparse ambient dissolves.",
    "dynamicMood": "Hypnotic Atmospheric",
    "recommendedBpmAdjustment": "128-145 BPM",
    "crowdResonancePotential": "HIGH",
    "suggestedTransitions": [
      "Filtered Sweep",
      "Sub-Bass Crossfade"
    ],
    "recommendedOverlays": [
      "Analog Glow Spectrum",
      "Sub-Bass Mono Lock"
    ]
  },
  {
    "id": "d44f16d5-4ea4-445c-8730-6c1d433839e3",
    "name": "The Room Stays Open",
    "title": "The Room Stays Open",
    "artist": "Ambient",
    "handle": "emergenceofone",
    "sunoUrl": "https://suno.com/song/d44f16d5-4ea4-445c-8730-6c1d433839e3",
    "embedUrl": "https://suno.com/embed/d44f16d5-4ea4-445c-8730-6c1d433839e3",
    "audioUrl": "https://cdn1.suno.ai/d44f16d5-4ea4-445c-8730-6c1d433839e3.mp4",
    "videoUrl": "https://cdn1.suno.ai/d44f16d5-4ea4-445c-8730-6c1d433839e3.mp4",
    "imageUrl": "https://cdn2.suno.ai/image_d44f16d5-4ea4-445c-8730-6c1d433839e3.jpeg",
    "imageLargeUrl": "https://cdn2.suno.ai/image_large_d44f16d5-4ea4-445c-8730-6c1d433839e3.jpeg",
    "modelVersion": "v6",
    "modelName": "chirp-goose",
    "duration": 223,
    "durationFormatted": "3:43",
    "createdAt": "2026-09-29T15:54:33.797Z",
    "dateStr": "2026/09/29",
    "playCount": 23,
    "upvoteCount": 3,
    "bpm": 138,
    "harmonicKey": "8A",
    "isInstrumental": false,
    "isRemix": false,
    "isPersonaRoot": false,
    "displayTags": "Dark electronic alternative, Tense synth",
    "tags": "Dark electronic alternative, Tense synthpop, Cinematic electronic",
    "lyrics": "[Verse 1]\nYou labeled every drawer in the apartment\nI kept the one marked things we couldn't name\nThe kettle clicked at six, the pipes complained\nYour blue mug held a hairline through the glaze\n\n[Pre-Chorus]\nI took the hinges from the bedroom door\nSet each small screw beside the kitchen sink\nIf I can see how every piece was made\nMaybe I can choose what stays\n\n[Chorus]\nTake it apart, not to make it disappear\nLay every piece where we can see it clear\nThe cracked cup, the key, the note beneath the frame\nWe don't have to put it back the same\n\n[Verse 2]\nThe hallway paint came off in paper curls\nA strip of yellow showed beneath the gray\nI found your grocery list behind the switch\nThree pears, soap, and something for the rain\n\n[Pre-Chorus]\nI set the old clock face down on the floor\nIts hands still pointing somewhere we had been\nIf I can hear the quiet in the room\nMaybe I can let the air come through\n\n[Chorus]\nTake it apart, not to make it disappear\nLay every piece where we can see it clear\nThe cracked cup, the key, the note beneath the frame\nWe don't have to put it back the same\n\n[Bridge]\nNo grand goodbye, no clean and final line\nJust dust along the shelf, a folded map\nYou take the books, I'll take the little plant\nWe leave the door unlatched and don't look back\n\n[Final Chorus]\nTake it apart, and let the pieces rest\nKeep what still can hold, release the rest\nThe cracked cup, the key, the note beneath the frame\nWe don't have to put it back the same\n\n[Outro]\nThe kettle cools\nThe room stays open\n",
    "playlists": [
      "Ambient",
      "Published"
    ],
    "type": "Suno Ambient Stream",
    "archetype": "Zenith Void",
    "district": "WATSON_DISTRICT",
    "resonanceRatio": 0.96,
    "coherenceScore": 98.4,
    "subBassLevel": "HEAVY",
    "spectralDensity": "HIGH_FIDELITY",
    "description": "Dark electronic alternative, Tense synthpop, Cinematic electronic",
    "dynamicMood": "Hypnotic Atmospheric",
    "recommendedBpmAdjustment": "128-145 BPM",
    "crowdResonancePotential": "HIGH",
    "suggestedTransitions": [
      "Filtered Sweep",
      "Sub-Bass Crossfade"
    ],
    "recommendedOverlays": [
      "Analog Glow Spectrum",
      "Sub-Bass Mono Lock"
    ]
  }
];

export const DEFAULT_SUNO_SET_PLAN = [
  {
    id: 'c685b49d-e8ab-4743-a8f8-93eb5989b2ac',
    title: 'Ambient',
    artist: 'Ambient (@emergenceofone)',
    bpm: 138,
    key: '8A',
    transition: 'Spectral Pad -> Midway Bassdrop',
    audioUrl: 'https://cdn1.suno.ai/c685b49d-e8ab-4743-a8f8-93eb5989b2ac.mp4',
    sunoUrl: 'https://suno.com/song/c685b49d-e8ab-4743-a8f8-93eb5989b2ac'
  },
  {
    id: '5124b5d3-6d0d-4f51-aca2-7d73c84f43eb',
    title: 'From The Ashes (Ambient Mix)',
    artist: 'Ambient × @its_just_list',
    bpm: 138,
    key: '8A',
    transition: 'Sidechained Synth Wash Blend',
    audioUrl: 'https://cdn1.suno.ai/5124b5d3-6d0d-4f51-aca2-7d73c84f43eb.mp4',
    sunoUrl: 'https://suno.com/song/5124b5d3-6d0d-4f51-aca2-7d73c84f43eb'
  },
  {
    id: 'b706d9eb-dd42-45b2-856f-dd0ce766d1f5',
    title: 'Neon Horizon (Part 2)',
    artist: 'Ambient (@emergenceofone)',
    bpm: 138,
    key: '8A',
    transition: 'Offbeat Bassline Lock',
    audioUrl: 'https://cdn1.suno.ai/b706d9eb-dd42-45b2-856f-dd0ce766d1f5.mp4',
    sunoUrl: 'https://suno.com/song/b706d9eb-dd42-45b2-856f-dd0ce766d1f5'
  },
  {
    id: 'f2efd971-819f-4e06-85f3-421bbfeadf2c',
    title: 'Hypnotic Pulse',
    artist: 'Ambient (@emergenceofone)',
    bpm: 140,
    key: '7A',
    transition: 'Suspended-Pad Breakdown Rebuild',
    audioUrl: 'https://cdn1.suno.ai/f2efd971-819f-4e06-85f3-421bbfeadf2c.mp4',
    sunoUrl: 'https://suno.com/song/f2efd971-819f-4e06-85f3-421bbfeadf2c'
  },
  {
    id: '0cc9497a-9804-46f4-9374-0af08810e604',
    title: 'Rolling Ground Bass',
    artist: 'Ambient (@emergenceofone)',
    bpm: 142,
    key: '8A',
    transition: '16th-Note Ground Bass Swap',
    audioUrl: 'https://cdn1.suno.ai/0cc9497a-9804-46f4-9374-0af08810e604.mp4',
    sunoUrl: 'https://suno.com/song/0cc9497a-9804-46f4-9374-0af08810e604'
  },
  {
    id: '8ff903b7-4e25-454d-8a4c-56d49532a6dc',
    title: 'Neon Horizon (Part 1)',
    artist: 'Ambient (@emergenceofone)',
    bpm: 145,
    key: '9A',
    transition: 'Acid Squelch & Gated Riser Drop',
    audioUrl: 'https://cdn1.suno.ai/8ff903b7-4e25-454d-8a4c-56d49532a6dc.mp4',
    sunoUrl: 'https://suno.com/song/8ff903b7-4e25-454d-8a4c-56d49532a6dc'
  },
  {
    id: 'd7401158-c3d4-45bf-b18b-91efc2a0dcdd',
    title: 'Liquid Sunlight Dreams',
    artist: 'Ambient (@emergenceofone)',
    bpm: 128,
    key: '8A',
    transition: 'Analog Glow Spectrum -> Sub-Bass Crossfade',
    audioUrl: 'https://cdn1.suno.ai/d7401158-c3d4-45bf-b18b-91efc2a0dcdd.mp4',
    sunoUrl: 'https://suno.com/song/d7401158-c3d4-45bf-b18b-91efc2a0dcdd'
  },
  {
    id: 'd44f16d5-4ea4-445c-8730-6c1d433839e3',
    title: 'The Room Stays Open',
    artist: 'Ambient (@emergenceofone)',
    bpm: 138,
    key: '8A',
    transition: 'Tense Synth Breakdown -> Sub-Bass Drop',
    audioUrl: 'https://cdn1.suno.ai/d44f16d5-4ea4-445c-8730-6c1d433839e3.mp4',
    sunoUrl: 'https://suno.com/song/d44f16d5-4ea4-445c-8730-6c1d433839e3'
  },
  {
    id: 'a47e5399-64fb-4d90-9225-8396363251b8',
    title: 'Heatwave',
    artist: 'Ambient (@emergenceofone)',
    bpm: 145,
    key: '8A',
    transition: 'Peak-Time "Heat" Vocal Chop Lock',
    audioUrl: 'https://cdn1.suno.ai/a47e5399-64fb-4d90-9225-8396363251b8.mp4',
    sunoUrl: 'https://suno.com/song/a47e5399-64fb-4d90-9225-8396363251b8'
  }
];

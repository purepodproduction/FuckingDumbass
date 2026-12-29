# Fucking Clueless — automated pipeline

Repo: purepodproduction/FuckingDumbass. Videos are served publicly from
`https://raw.githubusercontent.com/purepodproduction/FuckingDumbass/main/<file>`.

## Accounts (Windsor.ai for Social Media connector)
- Instagram `fuckin.clueless` — account id 17841466613131308, action `create_video_post`
  (always `is_ai_generated: true`, `share_to_feed: true`).
- YouTube `purepodproduction@gmail.com` — account id 157834, action `upload_video`
  (`privacy_status: public`, `made_for_kids: false`, `category_id: "23"`, title = `yt_title`,
  description ends with "Animated with AI tools; voice is AI-generated."). Upload the `videos_yt/` copy (see below).
  Windsor has a shared daily YouTube capacity; if it is used up, skip YouTube this run.
- TikTok `fucking.clueless` — account id _000EL9grutxvwZaODzoa4DyxppWCmaa3vDE, action `create_video_post`.
  Posts arrive PRIVATE until TikTok approves Windsor's app (Nick makes them public in the app).
  If TikTok refuses (scope / domain), skip TikTok this run.

## Who posts where (since 2026-12-07: 10 videos a day)
- Daily slots (ET), same on every platform: 9:45 AM, 11:15 AM, 12:45 PM, 2:15 PM, 3:45 PM, 5:15 PM,
  6:45 PM, 8:15 PM, 9:45 PM, 11:15 PM. One video per slot.
- Instagram: posting task fires 2 min before each slot and posts the next video through Windsor.
  If Windsor fails it sets `instagram_error` and the Chrome task posts it through instagram.com.
- YouTube (since 2026-12-15): a CLOUD task (3:41 AM ET daily) schedules every unscheduled video through Windsor
  `youtube_upload_video` (privacy private + publish_at = slot). No Mac needed. `posted.youtube` = "<id> scheduled via Windsor <YYYY-MM-DD HH:MM> ET".
- TikTok (YouTube too only as a fallback): a Chrome task on Nick's Mac (10:17 AM ET, backup 1:17 PM; reminders 9:17 AM and 12:17 PM)
  schedules every unscheduled video into the next free slots in YouTube Studio and TikTok Studio.
  Production (2:19 AM) makes 12 > the 9 slots left after 10:17, so the leftovers fill the next day's
  early slots (9:45, 11:15 …) ahead of time.
  `posted.youtube` / `posted.tiktok` hold the video id or "scheduled via … Studio <YYYY-MM-DD HH:MM> ET".
- Chrome tips: files over ~10 MB must be re-encoded (ffmpeg, ~1.65 Mb/s video) before file_upload.
  YouTube: make sure the active account is the FuckingClueless channel (purepodproduction@gmail.com);
  switch via the account menu → Switch account if another account is active. TikTok: a newly scheduled
  post can take a minute or more to show in the Posts list — wait and reload before ever re-uploading.

## YouTube-safe copies (since 2026-12-07)
YouTube age-restricts videos with heavy profanity in the audio, captions, title or description, and
age-restricted Shorts get far fewer views. So YouTube only ever gets a cleaned copy:
- `videos_yt/<same file name>.mp4`: every spoken "fucking" replaced by a 1 kHz bleep and every caption
  showing "F***ING". TikTok and Instagram keep the uncensored `videos/` file.
- Made by `maker/ytclean.py <name> ../videos/<file>.mp4 ../videos_yt/<file>.mp4` right after `make.sh`.
  It uses the exact word timings tts2.py now writes into `<name>.json` ("swears"), and only re-renders
  the frames that show a swear caption (fast). It refuses to run if the timings are missing or don't
  match the captions — never upload an uncensored file to YouTube instead.
- YouTube description has no swearing: "Some people are just clueless.\n\n#Shorts #funny #comedy
  #animation #3danimation\n\nAnimated with AI tools; voice is AI-generated." `yt_title` must never
  contain profanity (captions/TikTok/Instagram can).
- YouTube never skips a video: before uploading, run `python3 ytensure.py videos/<file>.mp4` (from maker/,
  after setup.sh). It makes any missing `videos_yt/` copy: exact timings if it can reproduce them
  (re-runs tts2.py at the matching speed), otherwise it bleeps each whole caption chunk with the swear.
  Never upload a `videos/` file to YouTube.
- queue.json entries carry `"name"` (the maker name / `<name>.json`) since 2026-12-07; older entries are
  matched by frame count.

## Backups and flops (since 2026-12-07)
- Production makes 12 videos per run; whatever isn't posted that day stays in the queue as backups.
- Flop rule: a post is a flop if, 24–48 h after it went live, its views are below half the average views
  of that platform's previous 10 posts. Each flop gets ONE extra backup post on that platform: the oldest
  queue entry not yet on that platform, scheduled at the next free half-way time between two slots
  (e.g. 10:30 AM, 2:00 PM …). Mark the flopped entry with `"flop": {"<platform>": "<views> vs avg <avg>"}`
  and the backup's posted value with "… (backup for <file>)". Never flag the same post twice.

## Production run (daily)
Makes 12 new videos and appends them to `queue.json` (skip if 30+ entries are still unposted anywhere).
See "Making a video" below.

## Style v2 (branch style-v2, Dec 26 2026; waiting on Nick's OK before the nightly batch uses it)
Matches the reference look Nick sent: realistic-proportion low-poly people, full busy sets, fast cuts, word-by-word captions.
- Code: `maker/look2.js` (person2 slim people with faceted heads, pose2, crowd, world2 warm light + haze, street2 facades,
  ground, town-from-above, space + earth) and `maker/videos2.js` (shot builder `shot()`, `faceCam`, `move`; each video is
  `videos2.<name> = [...shots]` with `.look = 'v2'`). main.js turns on ACES tone mapping and the v2 captions for those videos.
  Old videos never load v2 code paths, so ytclean/ytensure re-renders of them are unchanged.
- Captions: 2-4 words per script chunk; the word being spoken is yellow, the rest white, thick black outline + soft shadow,
  at 62% height. No top label chips (`lab`) and no DAY badges in v2.
- Shots: roughly one shot per caption (a cut about every second). Mix wide establishing shots of full sets with 15-30 extras,
  tracking shots, low angles, and face close-ups (`faceCam`, mouth wide open for reactions). Escalate to big scale jumps
  (whole town from above, space with the Earth) like the references. The crowd hides extras that block the camera.
- Every video gets a new main character (person2 with new colours), never the same outfit twice in a row.
- Voice: ElevenLabs designed voice "Ben" (`1mInw84fjkAECEZFGxZj`, style `ben`, model eleven_v4). The production environment
  needs Nick's ElevenLabs key as a network secret on the Default cloud environment (host api.elevenlabs.io,
  header `xi-api-key`, no prefix; eleven.py then sends no key itself) or `ELEVENLABS_API_KEY`; until Dec 26 2026 it had neither, so every video so far was
  narrated by Kokoro even though George was selected. voice.json fallback is now "stop" so this can't happen silently again.
- Rendering in a container without Playwright's browser: `CHROME_PATH=<chromium binary> node render.js ...` (render.js passes it
  as executablePath). The sneeze test used `@sparticuz/chromium` from npm with `LD_LIBRARY_PATH=/tmp/al2/lib`.
- Test video: `sneeze` (scripts-v2test.json), rendered with Kokoro for timing because ElevenLabs wasn't reachable.

## Making a video
- `maker/setup.sh` once per container. `maker/make.sh <name> <scripts json> <speed> <out mp4>`.
- Look: since style v2 is live, EVERY new video is a v2 video (see "Style v2" above): scenes in `maker/videos2.js` with the
  look2.js helpers, `.look = 'v2'`, no `lab` chips. Old videos.js helpers stay only for re-renders of old videos.
- Style rules (keep these):
  - 35–50 s, vertical 720x1280, low-poly 3D in the v2 look, word-by-word Montserrat-900 captions.
  - Narrator line structure always includes the beat `["So you,", 2], ["being a", 0], ["fucking dumbass,", 3]`
    and ends with `["So you're a", 0], ["fucking dumbass.", 1]`.
  - Rotate story structures: classic (problem → dumbass beat → escalating nonsense),
    start-at-the-ending ("Let's go back."), time skips ("Day one…"), normal people vs you.
  - New main character, new setting each time; stack random details that shouldn't matter
    (pet names, weirdly specific prices/years, background objects).
  - No real brands, no real people, nothing about real public figures.
  - Voice: ElevenLabs George once a style is selected in `maker/voice.json` (see "ElevenLabs narration" below);
    until then, and as the fallback:
    Kokoro `bm_george` (British narrator, en-gb), fp32 model (default in tts2.py, since 2026-12-05).
    Speed ~1.1 usually lands 35–50 s. tts2.py says "dumbass" with a silent b, reads "So you, being a
    fucking dumbass," as one phrase, and uses no pitch effects, so the delivery stays smooth.
  - Delivery (since 2026-12-06): `STYLE=punchy` is the default in tts2.py — setup sentences run together fast,
    lines with "fucking" get a short beat before them and land slower and ~2 dB louder. This makes videos
    ~15% shorter than before, so write a line or two more to stay in 35–50 s. `STYLE=classic` restores the
    old pacing; `INTONATION=1.4` (off by default) widens George's pitch range via the WORLD vocoder (needs `pyworld`).
- ElevenLabs narration (added 2026-12-08, `maker/eleven.py`, config `maker/voice.json`):
  - Voice: ElevenLabs "George - Warm, Captivating Storyteller" (`JBFqnCBsd6RMkjVDRZzb`), model `eleven_v4`.
    `voice.json` "selected" names the delivery style Nick picked from the five samples (1-warm, 2-deadpan,
    3-hyped, 4-mischievous, 5-exasperated). While "selected" is null, tts2.py uses Kokoro exactly as before.
  - Once selected, `tts2.py` / `make.sh` are called the same way; tts2.py hands every script to eleven.py, which
    makes ONE ElevenLabs request per video (whole script, so the delivery is consistent) and writes the same
    `<name>_voice.wav` + `<name>.json`. Caption, shot and swear (bleep) times come from ElevenLabs'
    character timestamps of the real audio. The speed argument is ignored (eleven_v4 has no speed control):
    keep scripts ~480–560 characters to land 35–50 s. "dumbass" needs no respelling.
  - API key: `ELEVENLABS_API_KEY` environment variable only — never in the repo, prompts or logs.
    `python3 eleven.py --quota` prints the characters left. The environment must be allowed to reach
    `api.elevenlabs.io`.
  - Credit saving: responses are cached in `maker/tts_cache/` (gitignored) by hash of voice+model+style+text, so
    re-running tts2.py for the same script (make.sh after the preview, re-renders) is free. 4xx errors (bad key,
    out of credits) are never retried; network/5xx errors are retried once. ytensure.py never re-voices old
    videos through ElevenLabs (PROVIDER=kokoro).
  - If ElevenLabs fails, `voice.json` "fallback": "kokoro" narrates that video with Kokoro instead (its
    `<name>.json` "provider" then starts with `kokoro`) — report this in the run's summary. "stop" fails instead.
  - Mix (`make.sh`): ElevenLabs voice gets a light highpass + compressor (no Kokoro EQ), everything is normalized
    to -14 LUFS / -1.5 dBTP, with a 40 ms fade-in and 0.5 s fade-out. Optional background music:
    `maker/music/<name>.mp3` or `MUSIC=<file>` — looped, levelled to -34 LUFS (~20 LU under the voice) and ducked
    further under speech. No music file = voice only, as before.
- Add the script to a new `maker/scriptsN.json`, add the shot list to `maker/videos2.js`
  (`videos2.<name> = [...]` built with `shot()`, then `videos2.<name>.look = 'v2'`; one shot per caption or two,
  see the `sneeze` video as the model), then
  `node render.js <name> preview` and look at the stills: fix any shot where a face is cut off,
  the subject is off-screen, or the camera is inside an object, before the full render.
- Put finished files in `videos/` as `<n>-<slug>.mp4`, make the YouTube copy with
  `python3 ytclean.py <name> ../videos/<n>-<slug>.mp4 ../videos_yt/<n>-<slug>.mp4` (from maker/),
  look at one still of it to check the caption reads "F***ING", and append to `queue.json`
  with a short punchline caption + the standard hashtags.

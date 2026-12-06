# Fucking Clueless — automated pipeline

Repo: purepodproduction/FuckingDumbass. Videos are served publicly from
`https://raw.githubusercontent.com/purepodproduction/FuckingDumbass/main/<file>`.

## Accounts (Windsor.ai for Social Media connector)
- Instagram `fuckin.clueless` — account id 17841466613131308, action `create_video_post`
  (always `is_ai_generated: true`, `share_to_feed: true`).
- YouTube `purepodproduction@gmail.com` — account id 157834, action `upload_video`
  (`privacy_status: public`, `made_for_kids: false`, `category_id: "23"`, title = `yt_title`,
  description ends with "Animated with AI tools; voice is AI-generated.").
  Windsor has a shared daily YouTube capacity; if it is used up, skip YouTube this run.
- TikTok `fucking.clueless` — account id _000EL9grutxvwZaODzoa4DyxppWCmaa3vDE, action `create_video_post`.
  Posts arrive PRIVATE until TikTok approves Windsor's app (Nick makes them public in the app).
  If TikTok refuses (scope / domain), skip TikTok this run.

## Who posts where (since 2026-12-05)
- Instagram: the 3x-daily posting task, through Windsor.
- YouTube + TikTok: a daily Chrome task on Nick's Mac schedules each new video in YouTube Studio and
  TikTok Studio (Windsor's TikTok link can't publish, and Windsor's YouTube capacity is shared and often full).
  `posted.youtube` / `posted.tiktok` hold the video id or "scheduled via … Studio <time> ET".

## Posting run (3x a day)
1. Clone the repo. Read `queue.json`.
2. Pick the first video with no `instagram` entry in `posted`. Post it to Instagram, YouTube, TikTok.
3. Also, if an earlier video is missing `youtube` (or `tiktok`), retry that platform for ONE earlier video.
4. Record the returned ids in `posted`, commit, push.
5. If the queue has no unposted video, post nothing and report that the backlog is empty.

## Production run (daily)
Makes 3 new videos and appends them to `queue.json`. See "Making a video" below.

## Making a video
- `maker/setup.sh` once per container. `maker/make.sh <name> <scripts json> <speed> <out mp4>`.
- Style rules (keep these):
  - 35–50 s, vertical 720x1280, low-poly blocky 3D, yellow Montserrat-900 captions.
  - Narrator line structure always includes the beat `["So you,", 2], ["being a", 0], ["fucking dumbass,", 3]`
    and ends with `["So you're a", 0], ["fucking dumbass.", 1]`.
  - Rotate story structures: classic (problem → dumbass beat → escalating nonsense),
    start-at-the-ending ("Let's go back."), time skips ("Day one…"), normal people vs you.
  - New main character, new setting each time; stack random details that shouldn't matter
    (pet names, weirdly specific prices/years, background objects).
  - No real brands, no real people, nothing about real public figures.
  - Voice: Kokoro `bm_george` (British narrator, en-gb), fp32 model (default in tts2.py, since 2026-12-05).
    Speed ~1.1 usually lands 35–50 s. tts2.py says "dumbass" with a silent b, reads "So you, being a
    fucking dumbass," as one phrase, and uses no pitch effects, so the delivery stays smooth.
  - Delivery (since 2026-12-06): `STYLE=punchy` is the default in tts2.py — setup sentences run together fast,
    lines with "fucking" get a short beat before them and land slower and ~2 dB louder. This makes videos
    ~15% shorter than before, so write a line or two more to stay in 35–50 s. `STYLE=classic` restores the
    old pacing; `INTONATION=1.4` (off by default) widens George's pitch range via the WORLD vocoder (needs `pyworld`).
- Add the script to a new `maker/scriptsN.json`, add the scenes + shot list to `maker/videos.js`
  (add a key to the exported `videos` object — `videos.<name> = [...]`), then
  `node render.js <name> preview` and look at the stills: fix any shot where a face is cut off,
  the subject is off-screen, or the camera is inside an object, before the full render.
- Put finished files in `videos/` as `<n>-<slug>.mp4` and append to `queue.json`
  with a short punchline caption + the standard hashtags.

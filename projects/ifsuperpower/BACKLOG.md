
## Next video (requested 2026-12-02)
- Hair detaches from the head when characters move (seen in the Killer before/after test): replace the free
  `hairLag` offset with hair attached to the skull (pivot at the crown, a short spring chain that bends, never
  translates off the head). Fix in figure.mjs before the next video.
- Build the next video with the fluid-scene system from killer-child/full/pilot (continuous scenes, word-keyed acting,
  gaze/head lag, Rhubarb/MFA visemes, continuous camera, cut-safe motion blur).

## Next video: immersion (requested 2026-12-02 after the Stepmother film)
- Every concrete image the narrator names gets its own visual, even briefly: e.g. "He taught you to ride a bike" ->
  a short flashback vignette (Martin running beside young Mia on a bike) or at least a framed photo on a wall/table
  that the camera pushes into. Same for "cried at your funeral", "took your phone", "read your diary", etc.
  Rule of thumb: when the narration describes something the viewer can picture, show it; never leave a talking-head
  shot over a memory.
- Sound must never break immersion: no constant noise beds that read as radio hiss/static (room tone removed in the
  Stepmother fix); ambiences filtered and quiet, only where the scene motivates them.
- Character lines: gate the narrator's audio between the end of a character clip and the next narrated word
  (residual narrator tails sounded like an echo after 15 of 40 lines in Stepmother) -> build this into splice.py.
- Hands near the face are always drawn over it (figure.mjs nearFace rule) — fixed in the rig.

## Next videos: word-synced visual cues (requested 2026-12-02, "like Wiffle")
- The moment the narrator names a concrete thing, it appears: e.g. "bring your sneakers by Sunday night" -> the sneaker
  in focus, then a calendar that circles Sunday night. Built: ifsuperpower/src/visuals.mjs (calendar that circles the
  day / crosses weeks, building card, document whose signature writes itself or gets crossed out, signed page stack,
  object in focus, clock). Use 'center' cues (scene dims, item big) for the key nouns; a new cue every 2-3 s.
- First tried on Stepmother ch. VI (stills only); the user asked to save cost and apply it from the next video.

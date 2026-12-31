# Fourth version (2026-12-31, 20:10): this is the current final, 71.27 s
Only line 14 changed: "إنه معدي!" became "إنه بيتنقل من واحد للتاني!" (`fixline14.py`), voice, captions, times, sounds and render. The rest of the voice is the third version. 4,276 frames, -14.1 LUFS, no frozen or blank frames.

# Third version (2026-12-31, night): 70.37 s
Built by `fixvoice3.py` (uses `unpace.py`) from `audio/yawnfix4.mp3` and the second voice. In all 8 b-forms of the verb the t is held closed for 170 ms (was about 100). `tools/pace.py` cuts off the last b / k of a sentence, so `unpace.py` replaces it. Lines 14, 17, 18 reworded in voice and captions. White line above the brain shot fixed. 4,222 frames, -14.0 LUFS, no frozen or blank frames. No human ear has judged it yet. The reports below are about older versions.

# Voice fix (2026-12-31, evening): this replaces the first final
The verb "to yawn" was wrong in lines 1, 2, 5, 8, 12, 13, 15, 19. Those lines come from new recordings, lines 3, 4, 6, 7, 9-11, 14, 16-18 are unchanged. Every yawn word now shows one closed t and then the long a on the spectrogram. New length 70.17 s, new times, sounds and render. Built by `fixvoice.py`; source audio in `audio/`. The report below is about the first version.

# Episode 30 (yawning): QA report

- File: `elfahman-30-yawn.mp4`, 67.90 s (4,074 frames), 45.6 MB, H.264 + AAC 192k. One full render.
- Voice credits: 19,613 used before, 20,729 after = **1,116** (cap 1,250). Transcripts, times, sounds, render: 0.
- Checked by numbers, stills and two local transcripts. **No human ear has judged it yet.**

| Check | Result | How |
|---|---|---|
| 1080x1920, 60 fps | ✅ | ffprobe |
| Length 58-72 s | ✅ | 67.90 s |
| No blank or black frame | ✅ | every frame measured. The last 3 frames of line 18 are only the dark of the dog's mouth, its nose and the caption, as designed |
| الفهمان in lines 1 and 19 | ✅ | he and the room are there from the first frame of line 19; he leaves the picture only during the flight at the end of line 1, as designed. He never yawns: his mouth only follows the voice |
| Mute test 0, 1, 2, 3 s | ✅ | the whole hook card is readable from frame 0 |
| Captions = script | ✅ | 160 words, taken from `script.txt` |
| Captions never cover a mouth | ❌ | fixed in line 14 (below). Two short moments stay: line 14, about 0.4 s while the crowd pulls back, and the flight into the dog's mouth |
| Loop | ✅ | last 2 s and first 2 s: same room, same pose, hook text back on the board |
| Pauses | ✅ | longest 0.43 s; 0.15 s after the last word; line 1 pause 0.22 s |
| Line loudness | ✅ | quietest line 2.2 dB under the average |
| Loudness | ✅ | -14.0 LUFS, peak -1.6 dB |
| Word times | ✅ | a second method agrees within 0.16 s on all 160 words |

## Changes
- **Voice text:** the verb was heard "تتوب". It is sent as تِتْتَااوِب / بْتِتْتَااوِب / بِيِتْتَااوِب / يِتْتَااوِب / اتْتَاوْبْت in lines 1, 2, 4, 5, 12, 15, 19 (`voice.sent.txt`). Captions unchanged.
- **Line 19:** "ولو اتاوبت دلوقتي" comes from pre-test 3 (same voice, 0 extra credits), because the take was unclear there. The join is in the pause before "يبقى", at about 66.1 s.
- **Picture, line 14:** the crowd rows under the boy sit lower while zoomed in: the caption covered two mouths.
- **Picture, line 19:** the round opening starts 0.05 s further on: its first frame was plain maroon.

## What the local transcripts heard in the final file (each line cut out alone; med = whisper medium, big = large-v3-turbo)
Usual spelling differences: ق as ء, ه as ة, أربع as 4, and "تتتاوب" for the double t. Worth a listen: line 7 (med alone writes "ستلعب" for "بس طلع"), line 4 (the b at the end of "بيتاوب" is soft).

```
1. script: أغرب أربع حاجات جسمك بيعملها… وأول واحدة هتخليك تتاوب!
   med: أغرب أربع حاجات جسمت بيعملها وأول واحدة هتخليك تتتاوب
   big: أغرب أربع حاجات جسمك بيعملها وأول واحدة هتخليك تتتاوم
2. script: إنت بتتاوب كل يوم ييجي تسع مرات!
   med: انت بتتاول بكل يوم يجي تسع مرات
   big: انت بتتاوب كل يوم ييجي تسع مرات
3. script: ولحد النهارده، العلماء مش متفقين السبب إيه!
   med: ولحد النهاردة العلماء مش متفقين السبب ايه؟
   big: ولحد النهاردة العلماء مش متفقين السبب ايه
4. script: والموضوع بيبدأ قبل ما تتولد… حتى الجنين بيتاوب في بطن أمه!
   med: والموضوع بيبدأ قبل ما تتولد حتى الجنين بيتتاور في بطن أمه
   big: والموضوع بيبدأ قبل ما تتولد حتى الجنين بيتتاود في بطن أمه
5. script: السمك بيتاوب. التعابين بتتاوب. تقريبا كل حيوان ليه عمود فقري بيتاوب!
   med: السمك بيتتاوب التعابين بيتتاوب تقريباً كل حيوان لي عمود فقري بيتتاوب
   big: السمك بيتتاوب، التعابين بتتتاوب تقريباً كل حيوان ليه عمود فقري بيتتتاوب
6. script: زمان كانوا فاكرينه نقص أكسجين… جسمك عايز هوا، فبياخد نفس كبير.
   med: زمان كانوا فاكرينه نقص أكسوجين جسمك عايز هوة فبياخد نفس كبير
   big: زمان كانوا فاكرينوا نقص اكسوجين جسمك عايز هوى فبياخد نفس كبير
7. script: كلام معقول… بس طلع غلط!
   med: كلام معقول بس ستلعب غلط
   big: كلام معقول بس طلع غلط
8. script: خلوا ناس تتنفس أكسجين صافي… وبرضه فضلوا يتاوبوا!
   med: خلو ناس تتنفس أكسجين صافي وبردو فضلو يتوبو
   big: خلوا ناس تتنفس اكسوجين صافي وبرضو فضلوا يتوبوا
9. script: أقرب تفسير دلوقتي… إنك بتبرد مخك!
   med: اقرب تفسير دلوقتي انك بتبرد مخك
   big: أقرب تفسير دلوقتي إنك بتبرد مخك
10. script: بتفتح بوقك، يدخل هوا ساقع… فالدم اللي طالع لمخك ممكن يبرد.
   med: بتفتح بوقك يدخل هوى سائعة فالدم اللي طالع لمخك ممكن يبرد
   big: بتفتح بقك يدخل هوى سائع فالدم اللي طالع لمخك ممكن يبرد
11. script: زي ردياتير العربية بالظبط… بس لمخك!
   med: زي ردياتير العربية بالضبط بس المخك
   big: زي رادياتير العربية بالضبط بس المخك
12. script: عشان كده بتتاوب وإنت سهران، أو زهقان في المحاضرة.
   med: عشان كده بتتتاوب وانت صهران أو زهقان في المحاضرة
   big: عشان كده بتتاوب وانت صهران او زهقان في المحاضرة
13. script: وفي رياضيين بيتاوبوا قبل البطولة… مش نعسانين، ده مخهم بيجهز نفسه!
   med: وفي رياضيين بيتوبوا قبل البطولة مش نحسنين ده مخهم بيجهز نفسه
   big: وفي رياضيين بيتوبوا قبل البطولة مش نعسنين ده مخهم بيجهز نفسه
14. script: بس الأغرب من ده كله… إنه بيعدي!
   med: بس الأغرب من ده كله إنه بيعدي
   big: بس الأغرب من ده كله إنه بيعدي
15. script: حد يتاوب جنبك في المواصلات… ممكن تلاقي نفسك بتتاوب وراه.
   med: حد يتتاوب جنبك في المواصلات ممكن تلاقي نفسك بتتتاوب وراء
   big: حد يتتاوب جنبك في المواصلات ممكن تلاقي نفسك بتتتاوب وراه
16. script: وساعات… لمجرد إن حد جاب سيرته!
   med: وساعات لمجرد أن حد جاب سرته
   big: وساعات لمجرد ان حد جاب سيرته
17. script: والوحيدين اللي نادر لما يتعدوا… الأطفال تحت أربع سنين!
   med: والوحيدين اللي نادر لما يتعدوا الأطفال تحت 4 سنين
   big: والوحيدين اللي نادر لما يتعدوا الأطفال تحت أربع سنين
18. script: غير كده… حتى كلبك ممكن يتعدي منك!
   med: غير كده حتى كلبك ممكن يتعدى منك
   big: غير كده حتى كلبك ممكن يتعدى منك
19. script: ولو اتاوبت دلوقتي… يبقى إنت لسه عامل واحدة من…
   med: ولو اتوابت دلوقتي يبقى انت لسه عامل واحدة من
   big: ولو اتوبت دلوقتي يبقى انت لسه عامل واحدة من

```

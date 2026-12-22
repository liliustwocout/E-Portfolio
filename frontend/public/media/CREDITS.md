# Media credits

The scenery on this site is AI-generated. There is no stock footage.

| Slot | What | Made with |
| --- | --- | --- |
| V2.arrive | Train arriving at the country station, 120-frame scroll sequence | Gemini image-to-video, from the G3 painting |
| V3.tunnel | Tunnel ride, 120-frame scroll sequence | Gemini image-to-video, from the G4 painting |
| V5.subway | Old underground platform, 9 s loop | Gemini image-to-video, from an underground-station painting made in the same chat |
| V1.*, G1–G8 | Painted backgrounds and window scenery (G3 lives on as the first frame of V2) | Gemini image generation |
| G2 clouds (bank, cloud-*, wisp-*, sea-*) | Drifting wisps, the banks that rise when leaving Tà Xùa, and the flowing sea of clouds | Gemini image generation, cut out with `scripts/art/key_clouds.py`; the flow map comes from `scripts/art/cloud_flow.py` |
| L1 train | Side view of the train on the loading screen | Gemini image generation, cut out with `scripts/art/key_props.py --wide` |
| G10.* | Station stamps | Gemini image generation, recoloured to one ink |
| G12.* | Skill props in the tunnel | Gemini image generation, cut out with `scripts/art/key_props.py` |
| G11.* | Paintings of Hà Giang, Tam Đảo and Tà Xùa, shown until the real travel clips are added | Gemini image generation |
| G13.*, G15.* | Project and milestone paintings | Gemini image generation |
| G14.* | Event paintings, shown until the real photos are added | Gemini image generation |
| G16.* | Coast line of the milestones: sky, sea, track, train | Gemini image generation, layer split |
| G17.* | Photo table and its prints | Gemini image generation |
| P1.* | The five passengers, the suitcase and the hanging sign in the carriage | Gemini image generation and image-to-video, cut out with `scripts/art/cut_passengers.py` |

Local edits: layer split, upscale, loop crossfade, and removal of the visible Gemini logo in the corner. The invisible SynthID watermark was not touched.

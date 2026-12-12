"""Make an editable cut in the Blender sequencer from the rendered reels."""

import os
import sys
from pathlib import Path

import bpy as b

base = Path(__file__).resolve().parent
os.chdir(base)
sys.path.insert(0, str(base))
from story import cuts

b.ops.wm.read_factory_settings(use_empty=True)
sc = b.context.scene
sc.name = "DAYBREAK   /   Picture edit"
sc.render.resolution_x = 1920
sc.render.resolution_y = 1080
sc.render.resolution_percentage = 100
sc.render.fps = 24
sc.frame_start = 1
sc.frame_end = 2880
sc.view_settings.view_transform = "Standard"
sc.render.image_settings.media_type = "VIDEO"
sc.render.image_settings.file_format = "FFMPEG"
sc.render.ffmpeg.format = "MPEG4"
sc.render.ffmpeg.codec = "H264"
sc.render.ffmpeg.audio_codec = "AAC"
sc.render.ffmpeg.audio_bitrate = 320
sc.render.ffmpeg.constant_rate_factor = "PERC_LOSSLESS"
sc.render.filepath = "//Daybreak-edit.mp4"
sc.sync_mode = "AUDIO_SYNC"
sc.render.use_sequencer = True
ed = sc.sequence_editor_create()
audio = ed.strips.new_sound("After Winter   /   Music and effects", str(base / "out/Daybreak.wav"), 1, 1)
audio.show_waveform = True
boundaries = [*cuts, 120]
for t, end in zip(boundaries, boundaries[1:]):
    frame = 1 + t * 24
    sc.timeline_markers.new(cuts[t], frame=frame)
    reel, start = ("winter", 0) if t == 0 else ("spark", 11) if t == 11 else ("flight", 20)
    path = base / "build" / (reel + ".mp4")
    strip = ed.strips.new_movie(cuts[t], str(path), 2, 1 + start * 24)
    strip.frame_offset_start = (t - start) * 24
    strip.frame_offset_end = strip.frame_duration - (end - start) * 24
    assert strip.frame_final_start == frame and strip.frame_final_end == end * 24 + 1
    strip.select = False
audio.select = False
sc.frame_set(24 * 22 + 1)
for area in b.context.screen.areas:
    if area.type == "VIEW_3D":
        area.type = "SEQUENCE_EDITOR"
        area.spaces.active.view_type = "SEQUENCER_PREVIEW"
        for region in area.regions:
            if region.type == "WINDOW":
                with b.context.temp_override(area=area, region=region):
                    if b.ops.sequencer.view_all.poll():
                        b.ops.sequencer.view_all()
# Write portable paths relative to the edit, after probing the media.
for item in ed.strips:
    if item.type == "MOVIE":
        item.filepath = "//../build/" + Path(item.filepath).name
audio.sound.filepath = "//Daybreak.wav"
b.ops.wm.save_as_mainfile(filepath=str(base / "out/Daybreak-Edit.blend"), relative_remap=False)

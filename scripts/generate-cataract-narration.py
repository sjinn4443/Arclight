"""Generate packaged multilingual AAC with the established bounded-speed TTS.

Uses cached per-cue source utterances on rebuild. CATARACT_WORK_DIR can put
large authoring intermediates on a different drive from the app workspace.
"""
import asyncio
import hashlib
import importlib.util
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT / "tmp/fundal-narration-tools"))
spec = importlib.util.spec_from_file_location("fundal_narration", ROOT / "scripts/generate-fundal-narration.py")
pipeline = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pipeline)


def localized_cues(script, language):
    cues = pipeline.resolve_language_cues(script, language, "timedAudioCues")
    sources = {cue["id"]: cue for cue in script["cues"]}
    for cue in cues:
        source = sources[cue["id"]]
        for bound in ("start", "end"):
            cue[bound] = source.get(bound + "ByLanguage", {}).get(language, cue[bound])
    return cues


def match_fundoscopy_voice(ffmpeg, master, duration):
    """Match synthesized English to the original How to Examine recording."""
    output = master.with_name("fundoscopy-matched.wav")
    filters = (
        "rubberband=pitch=0.850:formant=preserved:transients=crisp:pitchq=quality,"
        "highpass=f=85,lowshelf=f=275:g=0.4,"
        "equalizer=f=1450:t=o:w=1.65:g=-2.7,"
        "equalizer=f=2800:t=o:w=1.4:g=2.1,volume=1.55dB,apad"
    )
    pipeline.run([
        str(ffmpeg), "-y", "-loglevel", "error", "-i", str(master),
        "-af", filters, "-t", str(duration), "-c:a", "pcm_s16le", str(output),
    ])
    return output


def add_exam_recording(ffmpeg, master, script, language):
    """Insert the original guide recording after any TTS processing."""
    excerpt = script["recordedExcerpt"]
    track = ROOT / "public/narration" / excerpt["folder"] / "full-animation" / f"{language}.m4a"
    first = next(c for c in script["cues"] if c["id"] == excerpt["cueIds"][0])
    delay = round(first["start"] * 1000)
    output = master.with_name("with-examination.wav")
    filters = (
        f"[1:a]atrim=start={excerpt['sourceStart']}:end={excerpt['sourceEnd']},"
        f"asetpts=PTS-STARTPTS,adelay={delay}:all=1[exam];"
        "[0:a][exam]amix=inputs=2:duration=first:normalize=0[out]"
    )
    pipeline.run([
        str(ffmpeg), "-y", "-loglevel", "error", "-i", str(master), "-i", str(track),
        "-filter_complex", filters, "-map", "[out]", "-ar", "48000", "-ac", "1", str(output)
    ])
    return output


async def main():
    folder = ROOT / "public/narration/cataract/full-animation"
    script = json.loads((folder / "script.json").read_text(encoding="utf-8"))
    ffmpeg = pipeline.find_ffmpeg(None, ROOT / "tmp/fundal-narration-tools")
    work_root = Path(os.environ.get("CATARACT_WORK_DIR", ROOT / "tmp/cataract"))
    tracks = {}
    selected_ids = {s for s in os.environ.get("CATARACT_CUE_IDS", "").split(",") if s}
    for language, voice in script["languages"].items():
        cues = localized_cues(script, language)
        if selected_ids:
            cues = [cue for cue in cues if cue["id"] in selected_ids]
            if {c["id"] for c in cues} != selected_ids:
                raise ValueError("Unknown requested cue IDs")
        recorded_ids = set(script["recordedExcerpt"]["cueIds"])
        include_exam = not selected_ids or bool(selected_ids & recorded_ids)
        if include_exam and selected_ids:
            # Replace the entire continuous recording in one pass.
            cues = [c for c in localized_cues(script, language) if c["id"] in selected_ids | recorded_ids]
        synthesized = [c for c in cues if c["id"] not in recorded_ids]
        work = work_root / "narration" / language
        work.mkdir(parents=True, exist_ok=True)
        if synthesized:
            await pipeline.generate_tts_cues(script, language, synthesized, work)
        master = work / "master.wav"
        qa = pipeline.mix_language(ffmpeg, script, language, synthesized, work, master)
        if language == "en" and synthesized:
            master = match_fundoscopy_voice(ffmpeg, master, script["durationSeconds"])
        if include_exam:
            master = add_exam_recording(ffmpeg, master, script, language)
        track = folder / f"{language}.m4a"
        if selected_ids:
            # Preserve the delivered recording outside the requested cue slots.
            # Always rebuild from the same retained source, never a prior mix.
            revision = hashlib.sha256(json.dumps(cues, sort_keys=True, ensure_ascii=False).encode("utf-8")).hexdigest()[:12]
            original = work / f"delivered-before-{revision}.m4a"
            if not original.exists():
                import shutil
                shutil.copyfile(track, original)
            muted = "+".join(f"between(t,{c['start']},{c['end']})" for c in cues)
            revised = work / "revised.wav"
            pipeline.run([str(ffmpeg), "-y", "-hide_banner", "-loglevel", "warning",
                "-i", str(original), "-i", str(master), "-filter_complex",
                f"[0:a]volume=0:enable='{muted}'[base];[base][1:a]amix=inputs=2:duration=first:normalize=0[out]",
                "-map", "[out]", "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(revised)])
            pipeline.encode_m4a(ffmpeg, revised, track)
        else:
            pipeline.encode_m4a(ffmpeg, master, track)
        all_cues = localized_cues(script, language)
        pipeline.write_vtt(all_cues, folder / f"{language}.vtt")
        duration = pipeline.probe_duration(ffmpeg, track)
        if abs(duration - script["durationSeconds"]) > 0.25:
            raise RuntimeError(f"{language}: duration mismatch")
        tracks[language] = {"src":track.name,"label":voice["label"],"voice":voice["voice"],"bytes":track.stat().st_size,"sha256":hashlib.sha256(track.read_bytes()).hexdigest(),"durationSeconds":duration}
        (work / "qa.json").write_text(json.dumps(qa,indent=2),encoding="utf-8")
    (folder / "manifest.json").write_text(json.dumps({"schemaVersion":1,"durationSeconds":script["durationSeconds"],"tracks":tracks},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")


if __name__ == "__main__":
    asyncio.run(main())

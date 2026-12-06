import asyncio, sys, edge_tts, edge_tts.communicate as C, inspect
src = inspect.getsource(C)
out = sys.argv[1]
fmts = ["audio-48khz-192kbitrate-mono-mp3", "audio-24khz-96kbitrate-mono-mp3", "riff-24khz-16bit-mono-pcm", "audio-24khz-48kbitrate-mono-mp3"]
text = "Before there were words for it, there was pattern."
async def run():
    orig = C.Communicate._Communicate__stream if hasattr(C.Communicate, "_Communicate__stream") else None
    for f in fmts:
        # patch the config string by replacing the literal in the module's function code via a subclass-free approach
        import types
        code = src.replace('"outputFormat":"audio-24khz-48kbitrate-mono-mp3"', '"outputFormat":"%s"' % f)
        mod = types.ModuleType("C2"); mod.__dict__["__name__"]="edge_tts.communicate2"; mod.__package__="edge_tts"
        try:
            exec(compile(code, "c2", "exec"), mod.__dict__)
            comm = mod.Communicate(text, "en-US-AvaMultilingualNeural", boundary="WordBoundary")
            data = b""; words = []
            async for ch in comm.stream():
                if ch["type"] == "audio": data += ch["data"]
                else: words.append((ch["text"], ch["offset"]/1e7))
            ext = "wav" if f.startswith("riff") else "mp3"
            fn = f"{out}/{f}.{ext}"
            open(fn, "wb").write(data)
            print("OK", f, len(data), words[:3])
        except Exception as e:
            print("FAIL", f, type(e).__name__, str(e)[:150])
asyncio.run(run())

import asyncio
import json
import os
import subprocess
import edge_tts

ROOT = r'C:\Users\admin\Desktop\个人\English\LexiFlow'
EX_DIR = os.path.join(ROOT, 'audio', 'examples')
SL_DIR = os.path.join(ROOT, 'audio', 'slang')
os.makedirs(EX_DIR, exist_ok=True)
os.makedirs(SL_DIR, exist_ok=True)

node_code = (
    'import { BUILTIN_VOCAB } from "file:///C:/Users/admin/Desktop/%E4%B8%AA%E4%BA%BA/English/LexiFlow/js/data-vocab.js";'
    'import { EXTRA_VOCAB } from "file:///C:/Users/admin/Desktop/%E4%B8%AA%E4%BA%BA/English/LexiFlow/js/data-vocab-extra.js";'
    'import { BUILTIN_SLANG } from "file:///C:/Users/admin/Desktop/%E4%B8%AA%E4%BA%BA/English/LexiFlow/js/data-slang.js";'
    'const vocab = [...BUILTIN_VOCAB, ...EXTRA_VOCAB].filter(w => w.exampleEn).map(w => ({ id: w.id, cat: w.category, text: w.exampleEn }));'
    'const slang = BUILTIN_SLANG.filter(s => s.exampleEn).map(s => ({ id: s.id, text: s.exampleEn }));'
    'console.log(JSON.stringify({ vocab, slang }));'
)

raw = subprocess.check_output(['node', '--input-type=module', '-e', node_code], text=True, encoding='utf-8')
data = json.loads(raw)


async def gen_item(out_path, text, voice, sem):
    if os.path.exists(out_path) and os.path.getsize(out_path) > 500:
        return os.path.getsize(out_path)
    async with sem:
        comm = edge_tts.Communicate(text, voice=voice, rate='-3%')
        await comm.save(out_path)
    return os.path.getsize(out_path)


async def main():
    sem = asyncio.Semaphore(10)
    tasks = []
    for v in data['vocab']:
        voice = 'en-GB-SoniaNeural' if v['cat'] == 'ielts' else 'en-US-AriaNeural'
        tasks.append(gen_item(os.path.join(EX_DIR, f"{v['id']}.mp3"), v['text'], voice, sem))
    for s in data['slang']:
        tasks.append(gen_item(os.path.join(SL_DIR, f"{s['id']}.mp3"), s['text'], 'en-US-AriaNeural', sem))
    sizes = await asyncio.gather(*tasks)
    total_mb = sum(sizes) / (1024 * 1024)
    print(f"GENERATED {len(data['vocab'])} word examples + {len(data['slang'])} slang examples = {len(sizes)} MP3s, total={total_mb:.2f} MB")


if __name__ == '__main__':
    asyncio.run(main())

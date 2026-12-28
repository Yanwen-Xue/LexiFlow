import asyncio
import json
import os
import subprocess
import edge_tts

ROOT = r'C:\Users\admin\Desktop\个人\English\LexiFlow'
AUDIO_DIR = os.path.join(ROOT, 'audio', 'articles')
os.makedirs(AUDIO_DIR, exist_ok=True)

node_code = (
    'import { BUILTIN_ARTICLES } from "file:///C:/Users/admin/Desktop/%E4%B8%AA%E4%BA%BA/English/LexiFlow/js/data-articles.js";'
    'import { EXTRA_ARTICLES } from "file:///C:/Users/admin/Desktop/%E4%B8%AA%E4%BA%BA/English/LexiFlow/js/data-articles-extra.js";'
    'const all = [...BUILTIN_ARTICLES, ...EXTRA_ARTICLES].map(a => ({ id: a.id, category: a.category, text: a.paragraphs.map(p => p.en).join(" ") }));'
    'console.log(JSON.stringify(all));'
)

raw = subprocess.check_output(['node', '--input-type=module', '-e', node_code], text=True, encoding='utf-8')
articles = json.loads(raw)


async def gen_one(a, sem):
    out_path = os.path.join(AUDIO_DIR, f"{a['id']}.mp3")
    voice = 'en-GB-SoniaNeural' if a['category'] == 'ielts' else 'en-US-AriaNeural'
    async with sem:
        comm = edge_tts.Communicate(a['text'], voice=voice, rate='-4%')
        await comm.save(out_path)
    return a['id'], os.path.getsize(out_path)


async def main():
    sem = asyncio.Semaphore(6)
    res = await asyncio.gather(*(gen_one(a, sem) for a in articles))
    total_kb = sum(sz for _, sz in res) / 1024
    print(f'GENERATED {len(res)} neural MP3 files, total={total_kb:.1f} KB ({total_kb/1024:.2f} MB)')


if __name__ == '__main__':
    asyncio.run(main())

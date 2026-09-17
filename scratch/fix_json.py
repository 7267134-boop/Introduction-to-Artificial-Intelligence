import json

with open('scratch/ch10_q_replacements.json', 'r', encoding='utf-8') as f:
    text = f.read()

fixed = text.replace('"\n    "new":', '",\n    "new":').replace('"\r\n    "new":', '",\r\n    "new":')
data = json.loads(fixed)

with open('scratch/ch10_q_replacements.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print(f"Success! {len(data)} items loaded and saved.")

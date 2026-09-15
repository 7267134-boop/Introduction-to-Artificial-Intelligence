import re

with open('chapter_8.html', 'r', encoding='utf-8') as f:
    c8 = f.read()

matches = re.findall(r'<section[^>]+id="tab-8-(\d+)"[^>]*>([\s\S]*?)(?=</section>)', c8)
print(f"Total tabs in ch8: {len(matches)}")
for num, content in matches:
    title_match = re.search(r'<h2[^>]*>([\s\S]*?)</h2>', content)
    title = title_match.group(1).strip() if title_match else "No H2"
    title_clean = re.sub(r'<[^>]+>', '', title).strip()
    # Check length
    print(f"Tab 8.{num}: {title_clean} | Length: {len(content)} chars")

# Check questions-repo in ch8
repo_match = re.search(r'<div id="questions-repo"[\s\S]*?</div>\s*</div>\s*(?=<!--|$)', c8)
if repo_match:
    repo_text = repo_match.group(0)
    print(f"Repo text length: {len(repo_text)} chars")
else:
    print("Repo text not found or different pattern")

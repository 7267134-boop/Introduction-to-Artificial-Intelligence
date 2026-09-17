import sys
import os

with open('scratch/ch11_boxes.html', 'r', encoding='utf-8') as f:
    boxes_content = f.read()

with open('scratch/ch11_svgs.html', 'r', encoding='utf-8') as f:
    svgs_content = f.read()

print("Boxes length:", len(boxes_content))
for i in range(1, 7):
    marker = f'id="pedagogy-box-tab-{i}"'
    print(f"Box {i} present:", marker in boxes_content)

print("SVGs length:", len(svgs_content))
for i in range(1, 7):
    marker = f'id="svg-diagram-tab-{i}"'
    print(f"SVG {i} present:", marker in svgs_content)

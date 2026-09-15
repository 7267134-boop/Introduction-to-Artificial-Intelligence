import os
import re
import glob

workspace = r"c:\Users\72671\Desktop\מבוא לבינה מלאכותית\20551 - מבוא לבינה מלאכותית\20551 - מבוא לבינה מלאכותית\סיכום"

chapters = [1, 2, 3, 4, 5, 7, 8, 9, 10, 11]

def analyze_chapter(ch_num):
    file_path = os.path.join(workspace, f"chapter_{ch_num}.html")
    if not os.path.exists(file_path):
        return {"error": f"File not found: {file_path}"}
    
    with open(file_path, "r", encoding="utf-8", errors="replace") as f:
        content = f.read()
        lines = content.splitlines()

    stats = {
        "chapter": ch_num,
        "total_lines": len(lines),
        "file_size": len(content.encode("utf-8")),
    }

    # Title
    m = re.search(r"<title>(.*?)</title>", content, re.DOTALL | re.IGNORECASE)
    stats["title"] = m.group(1).strip() if m else "N/A"

    # Theme manager & scripts
    stats["has_theme_manager"] = "theme-manager.js" in content
    stats["has_mathjax"] = "mathjax" in content.lower()
    
    # Simulation scripts referenced
    sim_scripts = re.findall(r'src=["\'](simulations/sim_[^"\']+)["\']', content)
    stats["sim_scripts_referenced"] = sim_scripts

    # Tabs
    tabs = re.findall(r'<section\s+id=["\'](tab-[^"\']+)["\']\s+class=["\']([^"\']*tab-content[^"\']*)["\']', content)
    stats["tabs"] = [t[0] for t in tabs]

    # Sidebar toggle button
    stats["has_sidebar_toggle"] = 'id="sidebar-toggle-btn"' in content or "id='sidebar-toggle-btn'" in content
    
    # Question buttons in sidebar (❓)
    q_btns = re.findall(r'showQuestions\([^\)]+\)', content)
    stats["sidebar_q_btn_count"] = len(q_btns)

    # Sidebar bottom navigation links
    sidebar_bottom_links = re.findall(r'<a\s+href=["\'](chapter_[^"\']+)["\'][^>]*>(.*?)</a>', content, re.DOTALL)
    stats["sidebar_chapter_links"] = [(href, re.sub(r'<[^>]+>', '', text).strip()) for href, text in sidebar_bottom_links]

    # In-tab navigation buttons (הבא / הקודם)
    # Check for in-tab nav buttons and their placement
    in_tab_buttons = []
    for tab_id in stats["tabs"]:
        # extract tab content
        tab_match = re.search(rf'<section\s+id=["\']{tab_id}["\'].*?</section>', content, re.DOTALL)
        if tab_match:
            tab_body = tab_match.group(0)
            has_next = "הבא" in tab_body
            has_prev = "הקודם" in tab_body
            in_tab_buttons.append({"tab": tab_id, "has_next": has_next, "has_prev": has_prev})
        else:
            in_tab_buttons.append({"tab": tab_id, "found": False})
    stats["in_tab_buttons"] = in_tab_buttons

    # Questions modal & repo
    stats["has_questions_modal"] = 'id="questions-modal"' in content
    stats["has_questions_repo"] = 'id="questions-repo"' in content

    # Questions repo details
    repo_match = re.search(r'<div\s+id=["\']questions-repo["\'].*?>(.*?)</div>\s*<!--\s*end\s*questions-repo', content, re.DOTALL | re.IGNORECASE)
    if not repo_match:
        # try simple find
        start_idx = content.find('id="questions-repo"')
        if start_idx != -1:
            repo_text = content[start_idx:]
        else:
            repo_text = ""
    else:
        repo_text = repo_match.group(1)

    # Count questions in repo
    q_tabs = re.findall(r'id=["\']questions-(tab-[^"\']+)["\']', repo_text)
    stats["repo_q_tabs"] = q_tabs

    tab_q_counts = {}
    for qt in q_tabs:
        qt_match = re.search(rf'id=["\']questions-{qt}["\'].*?(?=(?:id=["\']questions-tab-|\Z))', repo_text, re.DOTALL)
        if qt_match:
            qt_body = qt_match.group(0)
            # open questions
            open_list_match = re.search(r'class=["\'][^"\']*open-questions-list[^"\']*["\'].*?(?=(?:class=["\'][^"\']*mcq-questions-list[^"\']*["\']|\Z))', qt_body, re.DOTALL)
            open_count = len(re.findall(r'<details', open_list_match.group(0))) if open_list_match else 0
            
            # check 5-part structure in open questions
            has_5part = "שאלת הרקע והדילמה" in qt_body and "ניתוח אלגוריתמי" in qt_body and "שורה תחתונה" in qt_body
            
            # mcq questions
            mcq_list_match = re.search(r'class=["\'][^"\']*mcq-questions-list[^"\']*["\'].*', qt_body, re.DOTALL)
            mcq_count = len(re.findall(r'class=["\'][^"\']*q-item-box[^"\']*["\']', mcq_list_match.group(0))) if mcq_list_match else 0
            
            # deep dive accordions in MCQ
            mcq_deep_dive = len(re.findall(r'הרחבה והסבר מעמיק', mcq_list_match.group(0))) if mcq_list_match else 0

            tab_q_counts[qt] = {
                "open_count": open_count,
                "has_5part_open": has_5part,
                "mcq_count": mcq_count,
                "mcq_deep_dive_count": mcq_deep_dive
            }
    stats["tab_q_counts"] = tab_q_counts

    # Modal Selector Isolation check in JS
    show_q_match = re.search(r'function\s+showQuestions\s*\(.*?\)\s*\{(.*?)\n\s*\}', content, re.DOTALL)
    if show_q_match:
        sq_code = show_q_match.group(1)
        stats["has_isolated_open_selector"] = ".open-questions-list > details" in sq_code
        stats["has_isolated_mcq_selector"] = ".mcq-questions-list > .q-item-box" in sq_code
    else:
        stats["has_isolated_open_selector"] = False
        stats["has_isolated_mcq_selector"] = False

    # Forbidden terminology check
    stats["forbidden_book_refs"] = len(re.findall(r'הספר המהיר|עמוד\s+\d+|בספר הקורס', content))
    stats["forbidden_mental_model_header"] = len(re.findall(r'הראש של השאלה', content))
    stats["forbidden_mermaid"] = len(re.findall(r'class=["\']mermaid["\']|<div class=["\']mermaid', content))

    # Instructional box before simulations check
    stats["instructional_boxes"] = len(re.findall(r'איך משתמשים\?|התנסות מעשית|הוראות הפעלה', content))

    return stats

for ch in chapters:
    res = analyze_chapter(ch)
    print(f"=== CHAPTER {ch} ===")
    print(f"Title: {res.get('title')}")
    print(f"Lines: {res.get('total_lines')}, Size: {res.get('file_size')} bytes")
    print(f"Theme Manager: {res.get('has_theme_manager')}, MathJax: {res.get('has_mathjax')}")
    print(f"Tabs: {res.get('tabs')}")
    print(f"Sidebar Toggle: {res.get('has_sidebar_toggle')}, Q Buttons: {res.get('sidebar_q_btn_count')}")
    print(f"Sidebar Links: {res.get('sidebar_chapter_links')}")
    print(f"Sim Scripts: {res.get('sim_scripts_referenced')}")
    print(f"Instructional Boxes: {res.get('instructional_boxes')}")
    print(f"Questions Modal: {res.get('has_questions_modal')}, Repo: {res.get('has_questions_repo')}")
    print(f"Isolated Selectors (Open/MCQ): {res.get('has_isolated_open_selector')} / {res.get('has_isolated_mcq_selector')}")
    print(f"Tab Q Counts: {res.get('tab_q_counts')}")
    print(f"Forbidden: Book refs={res.get('forbidden_book_refs')}, Mermaid={res.get('forbidden_mermaid')}")
    print()

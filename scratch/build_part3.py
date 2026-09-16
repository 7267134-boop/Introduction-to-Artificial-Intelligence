# -*- coding: utf-8 -*-
import os

part3_content = """            <!-- ============================================== -->
            <!-- 1. LEFT SIDE: מסלול הפרקים המלא (72% width)    -->
            <!-- ============================================== -->
            <section class="roadmap-section w-full lg:w-[72%] flex flex-col items-center relative order-2 lg:order-1 h-full z-30">
                
                <!-- Board Frame Container (overflow-visible to prevent popover clipping) -->
                <div class="roadmap-board glass-card rounded-3xl p-3.5 sm:p-5 w-full h-full relative overflow-visible border-orange-100/80 shadow-xl flex flex-col justify-between">
                    
                    <!-- Roadmap Header Indicator Banner (Compact) -->
                    <div class="w-full flex items-center justify-between pb-2.5 mb-3 border-b border-orange-200/60 relative z-10">
                        <div class="flex items-center gap-2">
                            <span class="flex h-2.5 w-2.5 relative">
                                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                                <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-orange-500"></span>
                            </span>
                            <h2 class="text-sm sm:text-base font-black text-slate-800 tracking-tight">
                                מפת מסלול הלמידה: פרקים 1 עד 11
                            </h2>
                        </div>
                        <div class="flex items-center gap-2 text-[11px] font-bold text-slate-500">
                            <span class="px-2.5 py-0.5 bg-orange-100/90 text-orange-900 rounded-full border border-orange-200/80">11 פרקים • רצף עוקב ומובנה</span>
                        </div>
                    </div>

                    <!-- Roadmap Board Interactive Area with SVG Centered Road Track & Animated Shuttles -->
                    <div class="relative w-full overflow-visible py-1">
                        
                        <!-- ============================================== -->
                        <!-- The SVG Road (Centered Exactly Through Cards)  -->
                        <!-- ============================================== -->
                        <svg class="absolute inset-0 w-full h-full pointer-events-none z-0 hidden md:block" preserveAspectRatio="none" viewBox="0 0 1000 420">
                            <defs>
                                <linearGradient id="road-surface-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stop-color="#ffedd5" stop-opacity="0.95" />
                                    <stop offset="50%" stop-color="#fed7aa" stop-opacity="0.9" />
                                    <stop offset="100%" stop-color="#ffedd5" stop-opacity="0.95" />
                                </linearGradient>
                                <filter id="road-shadow" x="-5%" y="-5%" width="110%" height="110%">
                                    <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#ea580c" flood-opacity="0.1" />
                                </filter>
                            </defs>

                            <!-- Road Outer Border & Shadow -->
                            <path d="M 940 70 L 80 70 Q 20 70 20 142 Q 20 215 80 215 L 920 215 Q 980 215 980 287 Q 980 360 920 360 L 200 360" 
                                  fill="none" stroke="#fdba74" stroke-width="52" stroke-linecap="round" stroke-linejoin="round" filter="url(#road-shadow)" />

                            <!-- Road Main Surface Ribbon -->
                            <path d="M 940 70 L 80 70 Q 20 70 20 142 Q 20 215 80 215 L 920 215 Q 980 215 980 287 Q 980 360 920 360 L 200 360" 
                                  fill="none" stroke="url(#road-surface-grad)" stroke-width="44" stroke-linecap="round" stroke-linejoin="round" />

                            <!-- Animated Center Dashed Line -->
                            <path d="M 940 70 L 80 70 Q 20 70 20 142 Q 20 215 80 215 L 920 215 Q 980 215 980 287 Q 980 360 920 360 L 200 360" 
                                  fill="none" stroke="#ffffff" stroke-width="3.5" stroke-dasharray="14 12" stroke-linecap="round" stroke-linejoin="round"
                                  class="roadmap-track-center" />

                            <!-- Crosswalk 1: Between Station 2 and 3 -->
                            <g transform="translate(615, 50)">
                                <rect x="0" y="0" width="3.5" height="40" fill="#ffffff" opacity="0.9" rx="1" />
                                <rect x="7" y="0" width="3.5" height="40" fill="#ffffff" opacity="0.9" rx="1" />
                                <rect x="14" y="0" width="3.5" height="40" fill="#ffffff" opacity="0.9" rx="1" />
                                <rect x="21" y="0" width="3.5" height="40" fill="#ffffff" opacity="0.9" rx="1" />
                                <circle cx="10" cy="20" r="3.5" fill="#1e293b">
                                    <animate attributeName="cy" values="6;34;6" dur="6s" repeatCount="indefinite" />
                                </circle>
                                <circle cx="10" cy="20" r="1.5" fill="#f59e0b">
                                    <animate attributeName="cy" values="6;34;6" dur="6s" repeatCount="indefinite" />
                                </circle>
                            </g>

                            <!-- Crosswalk 2: Between Station 6 and 7 -->
                            <g transform="translate(365, 195)">
                                <rect x="0" y="0" width="3.5" height="40" fill="#ffffff" opacity="0.9" rx="1" />
                                <rect x="7" y="0" width="3.5" height="40" fill="#ffffff" opacity="0.9" rx="1" />
                                <rect x="14" y="0" width="3.5" height="40" fill="#ffffff" opacity="0.9" rx="1" />
                                <rect x="21" y="0" width="3.5" height="40" fill="#ffffff" opacity="0.9" rx="1" />
                                <circle cx="12" cy="10" r="3.5" fill="#0284c7">
                                    <animate attributeName="cy" values="34;6;34" dur="7s" repeatCount="indefinite" />
                                </circle>
                                <circle cx="12" cy="10" r="1.5" fill="#ffffff">
                                    <animate attributeName="cy" values="34;6;34" dur="7s" repeatCount="indefinite" />
                                </circle>
                            </g>

                            <!-- Crosswalk 3: Near Station 10 -->
                            <g transform="translate(485, 340)">
                                <rect x="0" y="0" width="3.5" height="40" fill="#ffffff" opacity="0.9" rx="1" />
                                <rect x="7" y="0" width="3.5" height="40" fill="#ffffff" opacity="0.9" rx="1" />
                                <rect x="14" y="0" width="3.5" height="40" fill="#ffffff" opacity="0.9" rx="1" />
                                <rect x="21" y="0" width="3.5" height="40" fill="#ffffff" opacity="0.9" rx="1" />
                            </g>

                            <!-- Autonomous Moving AI Shuttle 1 (Cyan / Tech) -->
                            <g>
                                <circle cx="0" cy="0" r="9" fill="#0284c7" stroke="#ffffff" stroke-width="2" />
                                <circle cx="0" cy="0" r="4" fill="#38bdf8" />
                                <circle cx="5" cy="0" r="1.5" fill="#ffffff" />
                                <animateMotion path="M 940 70 L 80 70 Q 20 70 20 142 Q 20 215 80 215 L 920 215 Q 980 215 980 287 Q 980 360 920 360 L 200 360" 
                                               dur="18s" repeatCount="indefinite" rotate="auto" />
                            </g>

                            <!-- Autonomous Moving AI Shuttle 2 (Amber / Fast Agent) -->
                            <g>
                                <circle cx="0" cy="0" r="8" fill="#ea580c" stroke="#ffffff" stroke-width="2" />
                                <circle cx="0" cy="0" r="3.5" fill="#fde047" />
                                <circle cx="4" cy="0" r="1.5" fill="#ffffff" />
                                <animateMotion path="M 940 70 L 80 70 Q 20 70 20 142 Q 20 215 80 215 L 920 215 Q 980 215 980 287 Q 980 360 920 360 L 200 360" 
                                               dur="22s" begin="-7s" repeatCount="indefinite" rotate="auto" />
                            </g>

                            <!-- Autonomous Moving AI Shuttle 3 (Emerald / Logic Bot) -->
                            <g>
                                <circle cx="0" cy="0" r="7.5" fill="#059669" stroke="#ffffff" stroke-width="1.8" />
                                <circle cx="0" cy="0" r="3" fill="#34d399" />
                                <animateMotion path="M 940 70 L 80 70 Q 20 70 20 142 Q 20 215 80 215 L 920 215 Q 980 215 980 287 Q 980 360 920 360 L 200 360" 
                                               dur="20s" begin="-14s" repeatCount="indefinite" rotate="auto" />
                            </g>
                        </svg>

                        <!-- ============================================== -->
                        <!-- 11 Chapter Cards (Enhanced & Beautified)       -->
                        <!-- ============================================== -->
                        <div class="relative z-10 space-y-7 sm:space-y-8 py-2">

                            <!-- ================= ROW 1 (Chapters 1 -> 2 -> 3 -> 4, Right to Left) ================= -->
                            <div class="station-row grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 items-center relative z-10 hover:z-50">
                                
                                <!-- Station 1: Chapter 1 -->
                                <div class="station-wrapper relative group/station z-10 hover:z-[99999] focus-within:z-[99999]">
                                    <div onclick="window.location.href='chapter_1.html'" 
                                         class="station-card glass-card rounded-2xl p-3 sm:p-3.5 h-[126px] sm:h-[130px] flex flex-col justify-between relative overflow-hidden cursor-pointer border-sky-200/90 bg-white/95 hover:bg-sky-50/80 transition-all duration-300 shadow-sm">
                                        <!-- Watermark Vector SVG in Background -->
                                        <div class="absolute -bottom-1 left-1.5 w-16 h-16 opacity-20 group-hover/station:opacity-40 transition-opacity pointer-events-none z-0">
                                            <svg viewBox="0 0 100 100" class="w-full h-full">
                                                <circle cx="50" cy="20" r="12" fill="#0284c7" />
                                                <line x1="50" y1="32" x2="25" y2="60" stroke="#0284c7" stroke-width="4" />
                                                <line x1="50" y1="32" x2="75" y2="60" stroke="#f97316" stroke-width="4" stroke-dasharray="4,3" />
                                                <circle cx="25" cy="65" r="10" fill="#38bdf8" />
                                                <circle cx="75" cy="65" r="10" fill="#fdba74" />
                                            </svg>
                                        </div>
                                        <!-- Top Title & Arrow -->
                                        <div class="flex items-center justify-between relative z-10">
                                            <h4 class="text-[13px] sm:text-[14px] font-black text-sky-950 tracking-tight flex items-center gap-1.5">
                                                <span class="w-2.5 h-2.5 rounded-full bg-sky-500 shadow-xs inline-block shrink-0"></span>
                                                <span>פרק 1: יסודות וחיפוש עיוור</span>
                                            </h4>
                                            <i data-lucide="chevron-left" class="w-4 h-4 text-sky-400 group-hover/station:text-sky-600 transition-colors shrink-0"></i>
                                        </div>
                                        <!-- Short Summary / Content Description -->
                                        <p class="text-[11px] sm:text-[11.5px] font-medium text-slate-600 leading-snug line-clamp-2 relative z-10">
                                            סוכנים רציונליים, מרחב מצבים, ואלגוריתמי BFS, DFS, UCS, DLS ו-IDDFS.
                                        </p>
                                        <!-- Mini Concept Pills -->
                                        <div class="flex flex-wrap items-center gap-1 relative z-10">
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-sky-100/90 text-sky-800 border border-sky-200/60">PEAS</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-sky-100/90 text-sky-800 border border-sky-200/60">BFS / DFS</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-sky-100/90 text-sky-800 border border-sky-200/60">UCS ($g(n)$)</span>
                                        </div>
                                    </div>

                                    <!-- Centered / Anchored Floating Details Popover -->
                                    <div onclick="window.location.href='chapter_1.html'"
                                         class="station-popover absolute z-[100000] right-0 sm:right-2 xl:right-4 top-0 translate-y-1 w-[320px] sm:w-[350px] max-w-[calc(100vw-32px)] pointer-events-none opacity-0 scale-90 transition-all duration-300 group-hover/station:opacity-100 group-hover/station:scale-100 group-hover/station:pointer-events-auto shadow-2xl rounded-2xl p-4 sm:p-5 bg-white border-2 border-sky-300 text-right cursor-pointer">
                                        <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-100">
                                            <span class="px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-sky-100 text-sky-800">פרק 1</span>
                                            <span class="text-xs font-bold text-sky-600">מבוא וחיפוש בסיסי</span>
                                        </div>
                                        <h4 class="text-sm font-black text-slate-900 mb-1.5">פרק 1: יסודות, סוכנים וחיפוש עיוור</h4>
                                        <p class="text-xs text-slate-600 leading-relaxed mb-3 font-normal">
                                            בפרק זה נכיר את עולם הבינה המלאכותית: נלמד כיצד למדל סוכן רציונלי בסביבתו (מודל PEAS), ונראה כיצד אלגוריתמי חיפוש עיוור כמו BFS, DFS ו-UCS מוצאים מסלול פתרון במרחב המצבים גם ללא ידע מוקדם על היעד.
                                        </p>
                                        <div class="flex flex-wrap gap-1 mb-3.5">
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">PEAS / סביבות</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">BFS / DFS</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">UCS ($g(n)$)</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">IDDFS</span>
                                        </div>
                                        <div class="w-full py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all">
                                            <span>למעבר לפרק</span>
                                            <i data-lucide="arrow-left" class="w-4 h-4"></i>
                                        </div>
                                    </div>
                                </div>

                                <!-- Station 2: Chapter 2 -->
                                <div class="station-wrapper relative group/station z-10 hover:z-[99999] focus-within:z-[99999]">
                                    <div onclick="window.location.href='chapter_2.html'" 
                                         class="station-card glass-card rounded-2xl p-3 sm:p-3.5 h-[126px] sm:h-[130px] flex flex-col justify-between relative overflow-hidden cursor-pointer border-emerald-200/90 bg-white/95 hover:bg-emerald-50/80 transition-all duration-300 shadow-sm">
                                        <!-- Watermark Vector SVG in Background -->
                                        <div class="absolute -bottom-1 left-1.5 w-16 h-16 opacity-20 group-hover/station:opacity-40 transition-opacity pointer-events-none z-0">
                                            <svg viewBox="0 0 100 100" class="w-full h-full">
                                                <path d="M10 80 Q 30 20 50 60 T 90 20" fill="none" stroke="#059669" stroke-width="4" />
                                                <circle cx="50" cy="60" r="7" fill="#10b981" />
                                                <circle cx="90" cy="20" r="8" fill="#f59e0b" />
                                            </svg>
                                        </div>
                                        <!-- Top Title & Arrow -->
                                        <div class="flex items-center justify-between relative z-10">
                                            <h4 class="text-[13px] sm:text-[14px] font-black text-emerald-950 tracking-tight flex items-center gap-1.5">
                                                <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-xs inline-block shrink-0"></span>
                                                <span>פרק 2: חיפוש מיודע ו-*A</span>
                                            </h4>
                                            <i data-lucide="chevron-left" class="w-4 h-4 text-emerald-400 group-hover/station:text-emerald-600 transition-colors shrink-0"></i>
                                        </div>
                                        <!-- Short Summary / Content Description -->
                                        <p class="text-[11px] sm:text-[11.5px] font-medium text-slate-600 leading-snug line-clamp-2 relative z-10">
                                            פונקציות יוריסטיות, אלגוריתם *A, קבילות ועקביות, טיפוס גבעות ואופטימיזציה.
                                        </p>
                                        <!-- Mini Concept Pills -->
                                        <div class="flex flex-wrap items-center gap-1 relative z-10">
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-emerald-100/90 text-emerald-800 border border-emerald-200/60">אלגוריתם *A</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-emerald-100/90 text-emerald-800 border border-emerald-200/60">קבילות $h \le h^*$</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-emerald-100/90 text-emerald-800 border border-emerald-200/60">Hill Climbing</span>
                                        </div>
                                    </div>

                                    <!-- Centered Floating Details Popover -->
                                    <div onclick="window.location.href='chapter_2.html'"
                                         class="station-popover absolute z-[100000] left-1/2 top-0 translate-y-1 -translate-x-1/2 w-[320px] sm:w-[350px] max-w-[calc(100vw-32px)] pointer-events-none opacity-0 scale-90 transition-all duration-300 group-hover/station:opacity-100 group-hover/station:scale-100 group-hover/station:pointer-events-auto shadow-2xl rounded-2xl p-4 sm:p-5 bg-white border-2 border-emerald-300 text-right cursor-pointer">
                                        <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-100">
                                            <span class="px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-emerald-100 text-emerald-800">פרק 2</span>
                                            <span class="text-xs font-bold text-emerald-600">חיפוש יוריסטי ואופטימיזציה</span>
                                        </div>
                                        <h4 class="text-sm font-black text-slate-900 mb-1.5">פרק 2: יוריסטיקות, *A וחיפוש מקומי</h4>
                                        <p class="text-xs text-slate-600 leading-relaxed mb-3 font-normal">
                                            בפרק זה נרתום ידע מוקדם כדי להאיץ את החיפוש: נלמד לנסח פונקציות יוריסטיות קבילות ועקביות, נגלה מדוע אלגוריתם *A הוא אופטימלי ומושלם, ונראה שיטות חיפוש מקומי כמו טיפוס גבעות (Hill Climbing) לפתרון בעיות אופטימיזציה מורכבות.
                                        </p>
                                        <div class="flex flex-wrap gap-1 mb-3.5">
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">אלגוריתם $A^*$</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">קבילות $h(n) \le h^*$</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">עקביות (מונוטוניות)</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">Hill Climbing</span>
                                        </div>
                                        <div class="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all">
                                            <span>למעבר לפרק</span>
                                            <i data-lucide="arrow-left" class="w-4 h-4"></i>
                                        </div>
                                    </div>
                                </div>

                                <!-- Station 3: Chapter 3 -->
                                <div class="station-wrapper relative group/station z-10 hover:z-[99999] focus-within:z-[99999]">
                                    <div onclick="window.location.href='chapter_3.html'" 
                                         class="station-card glass-card rounded-2xl p-3 sm:p-3.5 h-[126px] sm:h-[130px] flex flex-col justify-between relative overflow-hidden cursor-pointer border-amber-200/90 bg-white/95 hover:bg-amber-50/80 transition-all duration-300 shadow-sm">
                                        <!-- Watermark Vector SVG in Background -->
                                        <div class="absolute -bottom-1 left-1.5 w-16 h-16 opacity-20 group-hover/station:opacity-40 transition-opacity pointer-events-none z-0">
                                            <svg viewBox="0 0 100 100" class="w-full h-full">
                                                <polygon points="50,15 20,45 80,45" fill="#f59e0b" />
                                                <polygon points="20,55 50,85 80,55" fill="#0284c7" />
                                            </svg>
                                        </div>
                                        <!-- Top Title & Arrow -->
                                        <div class="flex items-center justify-between relative z-10">
                                            <h4 class="text-[13px] sm:text-[14px] font-black text-amber-950 tracking-tight flex items-center gap-1.5">
                                                <span class="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-xs inline-block shrink-0"></span>
                                                <span>פרק 3: עצי משחק ו-Minimax</span>
                                            </h4>
                                            <i data-lucide="chevron-left" class="w-4 h-4 text-amber-400 group-hover/station:text-amber-600 transition-colors shrink-0"></i>
                                        </div>
                                        <!-- Short Summary / Content Description -->
                                        <p class="text-[11px] sm:text-[11.5px] font-medium text-slate-600 leading-snug line-clamp-2 relative z-10">
                                            משחקי סכום-אפס (MAX מול MIN), אלגוריתם Minimax המלא, וגיזום $\alpha$-$\beta$.
                                        </p>
                                        <!-- Mini Concept Pills -->
                                        <div class="flex flex-wrap items-center gap-1 relative z-10">
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-amber-100/90 text-amber-800 border border-amber-200/60">Minimax</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-amber-100/90 text-amber-800 border border-amber-200/60">גיזום $\alpha$-$\beta$</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-amber-100/90 text-amber-800 border border-amber-200/60">הערכת מצב</span>
                                        </div>
                                    </div>

                                    <!-- Centered Floating Details Popover -->
                                    <div onclick="window.location.href='chapter_3.html'"
                                         class="station-popover absolute z-[100000] left-1/2 top-0 translate-y-1 -translate-x-1/2 w-[320px] sm:w-[350px] max-w-[calc(100vw-32px)] pointer-events-none opacity-0 scale-90 transition-all duration-300 group-hover/station:opacity-100 group-hover/station:scale-100 group-hover/station:pointer-events-auto shadow-2xl rounded-2xl p-4 sm:p-5 bg-white border-2 border-amber-300 text-right cursor-pointer">
                                        <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-100">
                                            <span class="px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-amber-100 text-amber-800">פרק 3</span>
                                            <span class="text-xs font-bold text-amber-600">משחקים ותורת ההחלטות</span>
                                        </div>
                                        <h4 class="text-sm font-black text-slate-900 mb-1.5">פרק 3: עצי משחק, Minimax וגיזום $\alpha$-$\beta$</h4>
                                        <p class="text-xs text-slate-600 leading-relaxed mb-3 font-normal">
                                            בפרק זה נעבור לקבלת החלטות מול יריב אינטליגנטי: נלמד את אלגוריתם Minimax במשחקי סכום-אפס דטרמיניסטיים, ונראה כיצד גיזום אלפא-בטא ($\alpha \ge \beta$) חוסך בדיקת ענפים שלמים ומכפיל את עומק החיפוש באותו זמן חישוב.
                                        </p>
                                        <div class="flex flex-wrap gap-1 mb-3.5">
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">Minimax</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">גיזום $\alpha$-$\beta$</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">הערכת מצב</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">חיתוך עומק</span>
                                        </div>
                                        <div class="w-full py-2.5 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all">
                                            <span>למעבר לפרק</span>
                                            <i data-lucide="arrow-left" class="w-4 h-4"></i>
                                        </div>
                                    </div>
                                </div>

                                <!-- Station 4: Chapter 4 -->
                                <div class="station-wrapper relative group/station z-10 hover:z-[99999] focus-within:z-[99999]">
                                    <div onclick="window.location.href='chapter_4.html'" 
                                         class="station-card glass-card rounded-2xl p-3 sm:p-3.5 h-[126px] sm:h-[130px] flex flex-col justify-between relative overflow-hidden cursor-pointer border-purple-200/90 bg-white/95 hover:bg-purple-50/80 transition-all duration-300 shadow-sm">
                                        <!-- Watermark Vector SVG in Background -->
                                        <div class="absolute -bottom-1 left-1.5 w-16 h-16 opacity-20 group-hover/station:opacity-40 transition-opacity pointer-events-none z-0">
                                            <svg viewBox="0 0 100 100" class="w-full h-full">
                                                <rect x="25" y="25" width="50" height="50" rx="8" fill="#9333ea" />
                                                <circle cx="40" cy="40" r="4" fill="#fff" />
                                                <circle cx="60" cy="60" r="4" fill="#fff" />
                                                <circle cx="50" cy="50" r="4" fill="#fff" />
                                            </svg>
                                        </div>
                                        <!-- Top Title & Arrow -->
                                        <div class="flex items-center justify-between relative z-10">
                                            <h4 class="text-[13px] sm:text-[14px] font-black text-purple-950 tracking-tight flex items-center gap-1.5">
                                                <span class="w-2.5 h-2.5 rounded-full bg-purple-500 shadow-xs inline-block shrink-0"></span>
                                                <span>פרק 4: משחקי מזל ו-CSP</span>
                                            </h4>
                                            <i data-lucide="chevron-left" class="w-4 h-4 text-purple-400 group-hover/station:text-purple-600 transition-colors shrink-0"></i>
                                        </div>
                                        <!-- Short Summary / Content Description -->
                                        <p class="text-[11px] sm:text-[11.5px] font-medium text-slate-600 leading-snug line-clamp-2 relative z-10">
                                            משחקים עם סיכוי (Expectiminimax), חיתוך עומק, ומבוא לסיפוק אילוצים.
                                        </p>
                                        <!-- Mini Concept Pills -->
                                        <div class="flex flex-wrap items-center gap-1 relative z-10">
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-purple-100/90 text-purple-800 border border-purple-200/60">Expectiminimax</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-purple-100/90 text-purple-800 border border-purple-200/60">צמתי סיכוי</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-purple-100/90 text-purple-800 border border-purple-200/60">מבוא ל-CSP</span>
                                        </div>
                                    </div>

                                    <!-- Floating Details Popover (Anchored left-0 so it expands inward) -->
                                    <div onclick="window.location.href='chapter_4.html'"
                                         class="station-popover absolute z-[100000] left-0 sm:left-2 xl:left-4 top-0 translate-y-1 w-[320px] sm:w-[350px] max-w-[calc(100vw-32px)] pointer-events-none opacity-0 scale-90 transition-all duration-300 group-hover/station:opacity-100 group-hover/station:scale-100 group-hover/station:pointer-events-auto shadow-2xl rounded-2xl p-4 sm:p-5 bg-white border-2 border-purple-300 text-right cursor-pointer">
                                        <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-100">
                                            <span class="px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-purple-100 text-purple-800">פרק 4</span>
                                            <span class="text-xs font-bold text-purple-600">משחקי מזל ומבוא לאילוצים</span>
                                        </div>
                                        <h4 class="text-sm font-black text-slate-900 mb-1.5">פרק 4: Expectiminimax וגישור ל-CSP</h4>
                                        <p class="text-xs text-slate-600 leading-relaxed mb-3 font-normal">
                                            בפרק זה נתמודד עם גורמי מזל ואי-ודאות (קוביות וקלפים): נלמד לחשב תוחלת ערך בצמתי סיכוי באלגוריתם Expectiminimax, ונבצע גשר אלגוריתמי מרתק אל עבר ניסוח בעיות סיפוק אילוצים פורמליות.
                                        </p>
                                        <div class="flex flex-wrap gap-1 mb-3.5">
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">Expectiminimax</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">צמתי סיכוי</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">משחקי מזל</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">מבוא ל-CSP</span>
                                        </div>
                                        <div class="w-full py-2.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all">
                                            <span>למעבר לפרק</span>
                                            <i data-lucide="arrow-left" class="w-4 h-4"></i>
                                        </div>
                                    </div>
                                </div>

                            </div>

                            <!-- ================= ROW 2 (Chapters 5 -> 6 -> 7 -> 8, Right to Left) ================= -->
                            <div class="station-row grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 items-center relative z-10 hover:z-50">
                                
                                <!-- Station 5: Chapter 5 -->
                                <div class="station-wrapper relative group/station z-10 hover:z-[99999] focus-within:z-[99999]">
                                    <div onclick="window.location.href='chapter_5.html'" 
                                         class="station-card glass-card rounded-2xl p-3 sm:p-3.5 h-[126px] sm:h-[130px] flex flex-col justify-between relative overflow-hidden cursor-pointer border-rose-200/90 bg-white/95 hover:bg-rose-50/80 transition-all duration-300 shadow-sm">
                                        <!-- Watermark Vector SVG in Background -->
                                        <div class="absolute -bottom-1 left-1.5 w-16 h-16 opacity-20 group-hover/station:opacity-40 transition-opacity pointer-events-none z-0">
                                            <svg viewBox="0 0 100 100" class="w-full h-full">
                                                <circle cx="30" cy="30" r="8" fill="#e11d48" />
                                                <circle cx="70" cy="30" r="8" fill="#10b981" />
                                                <circle cx="50" cy="70" r="8" fill="#3b82f6" />
                                                <line x1="30" y1="30" x2="70" y2="30" stroke="#f43f5e" stroke-width="3" />
                                                <line x1="30" y1="30" x2="50" y2="70" stroke="#f43f5e" stroke-width="3" />
                                                <line x1="70" y1="30" x2="50" y2="70" stroke="#f43f5e" stroke-width="3" />
                                            </svg>
                                        </div>
                                        <!-- Top Title & Arrow -->
                                        <div class="flex items-center justify-between relative z-10">
                                            <h4 class="text-[13px] sm:text-[14px] font-black text-rose-950 tracking-tight flex items-center gap-1.5">
                                                <span class="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-xs inline-block shrink-0"></span>
                                                <span>פרק 5: פתרון בעיות CSP</span>
                                            </h4>
                                            <i data-lucide="chevron-left" class="w-4 h-4 text-rose-400 group-hover/station:text-rose-600 transition-colors shrink-0"></i>
                                        </div>
                                        <!-- Short Summary / Content Description -->
                                        <p class="text-[11px] sm:text-[11.5px] font-medium text-slate-600 leading-snug line-clamp-2 relative z-10">
                                            חיפוש נסיגה (Backtracking), היוריסטיקות MRV, LCV, Degree, ואימות AC-3.
                                        </p>
                                        <!-- Mini Concept Pills -->
                                        <div class="flex flex-wrap items-center gap-1 relative z-10">
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-rose-100/90 text-rose-800 border border-rose-200/60">Backtracking</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-rose-100/90 text-rose-800 border border-rose-200/60">MRV / Degree</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-rose-100/90 text-rose-800 border border-rose-200/60">עקביות AC-3</span>
                                        </div>
                                    </div>

                                    <!-- Centered Floating Details Popover -->
                                    <div onclick="window.location.href='chapter_5.html'"
                                         class="station-popover absolute z-[100000] right-0 sm:right-2 xl:right-4 top-1/2 -translate-y-1/2 w-[320px] sm:w-[350px] max-w-[calc(100vw-32px)] pointer-events-none opacity-0 scale-90 transition-all duration-300 group-hover/station:opacity-100 group-hover/station:scale-100 group-hover/station:pointer-events-auto shadow-2xl rounded-2xl p-4 sm:p-5 bg-white border-2 border-rose-300 text-right cursor-pointer">
                                        <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-100">
                                            <span class="px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-rose-100 text-rose-800">פרק 5</span>
                                            <span class="text-xs font-bold text-rose-600">סיפוק אילוצים (CSPs)</span>
                                        </div>
                                        <h4 class="text-sm font-black text-slate-900 mb-1.5">פרק 5: חיפוש נסיגה ואילוצי קשתות</h4>
                                        <p class="text-xs text-slate-600 leading-relaxed mb-3 font-normal">
                                            בפרק זה נלמד לפתור בעיות אילוצים מורכבות (כמו שיבוץ וסודוקו): נגדיר משתנים ותחומים $\langle X,D,C \rangle$, נשתמש ביוריסטיקות חכמות לבחירת משתנה וערך (MRV, LCV), ונפעיל מנגנוני סינון חזקים כמו Forward Checking ועקביות קשתות AC-3.
                                        </p>
                                        <div class="flex flex-wrap gap-1 mb-3.5">
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">Backtracking</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">MRV / Degree</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">LCV</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">AC-3 / FC</span>
                                        </div>
                                        <div class="w-full py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all">
                                            <span>למעבר לפרק</span>
                                            <i data-lucide="arrow-left" class="w-4 h-4"></i>
                                        </div>
                                    </div>
                                </div>

                                <!-- Station 6: Chapter 6 -->
                                <div class="station-wrapper relative group/station z-10 hover:z-[99999] focus-within:z-[99999]">
                                    <div onclick="window.location.href='chapter_6.html'" 
                                         class="station-card glass-card rounded-2xl p-3 sm:p-3.5 h-[126px] sm:h-[130px] flex flex-col justify-between relative overflow-hidden cursor-pointer border-blue-200/90 bg-white/95 hover:bg-blue-50/80 transition-all duration-300 shadow-sm">
                                        <!-- Watermark Vector SVG in Background -->
                                        <div class="absolute -bottom-1 left-1.5 w-16 h-16 opacity-20 group-hover/station:opacity-40 transition-opacity pointer-events-none z-0">
                                            <svg viewBox="0 0 100 100" class="w-full h-full">
                                                <rect x="20" y="20" width="60" height="60" rx="8" fill="none" stroke="#2563eb" stroke-width="4" />
                                                <text x="35" y="58" font-size="30" font-weight="black" fill="#2563eb">∧</text>
                                            </svg>
                                        </div>
                                        <!-- Top Title & Arrow -->
                                        <div class="flex items-center justify-between relative z-10">
                                            <h4 class="text-[13px] sm:text-[14px] font-black text-blue-950 tracking-tight flex items-center gap-1.5">
                                                <span class="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-xs inline-block shrink-0"></span>
                                                <span>פרק 6: לוגיקה וסוכנים לוגיים</span>
                                            </h4>
                                            <i data-lucide="chevron-left" class="w-4 h-4 text-blue-400 group-hover/station:text-blue-600 transition-colors shrink-0"></i>
                                        </div>
                                        <!-- Short Summary / Content Description -->
                                        <p class="text-[11px] sm:text-[11.5px] font-medium text-slate-600 leading-snug line-clamp-2 relative z-10">
                                            עולם הוומפוס, תחשיב הפסוקים, טבלאות אמת, רזולוציה ושרשור קדימה ואחורה.
                                        </p>
                                        <!-- Mini Concept Pills -->
                                        <div class="flex flex-wrap items-center gap-1 relative z-10">
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-blue-100/90 text-blue-800 border border-blue-200/60">Wumpus World</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-blue-100/90 text-blue-800 border border-blue-200/60">רזולוציה (CNF)</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-blue-100/90 text-blue-800 border border-blue-200/60">נביעה $\models$</span>
                                        </div>
                                    </div>

                                    <!-- Centered Floating Details Popover -->
                                    <div onclick="window.location.href='chapter_6.html'"
                                         class="station-popover absolute z-[100000] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] sm:w-[350px] max-w-[calc(100vw-32px)] pointer-events-none opacity-0 scale-90 transition-all duration-300 group-hover/station:opacity-100 group-hover/station:scale-100 group-hover/station:pointer-events-auto shadow-2xl rounded-2xl p-4 sm:p-5 bg-white border-2 border-blue-300 text-right cursor-pointer">
                                        <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-100">
                                            <span class="px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-blue-100 text-blue-800">פרק 6</span>
                                            <span class="text-xs font-bold text-blue-600">ייצוג ידע והיסק</span>
                                        </div>
                                        <h4 class="text-sm font-black text-slate-900 mb-1.5">פרק 6: לוגיקה פסוקית וסוכנים מבוססי ידע</h4>
                                        <p class="text-xs text-slate-600 leading-relaxed mb-3 font-normal">
                                            בפרק זה נעניק לסוכן יכולת הסקה לוגית מדויקת: נבנה בסיס ידע ($KB$) בסביבת Wumpus World, נבדוק נביעה לוגית בטבלאות אמת, ונלמד להוכיח טענות באמצעות אלגוריתם הרזולוציה ושרשור קדימה ואחורה על פסוקי הורן.
                                        </p>
                                        <div class="flex flex-wrap gap-1 mb-3.5">
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">Wumpus World</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">רזולוציה ($CNF$)</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">נביעה $\alpha \models \beta$</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">פסוקי הורן</span>
                                        </div>
                                        <div class="w-full py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all">
                                            <span>למעבר לפרק</span>
                                            <i data-lucide="arrow-left" class="w-4 h-4"></i>
                                        </div>
                                    </div>
                                </div>

                                <!-- Station 7: Chapter 7 -->
                                <div class="station-wrapper relative group/station z-10 hover:z-[99999] focus-within:z-[99999]">
                                    <div onclick="window.location.href='chapter_7.html'" 
                                         class="station-card glass-card rounded-2xl p-3 sm:p-3.5 h-[126px] sm:h-[130px] flex flex-col justify-between relative overflow-hidden cursor-pointer border-cyan-200/90 bg-white/95 hover:bg-cyan-50/80 transition-all duration-300 shadow-sm">
                                        <!-- Watermark Vector SVG in Background -->
                                        <div class="absolute -bottom-1 left-1.5 w-16 h-16 opacity-20 group-hover/station:opacity-40 transition-opacity pointer-events-none z-0">
                                            <svg viewBox="0 0 100 100" class="w-full h-full">
                                                <text x="25" y="70" font-size="55" font-weight="black" fill="#0891b2">∀</text>
                                            </svg>
                                        </div>
                                        <!-- Top Title & Arrow -->
                                        <div class="flex items-center justify-between relative z-10">
                                            <h4 class="text-[13px] sm:text-[14px] font-black text-cyan-950 tracking-tight flex items-center gap-1.5">
                                                <span class="w-2.5 h-2.5 rounded-full bg-cyan-500 shadow-xs inline-block shrink-0"></span>
                                                <span>פרק 7: לוגיקה מסדר ראשון</span>
                                            </h4>
                                            <i data-lucide="chevron-left" class="w-4 h-4 text-cyan-400 group-hover/station:text-cyan-600 transition-colors shrink-0"></i>
                                        </div>
                                        <!-- Short Summary / Content Description -->
                                        <p class="text-[11px] sm:text-[11.5px] font-medium text-slate-600 leading-snug line-clamp-2 relative z-10">
                                            תחשיב היחסים, כמתים ($\forall, \exists$), הצרנה מתמטית ותרגול מעמיק למבחן.
                                        </p>
                                        <!-- Mini Concept Pills -->
                                        <div class="flex flex-wrap items-center gap-1 relative z-10">
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-cyan-100/90 text-cyan-800 border border-cyan-200/60">כמתים $\forall, \exists$</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-cyan-100/90 text-cyan-800 border border-cyan-200/60">הצרנות למבחן</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-cyan-100/90 text-cyan-800 border border-cyan-200/60">Unification</span>
                                        </div>
                                    </div>

                                    <!-- Centered Floating Details Popover -->
                                    <div onclick="window.location.href='chapter_7.html'"
                                         class="station-popover absolute z-[100000] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] sm:w-[350px] max-w-[calc(100vw-32px)] pointer-events-none opacity-0 scale-90 transition-all duration-300 group-hover/station:opacity-100 group-hover/station:scale-100 group-hover/station:pointer-events-auto shadow-2xl rounded-2xl p-4 sm:p-5 bg-white border-2 border-cyan-300 text-right cursor-pointer">
                                        <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-100">
                                            <span class="px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-cyan-100 text-cyan-800">פרק 7</span>
                                            <span class="text-xs font-bold text-cyan-600">לוגיקה מסדר ראשון</span>
                                        </div>
                                        <h4 class="text-sm font-black text-slate-900 mb-1.5">פרק 7: כמתים, הצרנה ואיחוד (FOL)</h4>
                                        <p class="text-xs text-slate-600 leading-relaxed mb-3 font-normal">
                                            בפרק זה נרחיב את כוח הביטוי הלוגי באמצעות תחשיב היחסים: נלמד להצרין משפטים מורכבים עם כמת כולל ($\forall$) וקיים ($\exists$), נתרגל שאלות מבחן קלאסיות, ונבצע איחוד (Unification) וסקולמיזציה כהכנה להוכחות רזולוציה מלאות.
                                        </p>
                                        <div class="flex flex-wrap gap-1 mb-3.5">
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">כמתים $\forall, \exists$</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">שאלות הצרנה</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">Unification</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">סקולמיזציה</span>
                                        </div>
                                        <div class="w-full py-2.5 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all">
                                            <span>למעבר לפרק</span>
                                            <i data-lucide="arrow-left" class="w-4 h-4"></i>
                                        </div>
                                    </div>
                                </div>

                                <!-- Station 8: Chapter 8 -->
                                <div class="station-wrapper relative group/station z-10 hover:z-[99999] focus-within:z-[99999]">
                                    <div onclick="window.location.href='chapter_8.html'" 
                                         class="station-card glass-card rounded-2xl p-3 sm:p-3.5 h-[126px] sm:h-[130px] flex flex-col justify-between relative overflow-hidden cursor-pointer border-teal-200/90 bg-white/95 hover:bg-teal-50/80 transition-all duration-300 shadow-sm">
                                        <!-- Watermark Vector SVG in Background -->
                                        <div class="absolute -bottom-1 left-1.5 w-16 h-16 opacity-20 group-hover/station:opacity-40 transition-opacity pointer-events-none z-0">
                                            <svg viewBox="0 0 100 100" class="w-full h-full">
                                                <circle cx="40" cy="50" r="28" fill="none" stroke="#0d9488" stroke-width="4" />
                                                <circle cx="60" cy="50" r="28" fill="none" stroke="#0d9488" stroke-width="4" stroke-dasharray="4,3" />
                                            </svg>
                                        </div>
                                        <!-- Top Title & Arrow -->
                                        <div class="flex items-center justify-between relative z-10">
                                            <h4 class="text-[13px] sm:text-[14px] font-black text-teal-950 tracking-tight flex items-center gap-1.5">
                                                <span class="w-2.5 h-2.5 rounded-full bg-teal-500 shadow-xs inline-block shrink-0"></span>
                                                <span>פרק 8: אי-ודאות והסתברות</span>
                                            </h4>
                                            <i data-lucide="chevron-left" class="w-4 h-4 text-teal-400 group-hover/station:text-teal-600 transition-colors shrink-0"></i>
                                        </div>
                                        <!-- Short Summary / Content Description -->
                                        <p class="text-[11px] sm:text-[11.5px] font-medium text-slate-600 leading-snug line-clamp-2 relative z-10">
                                            הסתברות מותנית, חוק בייס, כלל השרשרת ומבוא לרשתות בייסיאניות.
                                        </p>
                                        <!-- Mini Concept Pills -->
                                        <div class="flex flex-wrap items-center gap-1 relative z-10">
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-teal-100/90 text-teal-800 border border-teal-200/60">חוק בייס</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-teal-100/90 text-teal-800 border border-teal-200/60">אי-תלות מותנית</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-teal-100/90 text-teal-800 border border-teal-200/60">כלל השרשרת</span>
                                        </div>
                                    </div>

                                    <!-- Floating Details Popover (Anchored left-0 so it expands inward) -->
                                    <div onclick="window.location.href='chapter_8.html'"
                                         class="station-popover absolute z-[100000] left-0 sm:left-2 xl:left-4 top-1/2 -translate-y-1/2 w-[320px] sm:w-[350px] max-w-[calc(100vw-32px)] pointer-events-none opacity-0 scale-90 transition-all duration-300 group-hover/station:opacity-100 group-hover/station:scale-100 group-hover/station:pointer-events-auto shadow-2xl rounded-2xl p-4 sm:p-5 bg-white border-2 border-teal-300 text-right cursor-pointer">
                                        <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-100">
                                            <span class="px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-teal-100 text-teal-800">פרק 8</span>
                                            <span class="text-xs font-bold text-teal-600">הסתברות ואי-ודאות</span>
                                        </div>
                                        <h4 class="text-sm font-black text-slate-900 mb-1.5">פרק 8: הסתברות מותנית וחוק בייס</h4>
                                        <p class="text-xs text-slate-600 leading-relaxed mb-3 font-normal">
                                            בפרק זה נלמד כיצד סוכן פועל בעולם רווי אי-ודאות: נחשב הסתברויות מותנות, נשתמש בחוק בייס לעדכון אמונות על סמך עדויות חדשות, ונראה כיצד אי-תלות מותנית מאפשרת פירוק של התפלגויות משותפות ענקיות לממדים חישוביים נוחים.
                                        </p>
                                        <div class="flex flex-wrap gap-1 mb-3.5">
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">חוק בייס</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">אי-תלות מותנית</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">התפלגות משותפת</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">כלל השרשרת</span>
                                        </div>
                                        <div class="w-full py-2.5 px-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all">
                                            <span>למעבר לפרק</span>
                                            <i data-lucide="arrow-left" class="w-4 h-4"></i>
                                        </div>
                                    </div>
                                </div>

                            </div>

                            <!-- ================= ROW 3 (Chapters 9 -> 10 -> 11, Right to Left) ================= -->
                            <div class="station-row grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 items-center relative z-10 hover:z-50">
                                
                                <!-- Station 9: Chapter 9 -->
                                <div class="station-wrapper relative group/station z-10 hover:z-[99999] focus-within:z-[99999]">
                                    <div onclick="window.location.href='chapter_9.html'" 
                                         class="station-card glass-card rounded-2xl p-3 sm:p-3.5 h-[126px] sm:h-[130px] flex flex-col justify-between relative overflow-hidden cursor-pointer border-indigo-200/90 bg-white/95 hover:bg-indigo-50/80 transition-all duration-300 shadow-sm">
                                        <!-- Watermark Vector SVG in Background -->
                                        <div class="absolute -bottom-1 left-1.5 w-16 h-16 opacity-20 group-hover/station:opacity-40 transition-opacity pointer-events-none z-0">
                                            <svg viewBox="0 0 100 100" class="w-full h-full">
                                                <circle cx="25" cy="30" r="7" fill="#6366f1" />
                                                <circle cx="75" cy="30" r="7" fill="#6366f1" />
                                                <circle cx="50" cy="70" r="8" fill="#818cf8" />
                                                <line x1="25" y1="30" x2="50" y2="70" stroke="#6366f1" stroke-width="3" />
                                                <line x1="75" y1="30" x2="50" y2="70" stroke="#6366f1" stroke-width="3" />
                                            </svg>
                                        </div>
                                        <!-- Top Title & Arrow -->
                                        <div class="flex items-center justify-between relative z-10">
                                            <h4 class="text-[13px] sm:text-[14px] font-black text-indigo-950 tracking-tight flex items-center gap-1.5">
                                                <span class="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-xs inline-block shrink-0"></span>
                                                <span>פרק 9: רשתות בייסיאניות</span>
                                            </h4>
                                            <i data-lucide="chevron-left" class="w-4 h-4 text-indigo-400 group-hover/station:text-indigo-600 transition-colors shrink-0"></i>
                                        </div>
                                        <!-- Short Summary / Content Description -->
                                        <p class="text-[11px] sm:text-[11.5px] font-medium text-slate-600 leading-snug line-clamp-2 relative z-10">
                                            הפרדת-d, הסקה מדויקת ב-Variable Elimination, ודגימות Rejection ו-Likelihood.
                                        </p>
                                        <!-- Mini Concept Pills -->
                                        <div class="flex flex-wrap items-center gap-1 relative z-10">
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-indigo-100/90 text-indigo-800 border border-indigo-200/60">הפרדת-d</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-indigo-100/90 text-indigo-800 border border-indigo-200/60">Variable Elim</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-indigo-100/90 text-indigo-800 border border-indigo-200/60">דגימות / Gibbs</span>
                                        </div>
                                    </div>

                                    <!-- Centered Floating Details Popover -->
                                    <div onclick="window.location.href='chapter_9.html'"
                                         class="station-popover absolute z-[100000] right-0 sm:right-2 xl:right-4 bottom-0 -translate-y-1 w-[320px] sm:w-[350px] max-w-[calc(100vw-32px)] pointer-events-none opacity-0 scale-90 transition-all duration-300 group-hover/station:opacity-100 group-hover/station:scale-100 group-hover/station:pointer-events-auto shadow-2xl rounded-2xl p-4 sm:p-5 bg-white border-2 border-indigo-300 text-right cursor-pointer">
                                        <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-100">
                                            <span class="px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-indigo-100 text-indigo-800">פרק 9</span>
                                            <span class="text-xs font-bold text-indigo-600">רשתות בייסיאניות והסקה</span>
                                        </div>
                                        <h4 class="text-sm font-black text-slate-900 mb-1.5">פרק 9: מודלים גרפיים והפרדת d-separation</h4>
                                        <p class="text-xs text-slate-600 leading-relaxed mb-3 font-normal">
                                            בפרק זה נכיר את הכלי המרכזי לייצוג ידע הסתברותי: ננתח רשתות בייסיאניות ומבני Causal/Common/V-Structure, נבדוק חסימת מסלולים באמצעות הפרדת-d, נבצע הסקה מדויקת באלגוריתם Variable Elimination, ונתרגל שיטות דגימה מקורבות.
                                        </p>
                                        <div class="flex flex-wrap gap-1 mb-3.5">
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">הפרדת-d</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">V-Structure</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">Variable Elimination</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">דגימות / Gibbs</span>
                                        </div>
                                        <div class="w-full py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all">
                                            <span>למעבר לפרק</span>
                                            <i data-lucide="arrow-left" class="w-4 h-4"></i>
                                        </div>
                                    </div>
                                </div>

                                <!-- Station 10: Chapter 10 -->
                                <div class="station-wrapper relative group/station z-10 hover:z-[99999] focus-within:z-[99999]">
                                    <div onclick="window.location.href='chapter_10.html'" 
                                         class="station-card glass-card rounded-2xl p-3 sm:p-3.5 h-[126px] sm:h-[130px] flex flex-col justify-between relative overflow-hidden cursor-pointer border-violet-200/90 bg-white/95 hover:bg-violet-50/80 transition-all duration-300 shadow-sm">
                                        <!-- Watermark Vector SVG in Background -->
                                        <div class="absolute -bottom-1 left-1.5 w-16 h-16 opacity-20 group-hover/station:opacity-40 transition-opacity pointer-events-none z-0">
                                            <svg viewBox="0 0 100 100" class="w-full h-full">
                                                <circle cx="35" cy="50" r="14" fill="#7c3aed" />
                                                <circle cx="75" cy="50" r="14" fill="#a78bfa" />
                                                <path d="M35 36 A20 20 0 0 1 75 36" fill="none" stroke="#7c3aed" stroke-width="3" />
                                            </svg>
                                        </div>
                                        <!-- Top Title & Arrow -->
                                        <div class="flex items-center justify-between relative z-10">
                                            <h4 class="text-[13px] sm:text-[14px] font-black text-violet-950 tracking-tight flex items-center gap-1.5">
                                                <span class="w-2.5 h-2.5 rounded-full bg-violet-500 shadow-xs inline-block shrink-0"></span>
                                                <span>פרק 10: תהליכי מרקוב (MDP)</span>
                                            </h4>
                                            <i data-lucide="chevron-left" class="w-4 h-4 text-violet-400 group-hover/station:text-violet-600 transition-colors shrink-0"></i>
                                        </div>
                                        <!-- Short Summary / Content Description -->
                                        <p class="text-[11px] sm:text-[11.5px] font-medium text-slate-600 leading-snug line-clamp-2 relative z-10">
                                            משוואות בלמן, איטרציית ערכים ומדיניות, פקטור היוון $\gamma$ ולמידת חיזוק.
                                        </p>
                                        <!-- Mini Concept Pills -->
                                        <div class="flex flex-wrap items-center gap-1 relative z-10">
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-violet-100/90 text-violet-800 border border-violet-200/60">משוואות בלמן</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-violet-100/90 text-violet-800 border border-violet-200/60">Value Iteration</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-violet-100/90 text-violet-800 border border-violet-200/60">היוון $\gamma$</span>
                                        </div>
                                    </div>

                                    <!-- Centered Floating Details Popover -->
                                    <div onclick="window.location.href='chapter_10.html'"
                                         class="station-popover absolute z-[100000] left-1/2 bottom-0 -translate-y-1 -translate-x-1/2 w-[320px] sm:w-[350px] max-w-[calc(100vw-32px)] pointer-events-none opacity-0 scale-90 transition-all duration-300 group-hover/station:opacity-100 group-hover/station:scale-100 group-hover/station:pointer-events-auto shadow-2xl rounded-2xl p-4 sm:p-5 bg-white border-2 border-violet-300 text-right cursor-pointer">
                                        <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-100">
                                            <span class="px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-violet-100 text-violet-800">פרק 10</span>
                                            <span class="text-xs font-bold text-violet-600">החלטות סדרתיות (MDP)</span>
                                        </div>
                                        <h4 class="text-sm font-black text-slate-900 mb-1.5">פרק 10: משוואות בלמן ואיטרציית ערכים</h4>
                                        <p class="text-xs text-slate-600 leading-relaxed mb-3 font-normal">
                                            בפרק זה נפתור בעיות קבלת החלטות רב-שלביות תחת אי-ודאות: נגדיר תהליכי החלטה מרקוביים $\langle S,A,P,R,\gamma \rangle$, נפתור את משוואות בלמן המפורסמות ב-Value Iteration ו-Policy Iteration, ונניח את היסודות ללמידת חיזוק (RL).
                                        </p>
                                        <div class="flex flex-wrap gap-1 mb-3.5">
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">משוואות בלמן</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">Value Iteration</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">Policy Iteration</span>
                                            <span class="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">היוון $\gamma$</span>
                                        </div>
                                        <div class="w-full py-2.5 px-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all">
                                            <span>למעבר לפרק</span>
                                            <i data-lucide="arrow-left" class="w-4 h-4"></i>
                                        </div>
                                    </div>
                                </div>

                                <!-- Station 11: Chapter 11 (Final Chapter Flag) -->
                                <div class="station-wrapper relative group/station z-10 hover:z-[99999] focus-within:z-[99999]">
                                    <div onclick="window.location.href='chapter_11.html'" 
                                         class="station-card glass-card rounded-2xl p-3 sm:p-3.5 h-[126px] sm:h-[130px] flex flex-col justify-between relative overflow-hidden cursor-pointer border-amber-400/90 bg-gradient-to-br from-amber-50/90 via-white to-amber-100/70 hover:from-amber-100/90 hover:to-orange-100/80 transition-all duration-300 shadow-md">
                                        <!-- Watermark Vector SVG in Background -->
                                        <div class="absolute -bottom-1 left-1.5 w-16 h-16 opacity-25 group-hover/station:opacity-45 transition-opacity pointer-events-none z-0">
                                            <svg viewBox="0 0 100 100" class="w-full h-full">
                                                <polygon points="50,15 85,85 15,85" fill="#f59e0b" opacity="0.3" />
                                                <circle cx="50" cy="30" r="6" fill="#d97706" />
                                                <circle cx="35" cy="65" r="5" fill="#d97706" />
                                                <circle cx="65" cy="65" r="5" fill="#d97706" />
                                            </svg>
                                        </div>
                                        <!-- Top Title & Arrow -->
                                        <div class="flex items-center justify-between relative z-10">
                                            <h4 class="text-[13px] sm:text-[14px] font-black text-amber-950 tracking-tight flex items-center gap-1.5">
                                                <span class="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-xs inline-block shrink-0"></span>
                                                <span>פרק 11: עצי החלטה (ID3)</span>
                                            </h4>
                                            <span class="text-sm">🏁</span>
                                        </div>
                                        <!-- Short Summary / Content Description -->
                                        <p class="text-[11px] sm:text-[11.5px] font-bold text-amber-850 leading-snug line-clamp-2 relative z-10">
                                            עקרונות למידת מכונה, אלגוריתם ID3, אנטרופיה, רווח מידע ומניעת Overfitting.
                                        </p>
                                        <!-- Mini Concept Pills -->
                                        <div class="flex flex-wrap items-center gap-1 relative z-10">
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-amber-200/80 text-amber-900 border border-amber-300/80">אלגוריתם ID3</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-amber-200/80 text-amber-900 border border-amber-300/80">אנטרופיה $H(S)$</span>
                                            <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-amber-200/80 text-amber-900 border border-amber-300/80">Gain</span>
                                        </div>
                                    </div>

                                    <!-- Centered Floating Details Popover -->
                                    <div onclick="window.location.href='chapter_11.html'"
                                         class="station-popover absolute z-[100000] left-1/2 bottom-0 -translate-y-1 -translate-x-1/2 w-[320px] sm:w-[350px] max-w-[calc(100vw-32px)] pointer-events-none opacity-0 scale-90 transition-all duration-300 group-hover/station:opacity-100 group-hover/station:scale-100 group-hover/station:pointer-events-auto shadow-2xl rounded-2xl p-4 sm:p-5 bg-white border-2 border-amber-400 text-right cursor-pointer">
                                        <div class="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-100">
                                            <span class="px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-amber-500 text-white">פרק 11 • סיום המסלול</span>
                                            <span class="text-xs font-bold text-amber-700">למידת מכונה ועצים</span>
                                        </div>
                                        <h4 class="text-sm font-black text-slate-900 mb-1.5">פרק 11: עצי החלטה, אנטרופיה ורווח מידע</h4>
                                        <p class="text-xs text-slate-600 leading-relaxed mb-3 font-normal">
                                            בפרק המסכם נצלול אל עולם למידת המכונה: נבנה עצי החלטה בעזרת אלגוריתם ID3, נחשב אנטרופיה ורווח מידע (Information Gain) לבחירת המאפיין המפצל הטוב ביותר, ונלמד כיצד לבצע גיזום עצים למניעת התאמת-יתר (Overfitting).
                                        </p>
                                        <div class="flex flex-wrap gap-1 mb-3.5">
                                            <span class="px-1.5 py-0.5 bg-amber-50 text-amber-800 text-[10px] font-bold rounded border border-amber-200">אלגוריתם ID3</span>
                                            <span class="px-1.5 py-0.5 bg-amber-50 text-amber-800 text-[10px] font-bold rounded border border-amber-200">אנטרופיה $H(S)$</span>
                                            <span class="px-1.5 py-0.5 bg-amber-50 text-amber-800 text-[10px] font-bold rounded border border-amber-200">Information Gain</span>
                                            <span class="px-1.5 py-0.5 bg-amber-50 text-amber-800 text-[10px] font-bold rounded border border-amber-200">Pruning</span>
                                        </div>
                                        <div class="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all">
                                            <span>למעבר לפרק</span>
                                            <i data-lucide="arrow-left" class="w-4 h-4"></i>
                                        </div>
                                    </div>
                                </div>

                            </div>

                        </div>
                    </div>

                </div>
            </section>
"""

with open("scratch/part3_roadmap.html", "w", encoding="utf-8") as f:
    f.write(part3_content)

print("scratch/part3_roadmap.html written successfully!")

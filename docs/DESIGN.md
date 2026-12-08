# Design choices (researched December 2026)

Trends reviewed: bento-grid layouts, liquid-glass surfaces, micro-interactions, interactive and animated backgrounds, scroll-driven animation,
kinetic typography, dark mode by default, accessibility and performance as design goals.

What we took, and what we changed because of who uses this app (many people on budget Android phones, older users, low light and sunlight):

| Trend | Decision |
|---|---|
| Bento-style tiles | Used for the main screen (talk, result, Link Shield, playbook). Kept to four tiles because result heights vary. |
| Liquid glass / glassmorphism | Used for small cards only. Long text (chat, results, link report) sits on a more solid surface for contrast and speed. Blur is switched off on slower phones. |
| Interactive background | A light network of dots that leans toward the finger or mouse. Few dots on small or slow phones, paused when the tab is hidden, still when "reduce motion" is on. No 3D or heavy graphics. |
| Micro-interactions | Pressed and hover states on every control, animated risk gauge, pop-in messages, a gently pulsing "Enter" button. All off with "reduce motion". |
| Kinetic typography | Only on the opening page headline. |
| Scroll-driven reveal | CSS only and optional: browsers that do not support it show the page normally. |
| Dark and light | Both, remembered on the device. Starts from the phone's setting. |
| Opening page | The agreement, microphone permission and voice test happen once up front, so nothing interrupts later. |

Not used on purpose: full-screen video or WebGL backgrounds, parallax, auto-playing sound, and any tick-box that blocks the app.

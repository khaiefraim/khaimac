# Khai's Mac — build plan

1. ✅ Assets: Avengers lock wallpaper, Baymax home wallpaper, profile photo, Photo Booth selfie, project photos, dock icons, folder icon and SF Pro fonts copied to `public/`.
2. ✅ Liquid-glass design system and device frames (phone, iPad portrait/landscape, MacBook) in `src/components/os/os.css`.
3. ✅ Content data (profile, projects, folders, documents, notes, calendar, music) in `src/data/content.ts`.
4. ✅ Window manager context, draggable windows / full-screen touch sheets.
5. ✅ Apps: Finder, document viewer, Preview, About, Mail + Messages (anonymous messages via Netlify Forms), Photo Booth, Photos, Notes, Safari, Music, Calendar.
6. ✅ Home screen component (menu bar, widgets, desktop icons, dock, touch home grid).
7. ⬜ Lock screen component (Avengers wallpaper, live clock, Khai avatar, swipe/drag up to unlock, home-indicator hint).
8. ⬜ Root `Desktop` shell: measure screen size, pick `desktop` vs `touch` mode, wrap in `OsProvider`, render device frame + lock + `HomeScreen`; replace placeholder in `src/routes/index.tsx`.
9. ⬜ Run the Netlify Forms enable script (`netlify-forms` skill) so anonymous messages are collected.
10. ⬜ Typecheck, lint, test on phone / iPad / laptop sizes and fix issues.

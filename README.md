# Vision::AI — Portfolio & Showcase Website

Dwujęzyczna (EN / PL), w 100% statyczna strona-portfolio gotowa do natychmiastowego darmowego hostingu.

## 1. Personalizacja marki i kontaktu (1 plik)
Edytuj plik `assets/js/config.js`:
- `brandName` i `brandSuffix` — nazwa studia
- `email` — Twój adres e-mail (automatycznie podpina się pod przycisk „Wyślij mailem” w kalkulatorze briefu)
- `socials` — linki do Contra, Useme, Telegrama, Reddita, GitHuba

## 2. Podgląd lokalny
Z poziomu folderu `E:\ComfyUI_windows_portable` uruchom:
```powershell
.\python_embeded\python.exe -m http.server 8080 -d .\portfolio_site
```
Następnie otwórz w przeglądarce: `http://127.0.0.1:8080`

## 3. Darmowy hosting w 2 minuty
Strona nie wymaga żadnego budowania (`npm run build`) ani backendu:
- **Cloudflare Pages:** przeciągnij folder `portfolio_site` (Direct Upload) lub podepnij repozytorium GitHub.
- **Netlify Drop:** wejdź na `app.netlify.com/drop` i upuść folder `portfolio_site`.
- **GitHub Pages:** wrzuć zawartość folderu do repozytorium i włącz Pages z gałęzi `main`.

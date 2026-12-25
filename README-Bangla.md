# AppForge — Wevlo-ধাঁচের Website (FREE, Firebase ছাড়া)

## কী আছে
Dashboard, My Projects (browser localStorage), Code Editor (file tree, tabs, live preview, console),
GitHub Editor (token দিয়ে repo/branch/file edit + commit), Website to App (settings + phone preview),
Build APK via GitHub Actions (workflow dispatch, runs, artifact link), File Manager, Store Templates (free),
Wallet/Plans (free), Push test (browser), Secure Converter, Icon Library, AI সহায়ক, Docs.
Mobile + Desktop responsive. Dark navy-violet design.

## চালানো
ZIP খুলে `index.html` browser-এ খোলো, অথবা GitHub Pages / Cloudflare Pages-এ পুরো ফোল্ডার তুলে দাও।
GitHub Token দিয়ে ঢোকো (repo + workflow permission), অথবা Demo mode.

## সৎ সীমা
- Firebase নেই: cloud sync, আসল push, payment নেই। Data browser-এ থাকে, backup download করে রাখো।
- APK build হয় তোমার নিজের GitHub Actions-এ; repo-তে Android project + workflow YAML লাগবে (Build পেজে নমুনা আছে)।
- Token শুধু তোমার browser localStorage-এ থাকে; কারো সঙ্গে share করো না।

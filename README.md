# ParentLove-Mini

API-first WeChat Mini Program frontend for a parenting support product.

## Architecture

- Native Mini Program stack only: `.js`, `.json`, `.wxml`, `.wxss`
- `services/api`: request and auth plumbing
- `services/domain`: business-facing data access for `home`, `child`, `goal`, `article`, `questionnaire`, `report`, `user`, `ai`
- `store`: lightweight in-memory session and UI state
- `components/common`: generic display pieces
- `components/business`: reusable business cards and list items
- `pages`: 4 main tabs plus key secondary pages

## API-first strategy

- Prefer real backend APIs whenever the capability exists
- Centralize request handling in `services/api/request.js`
- Keep page files focused on loading, binding, and navigation

## Fallback strategy

- If an API is unavailable or fails, fallback data is provided from `mocks/fallback.js`
- AI conversation content uses local mock replies, while reachable actions like child events and goals still call real APIs
- Pages do not define ad-hoc mock data inline; fallback behavior stays centralized

## Main pages

- `pages/home/index`
- `pages/ai/index`
- `pages/community/index`
- `pages/profile/index`

## Secondary pages

- Child: `pages/child/list`, `pages/child/edit`
- Goal: `pages/goal/list`, `pages/goal/edit`
- Questionnaire: `pages/questionnaire/list`, `pages/questionnaire/detail`
- Report: `pages/report/weekly`, `pages/report/list`
- Article detail: `pages/article/detail`
- Settings and feedback: `pages/settings/index`, `pages/feedback/index`

## Notes

- `app.js` tries to restore token first, then falls back to `wx.login` login bootstrap
- `globalData.baseUrl` is left empty by default and should be set to the actual backend host before full API integration

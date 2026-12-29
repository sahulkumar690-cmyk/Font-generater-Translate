# KRIZZ QuickTools — Frontend + Backend

## Files
- `public/index.html`: frontend for translation, fonts, emojis and symbols.
- `server.js`: Express backend with automatic language detection and translation API.
- `package.json`: Node.js dependencies and start commands.

## Run
Requires Node.js 18+.
1. Extract the ZIP.
2. Open a terminal in the extracted project folder.
3. Run `npm install`.
4. Run `npm start`.
5. Open `http://localhost:3000`.

## API
- `GET /api/health`
- `POST /api/detect` body: `{"text":"नमस्ते"}`
- `POST /api/translate` body: `{"text":"Hello","source":"auto","target":"hi"}`

## Translation provider
Uses the public MyMemory translation service. It is not the official Google Translate API; public limits and language-pair availability apply. The backend uses `franc-min` for language detection and splits longer requests. Input is limited to 5,000 characters.

## Deploy
Deploy the entire project folder to a Node.js hosting service with start command `npm start`. Do not upload only the HTML file: translation requires the backend.

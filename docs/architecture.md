# Architecture
React/Vite is a standalone static client with browser-local demo storage. Express provides optional account synchronization and live interview feedback. MongoDB is accessed only by the server. PDF.js is lazy-loaded; PDF bytes never leave the browser. Static Sites hosting deploys the demo only. Full account deployment uses the Node server behind HTTPS.

Decision: retain the requested MERN stack for optional accounts, but make judging independent of paid APIs or provisioned databases. JSON report export is portable and inspectable.

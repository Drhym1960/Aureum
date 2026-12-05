# Seed the owner as the only advisor

From `functions/` after `firebase login` and `firebase use <project>`:

```bash
export GOOGLE_APPLICATION_CREDENTIALS=./service-account.json
export ADVISOR_EMAIL=advisor@aureum.app
export ADVISOR_PASSWORD='Owner123!'
npm run seed
```

Or call the `seedAdvisor` callable once from a trusted environment. This writes `users/{uid}.role = advisor` and `config/app.advisorUid`.

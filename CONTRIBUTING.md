# Contributing to Suraksha Voice

Thank you for helping improve this prototype. Please read `SECURITY.md` before reporting a security issue.

## Before opening a change

- Check existing issues and pull requests first.
- Keep changes small and focused.
- Do not include real scam messages, credentials, phone numbers, APKs, or private URLs.
- Do not claim that a message, link, or number is safe unless the behavior is explicitly supported by tests and documentation.

## Local development

The easiest way to run the full prototype is:

```text
docker compose up
```

Then open `http://localhost:5173`.

For frontend-only work:

```text
cd frontend
npm ci
npm test
npm run build
```

For backend tests:

```text
cd backend
python -m pip install -e ".[dev]"
python -m pytest ../tests/backend
```

## Pull requests

Use a branch for each change and open a pull request against `main`. Explain the user-facing behavior, tests run, known limitations, and any privacy or safety implications. A maintainer will review the change before it is merged.

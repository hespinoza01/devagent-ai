# React Quality Module

Adds baseline hook and lint-staged profile.

Required package.json sections:

```json
{
  "scripts": {
    "prepare": "husky"
  },
  "lint-staged": {
    "*.{ts,tsx}": [
      "eslint --fix",
      "prettier --write"
    ],
    "*.{json,md}": [
      "prettier --write"
    ]
  }
}
```

Install deps:
- husky
- lint-staged
- eslint
- prettier

Future Next.js support: same lint-staged rules + `next lint` pre-push.

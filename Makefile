.PHONY: install build lint token publish publish-check

install:
	npm install

build:
	npm run build:packages

lint:
	npm run lint

# ── npm ────────────────────────────────────────────────────────────────────────
token:
	npm run npm-token

publish-check:
	npm run publish:check

publish:
	npm run publish:all

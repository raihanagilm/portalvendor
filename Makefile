.PHONY: setup dev frontend test check seed

setup:
	python -m pip install -r requirements-dev.txt

dev:
	python -m app.main

frontend:
	cd frontend && npm run dev

test:
	pytest tests/

check:
	pytest tests/

seed:
	python -m database.seeders.initial_seeder

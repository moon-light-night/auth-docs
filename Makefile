.PHONY: build up down logs restart shell

build:
	docker compose build

up:
	docker compose up --build -d

down:
	docker compose down

logs:
	docker compose logs -f auth-docs

restart:
	docker compose down
	docker compose up -d --build

shell:
	docker compose exec auth-docs sh

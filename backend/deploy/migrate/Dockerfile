# syntax=docker/dockerfile:1

FROM migrate/migrate:4

COPY ./migrate.sh migrate.sh

ENTRYPOINT ["./migrate.sh"]
CMD [ "up" ]

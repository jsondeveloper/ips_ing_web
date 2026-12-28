# 1. Compila la interfaz React (frontend/) a archivos estáticos.
FROM node:22-alpine AS frontend
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# 2. Imagen final: Apache/PHP sirve la interfaz compilada y la API Laravel.
FROM php:8.4-apache

ENV LOG_CHANNEL=stderr
# Puerto en el que escucha Apache. Cloud Run y Render lo sobrescriben con su propia variable PORT.
ENV PORT=80

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

RUN apt-get update \
    && apt-get install -y --no-install-recommends $PHPIZE_DEPS libcurl4-openssl-dev libonig-dev libssl-dev unzip \
    && pecl install mongodb \
    && docker-php-ext-enable mongodb \
    && docker-php-ext-install mbstring \
    && printf '<Directory /var/www/html>\n    AllowOverride All\n    Require all granted\n</Directory>\n<Directory /var/www/html/backend>\n    Require all denied\n</Directory>\n' > /etc/apache2/conf-available/ips-app.conf \
    && a2enconf ips-app \
    && a2enmod rewrite \
    && sed -i 's/^Listen 80$/Listen ${PORT}/' /etc/apache2/ports.conf \
    && sed -i 's/<VirtualHost \*:80>/<VirtualHost *:${PORT}>/' /etc/apache2/sites-available/000-default.conf \
    && grep -q 'Listen ${PORT}' /etc/apache2/ports.conf \
    && apt-get purge -y --auto-remove $PHPIZE_DEPS \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /var/www/html
COPY . /var/www/html
COPY --from=frontend /app/dist /var/www/html/frontend/dist

ARG COMPOSER_NO_DEV=--no-dev

RUN composer install --working-dir=/var/www/html/backend ${COMPOSER_NO_DEV} --optimize-autoloader --no-interaction \
    # .env vacio: la configuracion llega por variables de entorno; evita advertencias en las pruebas.
    && touch /var/www/html/backend/.env \
    && chown -R www-data:www-data /var/www/html/backend/storage /var/www/html/backend/bootstrap/cache \
    && chown -R www-data:www-data /var/www/html

ENV CACHE_STORE=file

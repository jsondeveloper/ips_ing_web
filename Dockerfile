FROM php:8.4-apache

ENV LOG_CHANNEL=stderr

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

RUN apt-get update \
    && apt-get install -y --no-install-recommends $PHPIZE_DEPS libcurl4-openssl-dev libonig-dev libssl-dev unzip \
    && pecl install mongodb \
    && docker-php-ext-enable mongodb \
    && docker-php-ext-install mbstring \
    && printf '<Directory /var/www/html>\n    AllowOverride All\n    Require all granted\n</Directory>\n' > /etc/apache2/conf-available/ips-app.conf \
    && a2enconf ips-app \
    && a2enmod rewrite \
    && apt-get purge -y --auto-remove $PHPIZE_DEPS \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /var/www/html
COPY . /var/www/html

ARG COMPOSER_NO_DEV=--no-dev

RUN composer install --working-dir=/var/www/html/backend ${COMPOSER_NO_DEV} --optimize-autoloader --no-interaction \
    && chown -R www-data:www-data /var/www/html/backend/storage /var/www/html/backend/bootstrap/cache \
    && chown -R www-data:www-data /var/www/html

ENV CACHE_STORE=file

FROM php:8.3-apache
COPY public/ /var/www/html/
RUN chown www-data:www-data /var/www/html/api
COPY staging.conf /etc/apache2/conf-enabled/staging.conf

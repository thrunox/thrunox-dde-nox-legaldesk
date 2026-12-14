FROM php:8.3-apache
ENV SUPABASE_URL=https://dmhfqyisovemzfvqeyry.supabase.co
ENV SUPABASE_PUBLISHABLE_KEY=sb_publishable_xctHFkj3Urt6b_MpMrsP1g_oYfrAAjN
COPY public/ /var/www/html/
RUN chown www-data:www-data /var/www/html/api
COPY staging.conf /etc/apache2/conf-enabled/staging.conf

COPY server/ /opt/nox/server/
COPY tests/leegality.php /opt/nox/tests/leegality.php
RUN printf '%s\n' '<Location "/api/nox-sign.php">' 'php_value upload_max_filesize 16M' 'php_value post_max_size 17M' 'php_value memory_limit 256M' '</Location>' > /etc/apache2/conf-enabled/nox-sign.conf
RUN apache2ctl -t \
    && php -l /var/www/html/api/nox-sign.php \
    && php -l /opt/nox/server/check-leegality.php \
    && php -r "exit(extension_loaded('curl') ? 0 : 1);" \
    && php /opt/nox/tests/leegality.php
# A sandbox outage must not prevent the local PDF tools from starting.
CMD ["sh", "-c", "php -d display_errors=0 -d log_errors=0 /opt/nox/server/check-leegality.php; exec apache2-foreground"]

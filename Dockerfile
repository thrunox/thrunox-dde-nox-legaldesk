FROM php:8.3-apache
ENV SUPABASE_URL=https://dmhfqyisovemzfvqeyry.supabase.co
ENV SUPABASE_PUBLISHABLE_KEY=sb_publishable_xctHFkj3Urt6b_MpMrsP1g_oYfrAAjN
COPY public/ /var/www/html/
RUN chown www-data:www-data /var/www/html/api
COPY staging.conf /etc/apache2/conf-enabled/staging.conf

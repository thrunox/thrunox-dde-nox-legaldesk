<?php
function rejectOperation(int $code=400): never {
    http_response_code($code);
    exit('{"success":false}');
}

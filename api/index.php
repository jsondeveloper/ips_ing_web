<?php

// Keep Symfony from treating the /api bridge directory as the Laravel base URL.
$_SERVER['SCRIPT_NAME'] = '/index.php';
$_SERVER['PHP_SELF'] = '/index.php';

require __DIR__ . '/../backend/public/index.php';

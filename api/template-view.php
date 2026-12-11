<?php
$map = [
    'hotel-auralis'    => '01_hotel_auralis.html',
    'hotel-maison-eko' => '02_hotel_maison_eko.html',
    'law-firm'         => '03_law_adamasingba.html',
    'dental'           => '04_dental_smileco.html',
    'school'           => '05_school_greenfield.html',
    'real-estate'      => '06_realestate_slatecourt.html',
    'medical-lab'      => '12_lab_nova.html',
    // Unlisted North American sample variants (not in templates.js), linked from outreach only.
    'clinic'           => '07_clinic_na.html',
    'salon'            => '08_salon_na.html',
    'accounting'       => '09_accounting_na.html',
    'landscaping'      => '10_landscaping_na.html',
    'inn'              => '11_inn_na.html',
];
$unlisted = ['clinic', 'salon', 'accounting', 'landscaping', 'inn'];

$slug = $_GET['slug'] ?? '';

if (!isset($map[$slug])) {
    http_response_code(404);
    exit('Not found');
}

$file = dirname(__DIR__) . '/assets/js/pages/templates/' . $map[$slug];

if (!file_exists($file)) {
    http_response_code(404);
    exit('Not found');
}

header('Content-Type: text/html; charset=UTF-8');
if (in_array($slug, $unlisted, true)) {
    header('X-Robots-Tag: noindex, nofollow');
}
readfile($file);

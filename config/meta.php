<?php
/**
 * Title, description, canonical URL and robots rule for the requested page.
 * Search engines and link previews read these from the first response, before
 * any JavaScript runs. router.js keeps them in step during in-app navigation.
 */

function page_meta(string $uri): array
{
    $path = '/' . trim((string) parse_url($uri, PHP_URL_PATH), '/');

    $pages = [
        '/'          => ['Michael Mgbah, Full Stack Developer', 'Full stack developer in Port Harcourt and founder of Lymora. I build websites and the platforms businesses run on.'],
        '/about'     => ['About | Michael Mgbah', 'The story behind the developer.'],
        '/projects'  => ['Projects | Michael Mgbah', 'Six featured projects, each told as a story.'],
        '/services'  => ['Services | Michael Mgbah', 'Websites and platforms first. Then brands, flyers and video.'],
        '/lymora'    => ['Lymora | Michael Mgbah', 'The company I started in January 2024. We build for Nigerian students. Exam prep is live, and an editor for student projects is in the works.'],
        '/contact'   => ['Contact | Michael Mgbah', 'Write to me, book 30 minutes, or send a WhatsApp message. Michael Mgbah, full stack developer in Port Harcourt.'],
        '/templates' => ['Templates | Michael Mgbah', 'Type your business name and see it on a real website. Hotels, law firms, dentists, schools, property and labs.'],
        '/card'      => ['Good to meet you | Michael Mgbah', "I'm Michael. I build websites and the platforms businesses run on, and I run Lymora."],   // the QR on my business card

        '/projects/africhart-emr'     => ['AfriChart EMR | Michael Mgbah', 'Clinic management software for private clinics in Nigeria, with a separate database for every clinic.'],
        '/projects/fintech-platform'  => ['Kolanut | Michael Mgbah', 'A demo bank, and how I made the money add up.'],
        '/projects/csc-fyb'           => ['CSC FYB | Michael Mgbah', 'A final-year class portal: personal flyers, award nominations and a secret vote.'],
        '/projects/opscenter'         => ['opscenter | Michael Mgbah', 'One dashboard for servers, sites, domains and mail, with alerts when something breaks.'],
        '/projects/webstarter-cli'    => ['create-php-starter | Michael Mgbah', 'A command line tool that sets up a structured PHP or Laravel project.'],
        '/projects/id-card-generator' => ['NIIT ID System | Michael Mgbah', 'Student ID cards made from a form and checked by scanning a QR code.'],
    ];

    [$title, $description] = $pages[$path] ?? $pages['/'];

    return [
        'title'       => $title,
        'description' => $description,
        'canonical'   => APP_URL . ($path === '/' ? '/' : $path),
        'robots'      => $path === '/card' ? 'noindex' : 'index, follow',
    ];
}

/** An import map that adds ?v= to every module, so a deploy replaces them all at once. */
function module_map(string $root, string $version): string
{
    $map = [];
    $files = new RecursiveIteratorIterator(new RecursiveDirectoryIterator("$root/assets/js", FilesystemIterator::SKIP_DOTS));
    foreach ($files as $file) {
        if ($file->getExtension() === 'js') {
            $url = str_replace(DIRECTORY_SEPARATOR, '/', substr($file->getPathname(), strlen($root)));
            $map[$url] = "$url?v=$version";
        }
    }

    return json_encode(['imports' => $map], JSON_UNESCAPED_SLASHES);
}

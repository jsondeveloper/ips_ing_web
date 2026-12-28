<?php

namespace Tests\Unit;

use PHPUnit\Framework\TestCase;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;

/** Revisa el código fuente del frontend; no arranca Laravel ni necesita base de datos. */
class FrontendArchitectureTest extends TestCase
{
    public function test_the_frontend_does_not_access_the_database(): void
    {
        $frontend = dirname(__DIR__, 3).'/frontend';
        $files = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($frontend.'/src', RecursiveDirectoryIterator::SKIP_DOTS)
        );
        $checked = 0;

        foreach ($files as $file) {
            $checked++;
            $this->assertDoesNotMatchRegularExpression(
                '/mongodb|MONGODB_/i',
                file_get_contents($file->getPathname()),
                $file->getPathname().' accede a la capa de datos; debe consumir la API.'
            );
        }

        $this->assertGreaterThan(0, $checked);
        $this->assertStringNotContainsString('mongo', file_get_contents($frontend.'/package.json'));
    }
}

<?php

require_once dirname(__DIR__, 2) . "/backend/vendor/autoload.php";

class Database {
    private static ?\MongoDB\Client $client = null;
    private static ?string $clientUri = null;

    public function conectar(): \MongoDB\Database
    {
        $uri = getenv("MONGODB_URI") ?: "mongodb://mongo:27017";
        $database = getenv("MONGODB_DATABASE") ?: "ips_almavida";

        if (self::$client === null || self::$clientUri !== $uri) {
            self::$client = new \MongoDB\Client($uri, [], [
                "typeMap" => [
                    "root" => "array",
                    "document" => "array",
                    "array" => "array",
                ],
            ]);
            self::$clientUri = $uri;
        }

        return self::$client->selectDatabase($database);
    }

    public static function objectId(string $id): \MongoDB\BSON\ObjectId
    {
        return new \MongoDB\BSON\ObjectId($id);
    }

    public static function withId(?array $document): ?array
    {
        if ($document === null) {
            return null;
        }

        $document["id"] = (string) $document["_id"];

        return $document;
    }
}
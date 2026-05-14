<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
declare(strict_types=1);

final class FirebaseSync
{
    public function __construct(
        private readonly string $databaseUrl,
        private readonly string $databaseSecret
    ) {}

    public function push(string $path, array $packet): bool
    {
        if ($this->databaseUrl === '' || $this->databaseSecret === '') return false;
        $url = rtrim($this->databaseUrl, '/') . '/' . trim($path, '/') . '.json?auth=' . urlencode($this->databaseSecret);
        $packet['created_at'] = $packet['created_at'] ?? round(microtime(true) * 1000);

        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
            CURLOPT_POSTFIELDS => json_encode($packet, JSON_UNESCAPED_UNICODE),
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 5,
        ]);
        curl_exec($ch);
        $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        return $status >= 200 && $status < 300;
    }

    public static function fromEnv(): self
    {
        return new self(getenv('FIREBASE_DATABASE_URL') ?: '', getenv('FIREBASE_DATABASE_SECRET') ?: '');
    }
}

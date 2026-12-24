<?php

namespace App\Services;

/**
 * Lightweight, memory-safe video duration detector for MP4/MOV/M4V (mvhd box)
 * and WebM (EBML Segment Info) containers. Uses ffprobe if installed.
 */
class VideoDurationService
{
    public const MAX_DURATION_SECONDS = 15.0;
    public const DURATION_TOLERANCE_SECONDS = 0.5;

    /**
     * Returns duration in seconds, or null if the container lacks readable duration metadata.
     */
    public function getDurationSeconds(string $absolutePath): ?float
    {
        if (! is_file($absolutePath) || ! is_readable($absolutePath)) {
            return null;
        }

        $ffprobe = $this->detectViaFfprobe($absolutePath);
        if ($ffprobe !== null) {
            return $ffprobe;
        }

        $mp4 = $this->parseMp4MvhdDuration($absolutePath);
        if ($mp4 !== null) {
            return $mp4;
        }

        return $this->parseWebmDuration($absolutePath);
    }

    public function exceedsLimit(?float $duration): bool
    {
        if ($duration === null) {
            return false;
        }

        return $duration > (self::MAX_DURATION_SECONDS + self::DURATION_TOLERANCE_SECONDS);
    }

    private function detectViaFfprobe(string $path): ?float
    {
        if (! function_exists('shell_exec')) {
            return null;
        }

        $cmd = 'ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 '.escapeshellarg($path).' 2>&1';
        $out = @shell_exec($cmd);
        if ($out !== null && is_numeric(trim($out))) {
            $val = (float) trim($out);

            return $val > 0 ? round($val, 2) : null;
        }

        return null;
    }

    /**
     * Streams MP4/MOV box headers via fseek (never loads the full file into memory)
     * and extracts timescale + duration from moov -> mvhd (v0 or v1).
     */
    private function parseMp4MvhdDuration(string $path): ?float
    {
        $fp = @fopen($path, 'rb');
        if (! $fp) {
            return null;
        }

        try {
            $fileSize = filesize($path);
            if ($fileSize === false || $fileSize < 16) {
                return null;
            }

            return $this->scanBoxesForMvhd($fp, 0, $fileSize, 0);
        } finally {
            fclose($fp);
        }
    }

    /**
     * @param  resource  $fp
     */
    private function scanBoxesForMvhd($fp, int $start, int $end, int $depth): ?float
    {
        if ($depth > 4) {
            return null;
        }

        $pos = $start;
        while ($pos + 8 <= $end) {
            fseek($fp, $pos);
            $header = fread($fp, 8);
            if ($header === false || strlen($header) < 8) {
                break;
            }

            $size = unpack('N', substr($header, 0, 4))[1];
            $type = substr($header, 4, 4);
            $headerLen = 8;

            if ($size === 1) {
                $ext = fread($fp, 8);
                if ($ext === false || strlen($ext) < 8) {
                    break;
                }
                $sizeArr = unpack('J', $ext);
                $size = (int) $sizeArr[1];
                $headerLen = 16;
            } elseif ($size === 0) {
                $size = $end - $pos;
            }

            if ($size < $headerLen || $pos + $size > $end + 8) {
                break;
            }

            if ($type === 'moov') {
                $res = $this->scanBoxesForMvhd($fp, $pos + $headerLen, min($pos + $size, $end), $depth + 1);
                if ($res !== null) {
                    return $res;
                }
            } elseif ($type === 'mvhd') {
                fseek($fp, $pos + $headerLen);
                $mvhd = fread($fp, 36);
                if ($mvhd === false || strlen($mvhd) < 20) {
                    return null;
                }
                $version = ord($mvhd[0]);
                if ($version === 0 && strlen($mvhd) >= 20) {
                    $timescale = unpack('N', substr($mvhd, 12, 4))[1];
                    $duration = unpack('N', substr($mvhd, 16, 4))[1];

                    return $timescale > 0 ? round($duration / $timescale, 2) : null;
                }
                if ($version === 1 && strlen($mvhd) >= 32) {
                    $timescale = unpack('N', substr($mvhd, 20, 4))[1];
                    $duration = unpack('J', substr($mvhd, 24, 8))[1];

                    return $timescale > 0 ? round($duration / $timescale, 2) : null;
                }

                return null;
            }

            $pos += $size;
        }

        return null;
    }

    /**
     * Reads first 512 KB of WebM to parse EBML TimecodeScale (0x2AD7B1) and Duration (0x4489).
     */
    private function parseWebmDuration(string $path): ?float
    {
        $fp = @fopen($path, 'rb');
        if (! $fp) {
            return null;
        }
        $data = fread($fp, 524288);
        fclose($fp);

        if ($data === false || strlen($data) < 32) {
            return null;
        }
        // Check EBML signature
        if (substr($data, 0, 4) !== "\x1A\x45\xDF\xA3") {
            return null;
        }

        // Default Matroska TimecodeScale is 1,000,000 ns (1 ms)
        $timecodeScale = 1000000;
        $tsPos = strpos($data, "\x2A\xD7\xB1");
        if ($tsPos !== false && isset($data[$tsPos + 3])) {
            $len = ord($data[$tsPos + 3]) & 0x7F;
            if ($len >= 1 && $len <= 8 && strlen($data) >= $tsPos + 4 + $len) {
                $raw = substr($data, $tsPos + 4, $len);
                $val = 0;
                for ($i = 0; $i < $len; $i++) {
                    $val = ($val << 8) | ord($raw[$i]);
                }
                if ($val > 0) {
                    $timecodeScale = $val;
                }
            }
        }

        // Duration element 0x4489 (float32 size 0x84 or float64 size 0x88)
        $durPos = strpos($data, "\x44\x89");
        if ($durPos === false || ! isset($data[$durPos + 2])) {
            return null;
        }
        $sizeByte = ord($data[$durPos + 2]);
        $floatLen = $sizeByte & 0x7F;
        if ($floatLen === 4 && strlen($data) >= $durPos + 7) {
            $arr = unpack('G', substr($data, $durPos + 3, 4));
            $durUnits = (float) $arr[1];
        } elseif ($floatLen === 8 && strlen($data) >= $durPos + 11) {
            $arr = unpack('E', substr($data, $durPos + 3, 8));
            $durUnits = (float) $arr[1];
        } else {
            return null;
        }

        $seconds = ($durUnits * $timecodeScale) / 1e9;

        return $seconds > 0 && is_finite($seconds) ? round($seconds, 2) : null;
    }
}

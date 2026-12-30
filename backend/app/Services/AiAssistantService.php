<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Configurable AI provider abstraction for Tamil speech-to-text, vision analysis,
 * and structured spare-part extraction.
 *
 * SAFETY: Never fabricates AI analysis or unreadable numbers when no API key is configured.
 */
class AiAssistantService
{
    public function status(): array
    {
        $provider = strtolower((string) config('vrepair_ai.provider', 'none'));
        $apiKey = (string) config('vrepair_ai.api_key', '');
        $configured = in_array($provider, ['openai', 'gemini'], true) && trim($apiKey) !== '';

        return [
            'configured' => $configured,
            'provider' => $configured ? $provider : 'none',
            'stt_available' => $configured,
            'vision_available' => $configured,
            'max_audio_upload_mb' => (int) config('vrepair_ai.max_audio_upload_mb', 25),
            'notice_ta' => $configured
                ? 'AI குரல் மற்றும் பட பகுப்பாய்வு தயாராக உள்ளது.'
                : 'AI சேவை இன்னும் இணைக்கப்படவில்லை. நீங்கள் குரல் பதிவு, படங்கள் மற்றும் விவரங்களை நேரடியாக அனுப்பலாம்; Super Admin சரிபார்ப்பார்கள்.',
            'notice_en' => $configured
                ? 'AI voice and image analysis is ready.'
                : 'External AI provider is not configured yet. Voice recordings, images, and text can still be submitted directly for Super Admin review.',
        ];
    }

    /**
     * Transcribe uploaded voice recording via configured provider.
     */
    public function transcribeAudio(UploadedFile $audio, string $language = 'ta'): array
    {
        $status = $this->status();
        if (! $status['configured']) {
            return [
                'configured' => false,
                'provider' => 'none',
                'transcript' => null,
                'message_ta' => $status['notice_ta'],
                'message_en' => $status['notice_en'],
            ];
        }

        $timeout = (int) config('vrepair_ai.timeout_seconds', 30);
        $apiKey = (string) config('vrepair_ai.api_key');

        try {
            if ($status['provider'] === 'openai') {
                $baseUrl = rtrim((string) (config('vrepair_ai.base_url') ?: 'https://api.openai.com/v1'), '/');
                $response = Http::withToken($apiKey)
                    ->timeout($timeout)
                    ->attach('file', file_get_contents($audio->getRealPath()), $audio->getClientOriginalName())
                    ->post("{$baseUrl}/audio/transcriptions", [
                        'model' => config('vrepair_ai.stt_model', 'whisper-1'),
                        'language' => $language === 'en' ? 'en' : 'ta',
                    ]);

                if ($response->successful()) {
                    $text = trim((string) ($response->json('text') ?? ''));

                    return [
                        'configured' => true,
                        'provider' => 'openai',
                        'transcript' => $text !== '' ? $text : null,
                        'message_ta' => $text !== '' ? 'குரல் பதிவு எழுத்தாக மாற்றப்பட்டது.' : 'குரல் தெளிவாக கேட்கவில்லை. மீண்டும் பதிவு செய்யவும்.',
                        'message_en' => $text !== '' ? 'Voice recording transcribed.' : 'Audio was unclear. Please record again.',
                    ];
                }
            } elseif ($status['provider'] === 'gemini') {
                $baseUrl = rtrim((string) (config('vrepair_ai.base_url') ?: 'https://generativelanguage.googleapis.com/v1beta'), '/');
                $model = (string) (config('vrepair_ai.model') ?: 'gemini-1.5-flash');
                $b64 = base64_encode((string) file_get_contents($audio->getRealPath()));
                $mime = $audio->getMimeType() ?: 'audio/webm';

                $response = Http::timeout($timeout)
                    ->post("{$baseUrl}/models/{$model}:generateContent?key={$apiKey}", [
                        'contents' => [[
                            'parts' => [
                                ['text' => 'Transcribe this spoken appliance technician audio accurately in '.($language === 'en' ? 'English' : 'Tamil (keep English technical terms as spoken)').'. Return plain transcript text only.'],
                                ['inline_data' => ['mime_type' => $mime, 'data' => $b64]],
                            ],
                        ]],
                    ]);

                if ($response->successful()) {
                    $text = trim((string) data_get($response->json(), 'candidates.0.content.parts.0.text', ''));

                    return [
                        'configured' => true,
                        'provider' => 'gemini',
                        'transcript' => $text !== '' ? $text : null,
                        'message_ta' => $text !== '' ? 'குரல் பதிவு எழுத்தாக மாற்றப்பட்டது.' : 'குரல் தெளிவாக கேட்கவில்லை. மீண்டும் பதிவு செய்யவும்.',
                        'message_en' => $text !== '' ? 'Voice recording transcribed.' : 'Audio was unclear. Please record again.',
                    ];
                }
            }

            Log::warning('VRepair AI STT returned non-success', ['provider' => $status['provider']]);

            return [
                'configured' => true,
                'provider' => $status['provider'],
                'transcript' => null,
                'message_ta' => 'குரல் மாற்றம் தோல்வியடைந்தது. மீண்டும் முயற்சிக்கவும் அல்லது தட்டச்சு செய்யவும்.',
                'message_en' => 'Transcription failed. Please retry or type manually.',
            ];
        } catch (\Throwable $e) {
            Log::warning('VRepair AI STT error', ['provider' => $status['provider'], 'error' => $e->getMessage()]);

            return [
                'configured' => true,
                'provider' => $status['provider'],
                'transcript' => null,
                'message_ta' => 'குரல் சேவையில் பிழை. மீண்டும் பதிவு செய்யவும்.',
                'message_en' => 'Voice service error. Please retry.',
            ];
        }
    }

    /**
     * Analyse part images + technician text to extract structured suggestions safely.
     * Enforces anti-hallucination & measurement-safety instructions.
     *
     * @param  array<int, UploadedFile>  $images
     */
    public function analyzePartRequest(array $images, string $text, string $language = 'ta'): array
    {
        $status = $this->status();
        $localExtract = trim($text) !== '' ? $this->extractFromTranscript($text) : null;

        if (! $status['configured']) {
            $hasFields = is_array($localExtract) && (
                ! empty($localExtract['part_name']) ||
                ! empty($localExtract['brand']) ||
                ! empty($localExtract['appliance_category'])
            );

            return [
                'configured' => false,
                'provider' => 'none',
                'parsed_source' => $hasFields ? 'transcript_parser' : 'none',
                'extraction' => $hasFields ? $localExtract : null,
                'summary_line' => $hasFields ? $this->formatSummaryLine($localExtract) : null,
                'follow_up_ta' => $this->buildFollowUpQuestion($localExtract ?? [], 'ta', count($images) > 0),
                'follow_up_en' => $this->buildFollowUpQuestion($localExtract ?? [], 'en', count($images) > 0),
                'message_ta' => $hasFields
                    ? 'பேச்சிலிருந்து விவரங்கள் பிரித்தெடுக்கப்பட்டன. அனுப்பும் முன் சரிபார்க்கவும் (AI சேவை இணைக்கப்படவில்லை).'
                    : $status['notice_ta'],
                'message_en' => $hasFields
                    ? 'Details extracted from your transcript. Please review before submitting (external AI image analysis not configured).'
                    : $status['notice_en'],
            ];
        }

        $systemPrompt = 'You assist appliance repair technicians requesting spare parts (AC, Refrigerator, Washing Machine). '
            .'Extract ONLY clearly visible or explicitly stated values into strict JSON with keys: '
            .'appliance_category, brand, model_number, part_name, part_number, quantity (integer or null), '
            .'visible_details, estimated_dimensions (null unless ruler/scale clearly visible), '
            .'dimension_warning (boolean), image_blurry (boolean), confidence ("high"|"medium"|"low"), '
            .'notes, follow_up_question_ta, follow_up_question_en. '
            .'NEVER invent unreadable numbers. NEVER claim an exact physical length from a photo without a clear ruler/reference scale.';

        $timeout = (int) config('vrepair_ai.timeout_seconds', 30);
        $apiKey = (string) config('vrepair_ai.api_key');

        try {
            $jsonText = '';
            if ($status['provider'] === 'openai') {
                $baseUrl = rtrim((string) (config('vrepair_ai.base_url') ?: 'https://api.openai.com/v1'), '/');
                $content = [['type' => 'text', 'text' => "Technician message: {$text}"]];
                foreach ($images as $img) {
                    $mime = $img->getMimeType() ?: 'image/jpeg';
                    $b64 = base64_encode((string) file_get_contents($img->getRealPath()));
                    $content[] = ['type' => 'image_url', 'image_url' => ['url' => "data:{$mime};base64,{$b64}"]];
                }

                $response = Http::withToken($apiKey)->timeout($timeout)->post("{$baseUrl}/chat/completions", [
                    'model' => config('vrepair_ai.model', 'gpt-4o-mini'),
                    'response_format' => ['type' => 'json_object'],
                    'messages' => [
                        ['role' => 'system', 'content' => $systemPrompt],
                        ['role' => 'user', 'content' => $content],
                    ],
                ]);
                if ($response->successful()) {
                    $jsonText = (string) data_get($response->json(), 'choices.0.message.content', '');
                }
            } elseif ($status['provider'] === 'gemini') {
                $baseUrl = rtrim((string) (config('vrepair_ai.base_url') ?: 'https://generativelanguage.googleapis.com/v1beta'), '/');
                $model = (string) (config('vrepair_ai.model') ?: 'gemini-1.5-flash');
                $parts = [['text' => $systemPrompt."\n\nTechnician message: {$text}\nReturn JSON only."]];
                foreach ($images as $img) {
                    $parts[] = [
                        'inline_data' => [
                            'mime_type' => $img->getMimeType() ?: 'image/jpeg',
                            'data' => base64_encode((string) file_get_contents($img->getRealPath())),
                        ],
                    ];
                }
                $response = Http::timeout($timeout)->post("{$baseUrl}/models/{$model}:generateContent?key={$apiKey}", [
                    'contents' => [['parts' => $parts]],
                ]);
                if ($response->successful()) {
                    $raw = (string) data_get($response->json(), 'candidates.0.content.parts.0.text', '');
                    $jsonText = trim(preg_replace('/^```(?:json)?|```$/m', '', $raw) ?? '');
                }
            }

            $parsed = json_decode($jsonText, true);
            if (! is_array($parsed)) {
                return [
                    'configured' => true,
                    'provider' => $status['provider'],
                    'extraction' => null,
                    'follow_up_ta' => 'படம் மற்றும் விவரங்கள் சேமிக்கப்பட்டுள்ளன. தயவுசெய்து model அல்லது part பெயரை சரிபார்க்கவும்.',
                    'follow_up_en' => 'Images and details saved. Please review the model or part name.',
                    'message_ta' => 'AI பகுப்பாய்வு முழுமையடையவில்லை. கைமுறையாக திருத்தி அனுப்பலாம்.',
                    'message_en' => 'AI analysis was incomplete. You can review and submit manually.',
                ];
            }

            $extraction = [
                'appliance_category' => $parsed['appliance_category'] ?? ($localExtract['appliance_category'] ?? null),
                'brand' => $parsed['brand'] ?? ($localExtract['brand'] ?? null),
                'model_number' => $parsed['model_number'] ?? ($localExtract['model_number'] ?? null),
                'part_name' => $parsed['part_name'] ?? ($localExtract['part_name'] ?? null),
                'part_number' => $parsed['part_number'] ?? null,
                'quantity' => isset($parsed['quantity']) && is_numeric($parsed['quantity']) ? max(1, (int) $parsed['quantity']) : ($localExtract['quantity'] ?? 1),
                'visible_details' => $parsed['visible_details'] ?? null,
                'estimated_dimensions' => $parsed['estimated_dimensions'] ?? null,
                'dimension_warning' => (bool) ($parsed['dimension_warning'] ?? false),
                'image_blurry' => (bool) ($parsed['image_blurry'] ?? false),
                'confidence' => in_array($parsed['confidence'] ?? '', ['high', 'medium', 'low'], true) ? $parsed['confidence'] : 'low',
                'notes' => $parsed['notes'] ?? null,
                'is_ai_suggestion' => true,
                'parsed_source' => $status['provider'],
            ];

            return [
                'configured' => true,
                'provider' => $status['provider'],
                'parsed_source' => $status['provider'],
                'extraction' => $extraction,
                'summary_line' => $this->formatSummaryLine($extraction),
                'follow_up_ta' => (string) ($parsed['follow_up_question_ta'] ?? $this->buildFollowUpQuestion($extraction, 'ta', count($images) > 0)),
                'follow_up_en' => (string) ($parsed['follow_up_question_en'] ?? $this->buildFollowUpQuestion($extraction, 'en', count($images) > 0)),
                'message_ta' => 'AI பரிந்துரை தயாராக உள்ளது. அனுப்பும் முன் சரிபார்க்கவும்.',
                'message_en' => 'AI suggestion ready. Please confirm before submitting.',
            ];
        } catch (\Throwable $e) {
            Log::warning('VRepair AI vision error', ['provider' => $status['provider'], 'error' => $e->getMessage()]);

            return [
                'configured' => true,
                'provider' => $status['provider'],
                'parsed_source' => $localExtract ? 'transcript_parser' : 'none',
                'extraction' => $localExtract,
                'summary_line' => $localExtract ? $this->formatSummaryLine($localExtract) : null,
                'follow_up_ta' => 'படங்களைச் சேர்த்து நீங்கள் நேரடியாக Request அனுப்பலாம்.',
                'follow_up_en' => 'You can submit your images and request directly.',
                'message_ta' => 'AI சேவையில் பிழை. உங்கள் படங்கள் பாதுகாப்பாக உள்ளன.',
                'message_en' => 'AI service error. Your uploaded images are preserved.',
            ];
        }
    }

    /**
     * Deterministic extraction of ONLY explicitly spoken Tamil/English terms.
     * Never invents model numbers, part numbers, or physical dimensions.
     * Never confuses decimal dimensions (e.g., "23.5 inch") or timestamps with quantity.
     */
    public function extractFromTranscript(string $text): array
    {
        $clean = trim($text);
        $lower = mb_strtolower($clean, 'UTF-8');

        // 1. Strip measurement/dimension expressions & decimal numbers BEFORE quantity parsing
        // Prevents bugs like "23.5 inch ... 2 quantity" extracting 23 instead of 2!
        $qtySource = (string) preg_replace(
            '/\d+\.\d+(?:\s*(?:inch(?:es)?|in|இன்ச்|இன்செஸ்ட்|இன்சஸ்|cm|mm|ft|ton|hp|volt|watt|hz|kg|ltr))?/iu',
            ' ',
            $lower
        );
        $qtySource = (string) preg_replace(
            '/\d+\s*(?:inch(?:es)?|இன்ச்|இன்செஸ்ட்|இன்சஸ்|cm|செ\.மீ|mm|மி\.மீ|ft|feet|அடி|meter|மீட்டர்|ton|டன்|hp|volt|வோல்ட்|watt|வாட்|amp|hz|rpm|psi|bar|kg|கிலோ|gm|gram|ltr|litre|liter|லிட்டர்)/iu',
            ' ',
            $qtySource
        );
        // Also strip timestamps like 12:30 or 0:05
        $qtySource = (string) preg_replace('/\b\d{1,2}:\d{2}\b/u', ' ', $qtySource);

        // 2. Appliance category (Tamil, Thanglish, English)
        $appliance = null;
        if (preg_match('/(washing\s*machine|washin\w*\s*mach\w*|washer|வாஷிங்\s*மெஷின்|வாசிங்\s*மெஷின்|வாஷிங்|வாசிங்)/iu', $lower)) {
            $appliance = 'Washing Machine';
        } elseif (preg_match('/(\bac\b|a\.c\.?|air\s*conditioner|split\s*ac|window\s*ac|ஏசி|ஏ\.சி|ஏர்\s*கண்டிஷனர்)/iu', $lower)) {
            $appliance = 'Air Conditioner';
        } elseif (preg_match('/(fridge|frij|refrigerator|ஃபிரிட்ஜ்|பிரிட்ஜ்|குளிர்சாதன)/iu', $lower)) {
            $appliance = 'Refrigerator';
        }

        // 3. Brand (handles Tamil transliterations & dots)
        $brandMap = [
            'lg' => 'LG',
            'எல்.ஜி' => 'LG',
            'எல்ஜி' => 'LG',
            'samsung' => 'Samsung',
            'சாம்சங்' => 'Samsung',
            'whirlpool' => 'Whirlpool',
            'வேர்ல்பூல்' => 'Whirlpool',
            'bosch' => 'Bosch',
            'பாஷ்' => 'Bosch',
            'ifb' => 'IFB',
            'ஐஎஃப்பி' => 'IFB',
            'voltas' => 'Voltas',
            'வோல்டாஸ்' => 'Voltas',
            'daikin' => 'Daikin',
            'டைகின்' => 'Daikin',
            'blue star' => 'Blue Star',
            'carrier' => 'Carrier',
            'hitachi' => 'Hitachi',
            'panasonic' => 'Panasonic',
            'haier' => 'Haier',
            'godrej' => 'Godrej',
            'lloyd' => 'Lloyd',
            'o general' => 'O General',
            'midea' => 'Midea',
            'onida' => 'Onida',
            'siemens' => 'Siemens',
            'kelvinator' => 'Kelvinator',
            'videocon' => 'Videocon',
            'sharp' => 'Sharp',
        ];
        $brand = null;
        foreach ($brandMap as $needle => $label) {
            if (mb_strpos($lower, $needle) !== false) {
                $brand = $label;
                break;
            }
        }

        // 4. Common spare parts (Tamil, Thanglish & STT spelling variants)
        $partPatterns = [
            'drain\s*pump|dreyn\s*pump|drain\s*pamp|டிரெயின்\s*பம்ப்|ட்ரெயின்\s*பம்ப்|டிரைன்\s*பம்ப்' => 'Drain Pump',
            'inlet\s*(?:water\s*)?valve|இன்லெட்\s*வால்வ்' => 'Inlet Water Valve',
            'door\s*lock(?:\s*switch)?|டோர்\s*லாக்' => 'Door Lock Switch',
            'drive\s*belt|டிரைவ்\s*பெல்ட்' => 'Drive Belt',
            'suspension\s*rod(?:\s*set)?' => 'Suspension Rod Set',
            'pcb\s*board|control\s*board|\bpcb\b|பிசிபி' => 'PCB Board',
            '[ck]omp(?:r?e|o|a)?s{1,2}[eo]r|kampres[ao]r|கம்ப்ரஸர்|கம்ப்ரசர்|கம்பிரசர்|கம்போசர்|கம்பர்சர்|கம்ப்ரெஸர்|கம்பிரஸர்' => 'Compressor',
            'fan\s*motor|ஃபேன்\s*மோட்டார்|மோட்டார்' => 'Fan Motor',
            'capacitor|kapp?acit[eo]r|கப்பாசிட்டர்|கெப்பாசிட்டர்' => 'Capacitor',
            'thermostat|தெர்மோஸ்டாட்' => 'Thermostat',
            'temperature\s*sensor|defrost\s*sensor|sensor|சென்சார்' => 'Sensor',
            'relay|ரிலே' => 'Relay',
            'heater|ஹீட்டர்' => 'Heater',
            'timer|டைமர்' => 'Timer',
            'gasket|door\s*seal|rubber\s*seal|கேஸ்கெட்' => 'Door Gasket',
            'gear\s*box|gearbox|கியர்பாக்ஸ்' => 'Gearbox',
            'clutch|கிளட்ச்' => 'Clutch',
            'bearing|பேரிங்' => 'Bearing',
            'cooling\s*coil|evaporator\s*coil|condenser\s*coil|coil|காயில்' => 'Coil',
            'valve|வால்வ்' => 'Valve',
            'pump|பம்ப்' => 'Pump',
            'belt|பெல்ட்' => 'Belt',
            'switch|சுவிட்ச்' => 'Switch',
            'filter|ஃபில்டர்' => 'Filter',
        ];
        $partName = null;
        foreach ($partPatterns as $regex => $label) {
            if (preg_match('/('.$regex.')/iu', $lower)) {
                $partName = $label;
                break;
            }
        }

        // Combine AC + Compressor => "AC Compressor" (per VRepair naming convention)
        if ($partName === 'Compressor' && $appliance === 'Air Conditioner') {
            $partName = 'AC Compressor';
        } elseif ($partName === 'Drain Pump' && $appliance === null) {
            $appliance = 'Washing Machine';
        }

        // 5. Model number: NEVER invent when user says unknown
        $modelUnknown = (bool) preg_match('/(மாடல்.*தெரிய|model.*(?:தெரிய|unknown|not sure|don.?t know|no idea))/iu', $lower);
        $modelNumber = null;
        if (! $modelUnknown && preg_match('/(?:model(?:\s*(?:no|number))?|மாடல்(?:\s*நம்பர்)?)\s*[:\-]?\s*([a-z0-9][a-z0-9\-]{3,20})/iu', $clean, $m)) {
            $candidate = strtoupper(trim($m[1]));
            if (! in_array($candidate, ['NUMBER', 'UNKNOWN', 'THERIYALA', 'THERIYAVILLAI'], true)) {
                $modelNumber = $candidate;
            }
        }

        // 6. Strict Quantity Extraction — Tamil, Thanglish & English (NEVER guess from dimensions/decimals!)
        $wordMap = [
            'ஒன்று' => 1, 'ஒண்ணு' => 1, 'ஒன்னு' => 1, 'ஒரு' => 1, 'one' => 1, 'onnu' => 1, 'onru' => 1, 'ondru' => 1, 'oru' => 1,
            'இரண்டு' => 2, 'ரெண்டு' => 2, 'இரெண்டு' => 2, 'two' => 2, 'rendu' => 2, 'irandu' => 2, 'erandu' => 2,
            'மூன்று' => 3, 'மூணு' => 3, 'three' => 3, 'moonu' => 3, 'moondru' => 3, 'munu' => 3,
            'நான்கு' => 4, 'நாலு' => 4, 'four' => 4, 'naalu' => 4, 'nalu' => 4, 'naangu' => 4,
            'ஐந்து' => 5, 'அஞ்சு' => 5, 'five' => 5, 'anju' => 5, 'ainthu' => 5, 'aindhu' => 5,
            'ஆறு' => 6, 'six' => 6, 'aaru' => 6, 'aru' => 6,
            'ஏழு' => 7, 'seven' => 7, 'ezhu' => 7, 'elu' => 7,
            'எட்டு' => 8, 'eight' => 8, 'ettu' => 8,
            'ஒன்பது' => 9, 'nine' => 9, 'ombathu' => 9, 'onbadhu' => 9, 'onpathu' => 9,
            'பத்து' => 10, 'ten' => 10, 'paththu' => 10, 'pathu' => 10,
        ];
        $wordRegex = implode('|', array_map(fn ($w) => preg_quote($w, '/'), array_keys($wordMap)));
        $qtyKeywords = 'quantity|qty|குவான்டிட்டி|குவாண்டிட்டி|குவான்ட்டி|குவான்டடி|எண்ணிக்கை|கவுண்ட்|count';
        $qtyUnits = 'nos?|pcs?|pieces?|qty|units?|quantity|குவான்டிட்டி|குவாண்டிட்டி|எண்ணம்|எண்ணிக்கை|வேண்டும்|வேணும்|venum|vendum|thevai|பீஸ்|பீசஸ்';

        $quantity = null;
        $qtyConfidence = 'low';

        // Priority 1: Explicit keyword BEFORE digit or number word (e.g., "குவாண்டிட்டி இரண்டு", "qty 2")
        if (preg_match('/(?:'.$qtyKeywords.')\s*[:\-]?\s*(\d{1,3}|'.$wordRegex.')\b/iu', $qtySource, $km)) {
            $tok = mb_strtolower(trim($km[1]), 'UTF-8');
            if (ctype_digit($tok)) {
                $n = (int) $tok;
                if ($n >= 1 && $n <= 500) {
                    $quantity = $n;
                    $qtyConfidence = 'high';
                }
            } elseif (isset($wordMap[$tok])) {
                $quantity = $wordMap[$tok];
                $qtyConfidence = 'high';
            }
        }

        // Priority 2: Digit immediately BEFORE explicit unit/intent word (e.g., "2 குவான்டிட்டி", "2 வேண்டும்", "3 pcs")
        if ($quantity === null && preg_match('/(?<!\d)(\d{1,3})\s*(?:'.$qtyUnits.')/iu', $qtySource, $um)) {
            $n = (int) $um[1];
            if ($n >= 1 && $n <= 500 && ($modelNumber === null || ! str_contains($modelNumber, $um[1]))) {
                $quantity = $n;
                $qtyConfidence = 'high';
            }
        }

        // Priority 3: Tamil/English number word BEFORE/NEAR intent word (e.g., "இரண்டு வேண்டும்", "ஒன்று வேண்டும்")
        if ($quantity === null && preg_match('/(?:^|\s)('.$wordRegex.')(?=\s|$|[.,])/iu', $qtySource, $wm)) {
            $tok = mb_strtolower(trim($wm[1]), 'UTF-8');
            if (isset($wordMap[$tok])) {
                $quantity = $wordMap[$tok];
                $qtyConfidence = 'medium';
            }
        }

        // Extract explicit spoken dimensions/sizes (only when explicitly mentioned — never invented from photos)
        $extractedDimensions = null;
        if (preg_match_all('/(\d+(?:\.\d+)?\s*(?:inch(?:es)?|in|இன்ச்|இன்செஸ்ட்|இன்சஸ்|cm|செ\.மீ|mm|மி\.மீ|ft|feet|ton|hp|volt|watt|hz|kg|ltr))/iu', $clean, $dm)) {
            $extractedDimensions = implode(', ', array_unique(array_map('trim', $dm[1])));
        }

        // Overall confidence
        $confidence = ($partName && $brand && $quantity !== null)
            ? ($qtyConfidence === 'high' ? 'high' : 'medium')
            : ($partName || $brand ? 'medium' : 'low');

        return [
            'appliance_category' => $appliance,
            'brand' => $brand,
            'model_number' => $modelNumber,
            'model_unknown' => $modelUnknown,
            'part_name' => $partName,
            'part_number' => null,
            'quantity' => $quantity,
            'qty_confidence' => $qtyConfidence,
            'needs_clarification' => $partName === null || $quantity === null,
            'visible_details' => null,
            'estimated_dimensions' => $extractedDimensions,
            'extracted_dimensions' => $extractedDimensions,
            'dimension_warning' => $extractedDimensions !== null,
            'image_blurry' => false,
            'confidence' => $confidence,
            'notes' => $clean,
            'is_ai_suggestion' => false,
            'parsed_source' => 'transcript_parser',
        ];
    }

    public function formatSummaryLine(array $draft): string
    {
        $parts = [];
        if (! empty($draft['brand'])) {
            $parts[] = (string) $draft['brand'];
        }
        if (! empty($draft['part_name'])) {
            $parts[] = (string) $draft['part_name'];
        } elseif (! empty($draft['appliance_category'])) {
            $parts[] = (string) $draft['appliance_category'];
        }
        if (! empty($draft['quantity'])) {
            $parts[] = 'Qty: '.$draft['quantity'];
        }

        return implode(' – ', $parts);
    }

    public function buildFollowUpQuestion(array $draft, string $language = 'ta', bool $hasImages = false): string
    {
        if ($language === 'en') {
            if (empty($draft['part_name'])) {
                return 'Which spare part do you need? Speak the part name or upload a clear photo.';
            }
            if (empty($draft['brand'])) {
                return 'Got it: '.$draft['part_name'].'. Which brand is the appliance?';
            }
            if (empty($draft['quantity'])) {
                return 'Okay, '.$draft['brand'].' '.$draft['part_name'].'. How many do you need?';
            }
            if (! $hasImages) {
                return 'Got it! Can you upload a clear photo of the old part (you can add multiple images)?';
            }

            return 'Images received! Should I submit the request with these details?';
        }

        if (empty($draft['part_name'])) {
            return 'எந்த spare part வேண்டும்? பெயர் சொல்லுங்கள் அல்லது பழைய part படம் அனுப்புங்கள்.';
        }
        if (empty($draft['brand'])) {
            return 'சரி, '.$draft['part_name'].'. இது எந்த brand machine?';
        }
        if (empty($draft['quantity'])) {
            return 'சரி. '.$draft['brand'].' '.$draft['part_name'].'. எத்தனை வேண்டும்?';
        }
        if (! $hasImages) {
            return 'சரி. அந்த பழைய part போட்டோ அனுப்ப முடியுமா? (பல படங்கள் சேர்க்கலாம்)';
        }

        return 'படங்கள் கிடைத்துவிட்டன. இந்த விவரங்களுடன் request submit செய்யட்டுமா?';
    }
}

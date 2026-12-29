const BLOCKED_WORDS = [
    'kontol',
    'memek',
    'pepek',
    'tempik',
    'pukimak',
    'pukimay',
    'ngentot',
    'entot',
    'jembut',
    'tetek',
    'tete',
    'tai',
    'kenthu',
    'silit',
    'peler',
    'tusbol',
    'coli',
    'sange',
    'ngocok',
    'bokep',
    'b0kep',
    'bkp',
    'fuck',
    'fucking',
    'shit',
    'bitch',
    'asshole',
    'dick',
    'pussy',
    'cock',
    'cocksucker',
    'motherfucker',
    'bastard',
    'whore',
    'slut',
    'penis',
    'vagina',
    'clitoris',
    'testicle',
    'scrotum',
    'labia',
    'vulva',
    'womb',
    'uterus',
    'semen',
    'sperm',
    'ejaculate',
    'ejaculation',
    'masturbate',
    'masturbation',
    'copulate',
    'copulation',
    'fornicate',
    'fornication',
    'bestiality',
    'incest',
    'pedophile',
    'porn',
    'porno',
    'pornography',
    'pornographic',
    'nude',
    'nudity',
    'naked',
    'erotic',
    'obscene',
    'obscenity',
    'prostitute',
    'prostitution',
    'orgasm',
    'orgy',
    'blowjob',
    'blow job',
    'handjob',
    'hand job',
    'rimjob',
    'rim job',
    'anal',
    'anus',
    'buttplug',
    'dildo',
    'vibrator',
    'bdsm',
    'bondage',
    'fetish',
    'kink',
    'kinky',
    'dominatrix',
    'genital',
    'genitals',
    'rectum',
    'urethra',
    'breast',
];

const blockedPattern = new RegExp(
    `\\b(${BLOCKED_WORDS.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`,
    'i',
);

export const MAX_CHAT_HISTORY = 12;
export const MAX_CHAT_MESSAGE_LENGTH = 1000;

export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

export function containsBlocked(text: string): boolean {
    return blockedPattern.test(text);
}

export function parseChatMessages(
    input: unknown,
): { ok: true; messages: ChatMessage[] } | { ok: false; error: string } {
    if (!Array.isArray(input) || input.length === 0) {
        return { ok: false, error: 'Messages must be a non-empty array.' };
    }

    const sanitized: ChatMessage[] = [];
    for (const item of input) {
        if (!item || typeof item !== 'object') {
            return { ok: false, error: 'Each message must be an object.' };
        }
        const { role, content } = item as { role?: unknown; content?: unknown };
        if (role !== 'user' && role !== 'assistant') {
            return { ok: false, error: 'Message role must be user or assistant.' };
        }
        if (typeof content !== 'string') {
            return { ok: false, error: 'Message content must be a string.' };
        }
        const trimmed = content.trim();
        if (!trimmed) continue;
        if (trimmed.length > MAX_CHAT_MESSAGE_LENGTH) {
            return {
                ok: false,
                error: `Message exceeds ${MAX_CHAT_MESSAGE_LENGTH} characters.`,
            };
        }
        sanitized.push({ role, content: trimmed });
    }

    const recent = sanitized.slice(-MAX_CHAT_HISTORY);
    if (!recent.some((m) => m.role === 'user')) {
        return { ok: false, error: 'At least one user message is required.' };
    }

    return { ok: true, messages: recent };
}

'use client';

import {
    createContext,
    useContext,
    useEffect,
    useSyncExternalStore,
    type ReactNode,
} from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
    theme: Theme;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
    theme: 'light',
    toggleTheme: () => {},
});

const listeners = new Set<() => void>();

function readClientTheme(): Theme {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
}

function subscribeTheme(onStoreChange: () => void): () => void {
    listeners.add(onStoreChange);
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onExternal = () => onStoreChange();
    mq.addEventListener('change', onExternal);
    window.addEventListener('storage', onExternal);
    return () => {
        listeners.delete(onStoreChange);
        mq.removeEventListener('change', onExternal);
        window.removeEventListener('storage', onExternal);
    };
}

export function ThemeProvider({ children }: { children: ReactNode }) {
    const theme = useSyncExternalStore<Theme>(
        subscribeTheme,
        readClientTheme,
        () => 'light',
    );

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        const next: Theme = theme === 'dark' ? 'light' : 'dark';
        localStorage.setItem('theme', next);
        listeners.forEach((fn) => fn());
    };

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export const useTheme = () => useContext(ThemeContext);

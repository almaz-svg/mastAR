import { createContext, useContext } from "react";

export const LangContext = createContext({ lang: "ru", setLang: () => {} });
export const ThemeContext = createContext({ theme: "light", setTheme: () => {} });
export const FavContext = createContext({ favs: [], toggleFav: () => {} });

export function useLang() { return useContext(LangContext); }
export function useTheme() { return useContext(ThemeContext); }
export function useFav() { return useContext(FavContext); }

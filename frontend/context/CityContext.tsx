"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { CITIES_DATA, DEFAULT_CITY, getCityAreas, CityData } from "@/data/cities";
import { cityAPI } from "@/lib/api";

interface CityContextType {
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  cities: CityData[];
  areas: string[];
  refreshCities: () => Promise<CityData[]>;
}

const CityContext = createContext<CityContextType | undefined>(undefined);

const sortCitiesAlphabetically = (list: CityData[]): CityData[] =>
  [...list].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));

export function CityProvider({ children }: { children: React.ReactNode }) {
  const [cities, setCities] = useState<CityData[]>(() => sortCitiesAlphabetically(CITIES_DATA));
  const [selectedCity, setSelectedCityState] = useState<string>(DEFAULT_CITY);

  const refreshCities = useCallback(async (): Promise<CityData[]> => {
    try {
      const res = await cityAPI.getAll();
      if (res?.success && Array.isArray(res.data)) {
        const normalized: CityData[] = sortCitiesAlphabetically(
          res.data.map((c: any) => ({
            id: c.id || String(c.name || "").toLowerCase().replace(/\s+/g, "-"),
            name: c.name,
            district: c.district || c.name,
            popularAreas:
              Array.isArray(c.popularAreas) && c.popularAreas.length > 0
                ? c.popularAreas
                : getCityAreas(c.name),
          }))
        );
        setCities(normalized);
        return normalized;
      }
    } catch {
      // Fallback gracefully to static CITIES_DATA when backend is unreachable
    }
    const fallback: CityData[] = sortCitiesAlphabetically(CITIES_DATA);
    setCities(fallback);
    return fallback;
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      const loaded = await refreshCities();
      if (!active) return;
      try {
        const saved = localStorage.getItem("shimoga_preferred_city");
        const foundSaved = saved
          ? loaded.find(
              (c) => c.name.toLowerCase() === saved.toLowerCase() || c.id === saved.toLowerCase()
            )
          : undefined;
        if (foundSaved) {
          setSelectedCityState(foundSaved.name);
        } else if (loaded.length > 0) {
          const defaultMatch = loaded.find(
            (c) => c.name.toLowerCase() === DEFAULT_CITY.toLowerCase()
          );
          setSelectedCityState(defaultMatch ? defaultMatch.name : loaded[0].name);
        }
      } catch {
        // LocalStorage access failsafe (e.g. incognito/SSR)
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [refreshCities]);

  const setSelectedCity = (cityName: string) => {
    setSelectedCityState(cityName);
    try {
      localStorage.setItem("shimoga_preferred_city", cityName);
    } catch {
      // ignore
    }
  };

  const activeCityObj = cities.find(
    (c) => c.name.toLowerCase() === selectedCity.toLowerCase() || c.id === selectedCity.toLowerCase()
  );
  const areas =
    activeCityObj && activeCityObj.popularAreas.length > 0
      ? activeCityObj.popularAreas
      : getCityAreas(selectedCity);

  return (
    <CityContext.Provider
      value={{
        selectedCity,
        setSelectedCity,
        cities,
        areas,
        refreshCities,
      }}
    >
      {children}
    </CityContext.Provider>
  );
}

export function useCity() {
  const context = useContext(CityContext);
  if (!context) {
    throw new Error("useCity must be used within a CityProvider");
  }
  return context;
}

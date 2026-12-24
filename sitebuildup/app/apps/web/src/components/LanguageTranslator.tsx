// @ts-nocheck
"use client";
import { useState, useEffect } from "react";
import { Globe } from "lucide-react";

export default function LanguageTranslator() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("en-gb");
  const [isTranslating, setIsTranslating] = useState(false);

  const languages = [
    { code: "en-gb", name: "English (UK)", flag: "🇬🇧" },
    { code: "en", name: "English (US)", flag: "🇺🇸" },
    { code: "es", name: "Español", flag: "🇪🇸" },
    { code: "fr", name: "Français", flag: "🇫🇷" },
    { code: "de", name: "Deutsch", flag: "🇩🇪" },
    { code: "it", name: "Italiano", flag: "🇮🇹" },
    { code: "pt", name: "Português", flag: "🇵🇹" },
    { code: "zh", name: "中文", flag: "🇨🇳" },
    { code: "ja", name: "日本語", flag: "🇯🇵" },
    { code: "ko", name: "한국어", flag: "🇰🇷" },
    { code: "ar", name: "العربية", flag: "🇸🇦" },
  ];

  const translatePageContent = async (targetLanguage) => {
    if (targetLanguage === "en" || targetLanguage === "en-gb") {
      // Reload page to return to original English
      window.location.reload();
      return;
    }

    setIsTranslating(true);

    try {
      // Get all text content to translate
      const elementsToTranslate = document.querySelectorAll(
        "h1, h2, h3, h4, h5, h6, p, span, button, a, label, [data-translate]",
      );

      const textsToTranslate = [];
      const elements = [];

      elementsToTranslate.forEach((element) => {
        // Skip if element has no direct text content or is part of navigation/code
        const text = element.textContent?.trim();
        if (
          text &&
          text.length > 1 &&
          !element.closest("nav") &&
          !element.closest("code") &&
          !element.closest("pre") &&
          !element.querySelector("input, select, textarea")
        ) {
          textsToTranslate.push(text);
          elements.push(element);
        }
      });

      // Translate in batches to avoid API limits
      const batchSize = 5;
      for (let i = 0; i < textsToTranslate.length; i += batchSize) {
        const batch = textsToTranslate.slice(i, i + batchSize);
        const batchElements = elements.slice(i, i + batchSize);

        const formData = new URLSearchParams();
        batch.forEach((text) => formData.append("q", text));
        formData.append("target", targetLanguage);
        formData.append("source", "en");

        const response = await fetch(
          "/integrations/google-translate/language/translate/v2",
          {
            method: "POST",
            body: formData,
          },
        );

        if (response.ok) {
          const data = await response.json();
          data.data.translations.forEach((translation, index) => {
            if (batchElements[index]) {
              batchElements[index].textContent = translation.translatedText;
            }
          });
        }

        // Small delay between batches
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    } catch (error) {
      console.error("Translation error:", error);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleLanguageSelect = async (language) => {
    setSelectedLanguage(language.code);
    setIsOpen(false);
    await translatePageContent(language.code);
  };

  return (
    <div className="fixed top-20 right-6 z-40">
      <div className="relative">
        {/* Translator Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          disabled={isTranslating}
          className="flex items-center space-x-2 backdrop-blur-xl bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white hover:bg-white/20 transition-all duration-200 disabled:opacity-50"
        >
          <Globe size={16} className={isTranslating ? "animate-spin" : ""} />
          <span className="text-sm">
            {languages.find((l) => l.code === selectedLanguage)?.flag || "🇬🇧"}
          </span>
        </button>

        {/* Language Dropdown */}
        {isOpen && (
          <div className="absolute top-full right-0 mt-2 w-48 backdrop-blur-xl bg-white/10 border border-white/20 rounded-lg shadow-xl max-h-64 overflow-y-auto">
            {languages.map((language) => (
              <button
                key={language.code}
                onClick={() => handleLanguageSelect(language)}
                className={`w-full flex items-center space-x-3 px-4 py-2 text-left hover:bg-white/20 transition-colors ${
                  selectedLanguage === language.code ? "bg-white/20" : ""
                }`}
              >
                <span className="text-lg">{language.flag}</span>
                <span className="text-white text-sm">{language.name}</span>
              </button>
            ))}
          </div>
        )}

        {/* Loading Indicator */}
        {isTranslating && (
          <div className="absolute top-full right-0 mt-2 backdrop-blur-xl bg-white/10 border border-white/20 rounded-lg px-4 py-2">
            <span className="text-white text-xs">Translating...</span>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";
import React, { useState, useEffect } from "react";
import { Cookie, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

export const CookieConsent = () => {
  const [isVisible, setIsVisible] = useState(false);
  // Les formulaires d'inscription ont une barre fixe en bas (total, bouton Valider) :
  // la carte reste en haut sur ces pages pour ne pas la cacher.
  const onForm = (usePathname() || "").includes("/inscription");

  useEffect(() => {
    const consent = localStorage.getItem("cookie-consent");
    if (!consent) {
      const timer = setTimeout(() => setIsVisible(true), 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const acceptCookies = () => {
    localStorage.setItem("cookie-consent", "accepted");
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: onForm ? -100 : 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: onForm ? -100 : 100, opacity: 0 }}
          className={`fixed left-4 right-4 z-[90] md:right-6 md:left-auto md:max-w-sm ${onForm ? "top-4 md:top-6" : "bottom-20 md:bottom-24"}`}
        >
          <div className="bg-white dark:bg-[#1A1A1A] rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.2)] dark:shadow-blue-900/10 border border-gray-100 dark:border-gray-800 p-5 md:p-6 relative overflow-hidden pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:pb-6">
            {/* Background pattern - Hidden on mobile for clarity */}
            <div className="hidden md:block absolute -top-12 -right-12 w-24 h-24 bg-blue-50 dark:bg-blue-900/10 rounded-full blur-2xl"></div>
            
            <div className="flex flex-col gap-3 md:gap-5 relative z-10">
              <div className="flex items-center justify-between sm:justify-start gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0 w-8 h-8 md:w-12 md:h-12 bg-blue-50 dark:bg-blue-900/20 text-[#003366] dark:text-[#D4AF37] rounded-lg md:rounded-2xl flex items-center justify-center">
                    <Cookie size={18} className="md:w-6 md:h-6" />
                  </div>
                  <h4 className="font-bold text-[#003366] dark:text-white text-sm md:text-base">Respect de votre vie privée</h4>
                </div>
                <button 
                  onClick={() => setIsVisible(false)}
                  className="md:hidden p-1 text-gray-400"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-3">
                <p className="text-[11px] md:text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                  Nous utilisons des cookies pour améliorer votre expérience.
                  Consultez notre <Link href="/privacy" className="text-[#003366] dark:text-[#D4AF37] font-bold hover:underline">Politique de Confidentialité</Link>.
                </p>
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={acceptCookies}
                    className="flex-1 py-2 md:py-3 bg-[#003366] dark:bg-[#D4AF37] text-white rounded-lg md:rounded-xl font-bold text-xs md:text-sm hover:opacity-90 transition-opacity"
                  >
                    Accepter
                  </button>
                  <button
                    onClick={() => setIsVisible(false)}
                    className="flex-1 py-2 md:py-3 bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-300 rounded-lg md:rounded-xl font-bold text-xs md:text-sm hover:bg-gray-200 transition-colors"
                  >
                    Plus tard
                  </button>
                </div>
              </div>
              
              <button 
                onClick={() => setIsVisible(false)}
                className="hidden md:block absolute -top-1 -right-1 p-1 text-gray-300 hover:text-gray-500 transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

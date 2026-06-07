"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Sparkles, Moon, Sun, Menu, X } from "lucide-react"

export default function Navbar() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Ensure theme rendering is hydrated correctly on client
  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/40 dark:border-slate-800/40 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-xl text-slate-900 dark:text-white">
          <div className="p-1.5 bg-gradient-to-br from-indigo-500 to-emerald-500 rounded-lg shadow-md shadow-indigo-500/10">
            <Sparkles className="h-4.5 w-4.5 text-white" />
          </div>
          <span>Sigap<span className="text-indigo-500 dark:text-indigo-400">.ai</span></span>
        </Link>

        {/* Desktop Menu */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-350">
          <a href="#features" className="hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors">
            Fitur
          </a>
          <a href="#how-it-works" className="hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors">
            Cara Kerja
          </a>
          <a href="#demo" className="hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors">
            Demo
          </a>
          <a href="#pricing" className="hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors">
            Harga
          </a>
          <a href="#faq" className="hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors">
            FAQ
          </a>
        </nav>

        {/* CTA Actions */}
        <div className="hidden md:flex items-center gap-4">
          {/* Theme Toggle */}
          {mounted && (
            <Button
              variant="ghost"
              size="icon"
              className="text-slate-600 dark:text-slate-400"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5 text-indigo-400" />
              ) : (
                <Moon className="h-5 w-5 text-indigo-600" />
              )}
            </Button>
          )}

          <Link href="/login">
            <Button variant="ghost" className="text-slate-700 dark:text-slate-300 font-medium">
              Masuk
            </Button>
          </Link>
          <Link href="/register">
            <Button className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-md shadow-indigo-600/15">
              Daftar Gratis
            </Button>
          </Link>
        </div>

        {/* Mobile Menu Actions */}
        <div className="flex md:hidden items-center gap-3">
          {mounted && (
            <Button
              variant="ghost"
              size="icon"
              className="text-slate-650 dark:text-slate-400"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
          )}

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200/50 dark:border-slate-800/50 bg-white dark:bg-slate-950 px-4 py-4 space-y-4">
          <nav className="flex flex-col gap-3 font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-lg"
            >
              Fitur
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-lg"
            >
              Cara Kerja
            </a>
            <a
              href="#demo"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-lg"
            >
              Demo
            </a>
            <a
              href="#pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-lg"
            >
              Harga
            </a>
            <a
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-lg"
            >
              FAQ
            </a>
          </nav>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="outline" className="w-full text-slate-700 dark:text-slate-300">
                Masuk
              </Button>
            </Link>
            <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
              <Button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white">
                Daftar Gratis
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}

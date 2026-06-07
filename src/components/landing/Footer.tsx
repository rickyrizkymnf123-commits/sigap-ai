"use client"

import React from "react"
import Link from "next/link"
import { Sparkles } from "lucide-react"

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/50 dark:border-slate-900 bg-slate-50 dark:bg-slate-950/60 py-16 text-slate-500 dark:text-slate-400">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Logo & Info column */}
          <div className="col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2 font-bold text-lg text-slate-900 dark:text-white">
              <div className="p-1.5 bg-gradient-to-br from-indigo-500 to-emerald-500 rounded-lg">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <span>Sigap<span className="text-indigo-500 dark:text-indigo-400">.ai</span></span>
            </Link>
            <p className="text-sm text-slate-500 dark:text-slate-450 max-w-xs leading-relaxed">
              Balas Otomatis, Closing Terus — Platform WhatsApp AI Customer Service terbaik untuk otomatisasi closing bisnis online Anda.
            </p>
            {/* Social Icons */}
            <div className="flex gap-4 pt-2">
              <a href="#" aria-label="Instagram" className="hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a href="#" aria-label="Twitter X" className="hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a href="#" aria-label="YouTube" className="hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
                  <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="currentColor" />
                </svg>
              </a>
            </div>
          </div>

          {/* Product Links */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-900 dark:text-white">Produk</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#features" className="hover:text-indigo-550 dark:hover:text-indigo-300 transition-colors">Fitur Utama</a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-indigo-550 dark:hover:text-indigo-300 transition-colors">Daftar Harga</a>
              </li>
              <li>
                <a href="#demo" className="hover:text-indigo-550 dark:hover:text-indigo-300 transition-colors">Simulasi Demo</a>
              </li>
            </ul>
          </div>

          {/* Company Links */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-900 dark:text-white">Perusahaan</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="hover:text-indigo-550 dark:hover:text-indigo-300 transition-colors">Tentang Kami</a>
              </li>
              <li>
                <a href="#" className="hover:text-indigo-550 dark:hover:text-indigo-300 transition-colors">Kontak Tim</a>
              </li>
              <li>
                <a href="#" className="hover:text-indigo-550 dark:hover:text-indigo-300 transition-colors">Karir & Karir</a>
              </li>
            </ul>
          </div>

          {/* Legal Links */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-900 dark:text-white">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="hover:text-indigo-550 dark:hover:text-indigo-300 transition-colors">Syarat Ketentuan</a>
              </li>
              <li>
                <a href="#" className="hover:text-indigo-550 dark:hover:text-indigo-300 transition-colors">Kebijakan Privasi</a>
              </li>
              <li>
                <a href="#" className="hover:text-indigo-550 dark:hover:text-indigo-300 transition-colors">Kebijakan Cookies</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200/50 dark:border-slate-900/80 mt-12 pt-8 text-center text-xs text-slate-500">
          &copy; {new Date().getFullYear()} Sigap.ai. Dibuat untuk Digital Strategi. Hak Cipta Dilindungi.
        </div>
      </div>
    </footer>
  )
}

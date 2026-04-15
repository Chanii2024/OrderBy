import React from 'react';
import { Github, Linkedin, Instagram, Facebook, Zap, Heart, Code2, Layers, Cpu } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="relative mt-auto pt-20 pb-10 overflow-hidden border-t border-primary/5 bg-app-bg transition-colors duration-500">
            <div className="max-w-[90%] mx-auto relative z-10 px-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8 mb-16">
                    {/* Column 1: Brand & Socials */}
                    <div className="lg:col-span-4 space-y-6">
                        <div className="flex items-center gap-2">
                            <div className="bg-primary text-white p-1.5 rounded-lg shadow-lg shadow-primary/20">
                                <Zap size={18} fill="currentColor" />
                            </div>
                            <h2 className="font-heading text-xl font-bold tracking-tight text-text-main">OrderBy</h2>
                        </div>
                        <p className="text-text-muted text-sm leading-relaxed max-w-sm">
                            High-performance, secure, and completely local image reordering and processing. Built for privacy and speed directly in your browser.
                        </p>
                        <div className="flex items-center gap-4">
                            <SocialLink href="https://github.com/Chanii2024" icon={<Github size={18} />} label="GitHub" />
                            <SocialLink href="https://www.linkedin.com/in/chaniru-weerasinghe-36aa2a326/" icon={<Linkedin size={18} />} label="LinkedIn" />
                            <SocialLink href="https://www.instagram.com/chaniruweerasinghe" icon={<Instagram size={18} />} label="Instagram" />
                            <SocialLink href="https://web.facebook.com/Chanii2003/" icon={<Facebook size={18} />} label="Facebook" />
                        </div>
                    </div>

                    {/* Column 2: Navigation */}
                    <div className="lg:col-span-2 space-y-6">
                        <h3 className="font-heading text-sm font-black uppercase tracking-widest text-text-main">Navigation</h3>
                        <ul className="space-y-4">
                            <FooterLink href="#">Smart Reorder</FooterLink>
                            <FooterLink href="#">Privacy Policy</FooterLink>
                            <FooterLink href="#">Documentation</FooterLink>
                        </ul>
                    </div>

                    {/* Column 3: Build Stack */}
                    <div className="lg:col-span-3 space-y-6">
                        <h3 className="font-heading text-sm font-black uppercase tracking-widest text-text-main">Build Stack</h3>
                        <ul className="space-y-4">
                            <StackItem icon={<Code2 size={14} />} text="React 18 + Vite" />
                            <StackItem icon={<Layers size={14} />} text="Tailwind CSS" />
                            <StackItem icon={<Cpu size={14} />} text="Framer Motion" />
                        </ul>
                    </div>

                    {/* Column 4: Project Info */}
                    <div className="lg:col-span-3 space-y-6">
                        <h3 className="font-heading text-sm font-black uppercase tracking-widest text-text-main">Project</h3>
                        <div className="space-y-4">
                            <p className="text-xs font-medium text-text-muted">Version 1.0.0 Stable</p>

                            <a
                                href="https://github.com/Chanii2024"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block group"
                            >
                                <div className="glass-card p-4 rounded-xl border border-primary/10 hover:border-primary/30 transition-all group-hover:-translate-y-1 duration-300">
                                    <p className="text-[10px] uppercase tracking-widest text-text-muted mb-1">Developed by</p>
                                    <p className="font-bold text-text-main group-hover:text-primary transition-colors flex items-center gap-2">
                                        Chaniru Weerasinghe
                                        <Heart size={12} className="text-red-500 fill-red-500 animate-pulse" />
                                    </p>
                                </div>
                            </a>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-primary/5 flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-xs font-bold text-text-muted/60 tracking-wider">
                        &copy; {new Date().getFullYear()} ORDERBY OPTIMIZATION LAB. ALL RIGHTS RESERVED.
                    </p>
                    <p className="text-xs font-black text-text-muted/40 tracking-[0.2em] uppercase">
                        SRI LANKA
                    </p>
                </div>
            </div>
        </footer>
    );
};

const SocialLink = ({ href, icon, label }) => (
    <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="p-2 rounded-lg bg-primary/5 text-text-muted hover:bg-primary hover:text-white transition-all duration-300 hover:-translate-y-1"
        aria-label={label}
    >
        {icon}
    </a>
);

const FooterLink = ({ href, children }) => (
    <li>
        <a href={href} className="text-sm font-medium text-text-muted hover:text-primary transition-colors hover:pl-2 duration-200 block">
            {children}
        </a>
    </li>
);

const StackItem = ({ icon, text }) => (
    <li className="flex items-center gap-2 text-sm font-medium text-text-muted">
        <span className="text-primary/60">{icon}</span>
        {text}
    </li>
);

export default Footer;

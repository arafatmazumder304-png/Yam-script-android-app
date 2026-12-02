import React, { useState, useEffect } from 'react';
import { WebsiteSettings } from '../types';
import {
  Palette,
  Layout,
  Type,
  Globe,
  RotateCcw,
  Save,
  Check,
  Eye,
  Sparkles,
  Image as ImageIcon,
  MessageCircle,
  Sliders,
} from 'lucide-react';
import { OnlineImageField } from './OnlineImageField';

interface AdminDesignStudioProps {
  settings: WebsiteSettings;
  onSaveSettings: (next: WebsiteSettings) => void;
  onResetSettings: () => void;
  onPreviewStore: () => void;
}

type StudioTab = 'theme' | 'layout' | 'brand' | 'footer';

interface ThemePreset {
  id: string;
  name: string;
  description: string;
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
}

const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'obsidian-indigo',
    name: 'Obsidian Indigo',
    description: 'Signature deep navy & electric indigo',
    primaryColor: '#4f46e5',
    accentColor: '#06b6d4',
    backgroundColor: '#080d1a',
    surfaceColor: '#0f172a',
    textColor: '#f1f5f9',
  },
  {
    id: 'amber-control',
    name: 'Amber Noir',
    description: 'High-contrast obsidian with warm amber',
    primaryColor: '#f97316',
    accentColor: '#fbbf24',
    backgroundColor: '#0b0e14',
    surfaceColor: '#12161f',
    textColor: '#f8fafc',
  },
  {
    id: 'emerald-couture',
    name: 'Emerald Couture',
    description: 'Luxury boutique green & champagne',
    primaryColor: '#059669',
    accentColor: '#34d399',
    backgroundColor: '#07110e',
    surfaceColor: '#0d1c17',
    textColor: '#ecfdf5',
  },
  {
    id: 'crimson-street',
    name: 'Crimson Drop',
    description: 'Bold streetwear ruby & slate charcoal',
    primaryColor: '#e11d48',
    accentColor: '#fb7185',
    backgroundColor: '#0c0a0d',
    surfaceColor: '#171219',
    textColor: '#fff1f2',
  },
  {
    id: 'royal-gold',
    name: 'Midnight Gold',
    description: 'Warm bronze gold on deep charcoal',
    primaryColor: '#d97706',
    accentColor: '#fde047',
    backgroundColor: '#09090b',
    surfaceColor: '#18181b',
    textColor: '#fafafa',
  },
];

const FONT_OPTIONS: {
  id: NonNullable<WebsiteSettings['fontFamily']>;
  label: string;
  sample: string;
}[] = [
  { id: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans', sample: 'Clean Geometric Modern' },
  { id: 'Outfit', label: 'Outfit', sample: 'Bold Streetwear Display' },
  { id: 'Manrope', label: 'Manrope', sample: 'Crisp Tech Fashion' },
  { id: 'DM Sans', label: 'DM Sans', sample: 'Minimalist Editorial' },
  { id: 'Playfair Display', label: 'Playfair Display', sample: 'Luxury Heritage Serif' },
];

export const AdminDesignStudio: React.FC<AdminDesignStudioProps> = ({
  settings,
  onSaveSettings,
  onResetSettings,
  onPreviewStore,
}) => {
  const [form, setForm] = useState<WebsiteSettings>(settings);
  const [activeTab, setActiveTab] = useState<StudioTab>('theme');
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const patchForm = (updates: Partial<WebsiteSettings>) => {
    const next = { ...form, ...updates };
    setForm(next);
    // Live-apply immediately so admin sees real-time effect on CSS vars & store
    onSaveSettings(next);
  };

  const applyPreset = (preset: ThemePreset) => {
    patchForm({
      activeThemePreset: preset.id,
      primaryColor: preset.primaryColor,
      accentColor: preset.accentColor,
      backgroundColor: preset.backgroundColor,
      surfaceColor: preset.surfaceColor,
      textColor: preset.textColor,
    });
  };

  const handleExplicitSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(form);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2400);
  };

  const handleReset = () => {
    onResetSettings();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2400);
  };

  const previewRadius =
    form.cardRadius === 'sharp' ? '8px' : form.cardRadius === 'soft' ? '22px' : '14px';

  return (
    <form onSubmit={handleExplicitSave} className="space-y-6">
      {/* Studio Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#1E2430]">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-orange-400 mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Live Website Design & Customizer Studio</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Customize Full Storefront Appearance
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Every change to colors, typography, layout, logo, sections, or copy updates the live website immediately.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 bg-[#161B26] hover:bg-[#1E2430] border border-[#262D3B] text-slate-300 hover:text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Default</span>
          </button>

          <button
            type="button"
            onClick={onPreviewStore}
            className="px-3.5 py-2 bg-[#161B26] hover:bg-[#1E2430] border border-[#262D3B] text-slate-200 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors"
          >
            <Eye className="w-3.5 h-3.5 text-orange-400" />
            <span>View Live Store</span>
          </button>

          <button
            type="submit"
            className="px-4 py-2 bg-[#F97316] hover:bg-[#EA580C] text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-lg shadow-orange-500/20 transition-all"
          >
            {savedToast ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{savedToast ? 'Saved Live' : 'Publish Changes'}</span>
          </button>
        </div>
      </div>

      {/* Studio Sub-Navigation */}
      <div className="flex items-center gap-1.5 p-1 bg-[#0D1017] border border-[#1E2430] rounded-xl overflow-x-auto">
        {(
          [
            { id: 'theme', label: 'Theme & Colors', icon: Palette },
            { id: 'layout', label: 'Typography & Layout', icon: Layout },
            { id: 'brand', label: 'Brand, Logo & Hero', icon: ImageIcon },
            { id: 'footer', label: 'Contact & Footer', icon: MessageCircle },
          ] as { id: StudioTab; label: string; icon: React.ComponentType<{ className?: string }> }[]
        ).map(tab => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-all ${
                active
                  ? 'bg-[#F97316]/15 text-orange-300 border border-[#F97316]/30'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 12-Col Grid: Controls (7 cols) + Live Mini Preview (5 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT CONTROLS */}
        <div className="xl:col-span-7 space-y-5">
          {activeTab === 'theme' && (
            <>
              {/* Curated Theme Presets */}
              <div className="p-5 bg-[#12161F] rounded-2xl border border-[#1E2430] space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                    1-Click Curated Store Themes
                  </h3>
                  <span className="text-[11px] font-mono text-slate-400">
                    Active: {form.activeThemePreset || 'custom'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {THEME_PRESETS.map(preset => {
                    const isSelected = form.activeThemePreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        className={`p-3.5 rounded-xl border text-left transition-all flex items-center justify-between gap-3 ${
                          isSelected
                            ? 'bg-[#F97316]/10 border-[#F97316]/50'
                            : 'bg-[#0D1017] border-[#1E2430] hover:border-[#2C3545]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white flex items-center gap-1.5">
                            <span>{preset.name}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-orange-400" />}
                          </div>
                          <p className="text-[11px] text-slate-400 truncate mt-0.5">{preset.description}</p>
                        </div>
                        <div className="flex items-center -space-x-1.5 shrink-0">
                          <span
                            className="w-5 h-5 rounded-full border border-white/20"
                            style={{ backgroundColor: preset.backgroundColor }}
                          />
                          <span
                            className="w-5 h-5 rounded-full border border-white/20"
                            style={{ backgroundColor: preset.primaryColor }}
                          />
                          <span
                            className="w-5 h-5 rounded-full border border-white/20"
                            style={{ backgroundColor: preset.accentColor }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Color Pickers */}
              <div className="p-5 bg-[#12161F] rounded-2xl border border-[#1E2430] space-y-4">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                  Custom Color Tokens
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(
                    [
                      { key: 'primaryColor', label: 'Primary Brand & CTA' },
                      { key: 'accentColor', label: 'Accent Highlights' },
                      { key: 'backgroundColor', label: 'Page Background Canvas' },
                      { key: 'surfaceColor', label: 'Cards & Panels Surface' },
                      { key: 'textColor', label: 'Main Typography Text' },
                    ] as { key: keyof WebsiteSettings; label: string }[]
                  ).map(item => {
                    const val = (form[item.key] as string) || '#0f172a';
                    return (
                      <div key={item.key} className="space-y-1.5">
                        <label className="text-xs text-slate-300 font-medium block">{item.label}</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={val}
                            onChange={(e) =>
                              patchForm({ [item.key]: e.target.value, activeThemePreset: 'custom' } as Partial<WebsiteSettings>)
                            }
                            className="w-10 h-10 rounded-lg bg-transparent cursor-pointer border border-[#262D3B] shrink-0"
                          />
                          <input
                            type="text"
                            value={val}
                            onChange={(e) =>
                              patchForm({ [item.key]: e.target.value, activeThemePreset: 'custom' } as Partial<WebsiteSettings>)
                            }
                            className="w-full px-3 py-2 bg-[#0D1017] border border-[#1E2430] rounded-xl text-xs text-white font-mono focus:outline-none focus:border-orange-500"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {activeTab === 'layout' && (
            <>
              {/* Typography & Grid Controls */}
              <div className="p-5 bg-[#12161F] rounded-2xl border border-[#1E2430] space-y-5">
                <div className="space-y-2.5">
                  <label className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                    <Type className="w-3.5 h-3.5 text-orange-400" />
                    <span>Storefront Typography Font</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {FONT_OPTIONS.map(font => {
                      const selected = (form.fontFamily || 'Plus Jakarta Sans') === font.id;
                      return (
                        <button
                          key={font.id}
                          type="button"
                          onClick={() => patchForm({ fontFamily: font.id })}
                          style={{ fontFamily: font.id }}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            selected
                              ? 'bg-[#F97316]/12 border-[#F97316]/50 text-white'
                              : 'bg-[#0D1017] border-[#1E2430] text-slate-300 hover:border-[#2C3545]'
                          }`}
                        >
                          <div className="text-xs font-bold">{font.label}</div>
                          <div className="text-[11px] text-slate-400">{font.sample}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#1E2430]">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-300 block">
                      Card & Button Corner Radius
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'sharp', label: 'Sharp' },
                          { id: 'rounded', label: 'Modern' },
                          { id: 'soft', label: 'Soft Pill' },
                        ] as const
                      ).map(opt => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => patchForm({ cardRadius: opt.id })}
                          className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-all ${
                            (form.cardRadius || 'rounded') === opt.id
                              ? 'bg-[#F97316] text-slate-950 border-[#F97316]'
                              : 'bg-[#0D1017] text-slate-300 border-[#1E2430]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-300 block">
                      Desktop Product Grid Columns
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {([2, 3, 4] as const).map(cols => (
                        <button
                          key={cols}
                          type="button"
                          onClick={() => patchForm({ gridColumns: cols })}
                          className={`py-2 px-2 rounded-xl text-xs font-mono font-bold border transition-all ${
                            (form.gridColumns || 4) === cols
                              ? 'bg-[#F97316] text-slate-950 border-[#F97316]'
                              : 'bg-[#0D1017] text-slate-300 border-[#1E2430]'
                          }`}
                        >
                          {cols} Cols
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Homepage Section Visibility Toggles */}
              <div className="p-5 bg-[#12161F] rounded-2xl border border-[#1E2430] space-y-3">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-2">
                  Storefront Sections & Visibility
                </h3>
                {(
                  [
                    {
                      key: 'noticeBoardEnabled',
                      label: 'Top Notice Marquee Bar',
                      desc: 'Scrolling alert strip at the very top of the website',
                    },
                    {
                      key: 'heroEnabled',
                      label: 'Hero Slider Showcase',
                      desc: 'Full-width seasonal lookbook banner carousel',
                    },
                    {
                      key: 'quickChannelsEnabled',
                      label: 'Quick Social Action Cards',
                      desc: 'Telegram, Group, Facebook & WhatsApp shortcut row',
                    },
                    {
                      key: 'featuredSectionEnabled',
                      label: 'Featured Product Catalog Grid',
                      desc: 'Main filterable storefront product grid',
                    },
                    {
                      key: 'footerEnabled',
                      label: 'Store Footer & Helpline Cards',
                      desc: 'Bottom notice, social channels, helpline & legal links',
                    },
                    {
                      key: 'maintenanceMode',
                      label: 'Maintenance Lock Screen',
                      desc: 'Show maintenance notice to non-admin visitors',
                    },
                  ] as { key: keyof WebsiteSettings; label: string; desc: string }[]
                ).map(item => {
                  const isOn =
                    item.key === 'maintenanceMode'
                      ? Boolean(form.maintenanceMode)
                      : form[item.key] !== false;
                  return (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-3 p-3 bg-[#0D1017] rounded-xl border border-[#1E2430]"
                    >
                      <div>
                        <div className="text-xs font-semibold text-white">{item.label}</div>
                        <div className="text-[11px] text-slate-400">{item.desc}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => patchForm({ [item.key]: !isOn } as Partial<WebsiteSettings>)}
                        className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                          isOn
                            ? item.key === 'maintenanceMode'
                              ? 'bg-rose-500'
                              : 'bg-emerald-500'
                            : 'bg-slate-700'
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full bg-white transition-transform ${
                            isOn ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {activeTab === 'brand' && (
            <div className="p-5 bg-[#12161F] rounded-2xl border border-[#1E2430] space-y-4">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                Brand Name, Logo & Hero Messaging
              </h3>

              {/* Online Hosted Logo & Toggle */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-300">Store Emblem / Logo Visibility</span>
                  <button
                    type="button"
                    onClick={() => patchForm({ showLogoImage: !(form.showLogoImage !== false) })}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors ${
                      form.showLogoImage !== false
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {form.showLogoImage !== false ? 'Logo Shown in Header' : 'Logo Hidden'}
                  </button>
                </div>

                <OnlineImageField
                  label="Store Emblem / Logo (Online Hosted)"
                  value={form.logoUrl || ''}
                  onChange={(nextUrl) => patchForm({ logoUrl: nextUrl, showLogoImage: true })}
                  folder="branding"
                  previewShape="square"
                  fallbackPreview="/assets/aistudio/Tech_Web_World_Esports_Emblem_755857cc.png"
                  helperText="Upload PNG/JPG/WebP online or paste any https:// hosted image link."
                  onReset={() =>
                    patchForm({
                      logoUrl: '/assets/aistudio/Tech_Web_World_Esports_Emblem_755857cc.png',
                      showLogoImage: true,
                    })
                  }
                />

                <OnlineImageField
                  label="Browser Tab Favicon Icon (Online Hosted)"
                  value={form.faviconUrl || '/favicon.ico'}
                  onChange={(nextUrl) => patchForm({ faviconUrl: nextUrl || '/favicon.ico' })}
                  folder="branding"
                  previewShape="square"
                  fallbackPreview="/favicon.ico"
                  helperText="Square PNG/ICO/WebP URL shown in browser tabs and bookmarks."
                  onReset={() => patchForm({ faviconUrl: '/favicon.ico' })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Full Store Name</label>
                  <input
                    type="text"
                    value={form.websiteName}
                    onChange={(e) => patchForm({ websiteName: e.target.value })}
                    className="w-full px-3 py-2 bg-[#0D1017] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Logo First Word</label>
                  <input
                    type="text"
                    value={form.logoText}
                    onChange={(e) => patchForm({ logoText: e.target.value })}
                    className="w-full px-3 py-2 bg-[#0D1017] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Logo Subtext</label>
                  <input
                    type="text"
                    value={form.logoSubtext}
                    onChange={(e) => patchForm({ logoSubtext: e.target.value })}
                    className="w-full px-3 py-2 bg-[#0D1017] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Catalog Section Title</label>
                  <input
                    type="text"
                    value={form.featuredSectionTitle}
                    onChange={(e) => patchForm({ featuredSectionTitle: e.target.value })}
                    className="w-full px-3 py-2 bg-[#0D1017] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Catalog Section Subtitle</label>
                  <input
                    type="text"
                    value={form.featuredSectionSubtitle || ''}
                    onChange={(e) => patchForm({ featuredSectionSubtitle: e.target.value })}
                    className="w-full px-3 py-2 bg-[#0D1017] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Hero Delivery Tagline</label>
                  <input
                    type="text"
                    value={form.heroQuickTagline || ''}
                    onChange={(e) => patchForm({ heroQuickTagline: e.target.value })}
                    className="w-full px-3 py-2 bg-[#0D1017] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Slider Autoplay (ms)</label>
                  <input
                    type="number"
                    min={2000}
                    step={500}
                    value={form.sliderAutoplaySpeed}
                    onChange={(e) => patchForm({ sliderAutoplaySpeed: Number(e.target.value) || 5000 })}
                    className="w-full px-3 py-2 bg-[#0D1017] border border-[#1E2430] rounded-xl text-xs text-white font-mono focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-300 block mb-1">Hero Right Card Caption</label>
                <input
                  type="text"
                  value={form.heroMockupSubtext || ''}
                  onChange={(e) => patchForm({ heroMockupSubtext: e.target.value })}
                  className="w-full px-3 py-2 bg-[#0D1017] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 block mb-1">SEO Meta Description</label>
                <textarea
                  rows={2}
                  value={form.websiteDescription}
                  onChange={(e) => patchForm({ websiteDescription: e.target.value })}
                  className="w-full px-3 py-2 bg-[#0D1017] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>
          )}

          {activeTab === 'footer' && (
            <div className="p-5 bg-[#12161F] rounded-2xl border border-[#1E2430] space-y-4">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                Contact Channels, Currency & Footer Copy
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-slate-300 block mb-1">WhatsApp Hotline</label>
                  <input
                    type="text"
                    value={form.whatsappNumber}
                    onChange={(e) => patchForm({ whatsappNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-[#0D1017] border border-[#1E2430] rounded-xl text-xs text-white font-mono focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Official Email</label>
                  <input
                    type="email"
                    value={form.contactEmail}
                    onChange={(e) => patchForm({ contactEmail: e.target.value })}
                    className="w-full px-3 py-2 bg-[#0D1017] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Currency Symbol</label>
                  <select
                    value={form.currencySymbol}
                    onChange={(e) =>
                      patchForm({
                        currencySymbol: e.target.value,
                        currencyCode: e.target.value === '$' ? 'USD' : 'BDT',
                      })
                    }
                    className="w-full px-3 py-2 bg-[#0D1017] border border-[#1E2430] rounded-xl text-xs text-white font-mono focus:outline-none focus:border-orange-500"
                  >
                    <option value="৳">৳ (BDT)</option>
                    <option value="$">$ (USD)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Facebook Page URL</label>
                  <input
                    type="text"
                    value={form.facebookUrl}
                    onChange={(e) => patchForm({ facebookUrl: e.target.value })}
                    className="w-full px-3 py-2 bg-[#0D1017] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Telegram Channel URL</label>
                  <input
                    type="text"
                    value={form.telegramUrl || ''}
                    onChange={(e) => patchForm({ telegramUrl: e.target.value })}
                    className="w-full px-3 py-2 bg-[#0D1017] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">YouTube Channel URL</label>
                  <input
                    type="text"
                    value={form.youtubeUrl || ''}
                    onChange={(e) => patchForm({ youtubeUrl: e.target.value })}
                    className="w-full px-3 py-2 bg-[#0D1017] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-300 block mb-1">Footer Helpline Headline</label>
                <input
                  type="text"
                  value={form.footerNoticeHeadline || ''}
                  onChange={(e) => patchForm({ footerNoticeHeadline: e.target.value })}
                  className="w-full px-3 py-2 bg-[#0D1017] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 block mb-1">Footer Notice Details</label>
                <textarea
                  rows={2}
                  value={form.footerNoticeBody || ''}
                  onChange={(e) => patchForm({ footerNoticeBody: e.target.value })}
                  className="w-full px-3 py-2 bg-[#0D1017] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Support Hours</label>
                  <input
                    type="text"
                    value={form.footerSupportHours || ''}
                    onChange={(e) => patchForm({ footerSupportHours: e.target.value })}
                    className="w-full px-3 py-2 bg-[#0D1017] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Copyright Notice</label>
                  <input
                    type="text"
                    value={form.copyrightText}
                    onChange={(e) => patchForm({ copyrightText: e.target.value })}
                    className="w-full px-3 py-2 bg-[#0D1017] border border-[#1E2430] rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: LIVE MINI STOREFRONT PREVIEW */}
        <div className="xl:col-span-5 xl:sticky xl:top-24">
          <div className="p-4 bg-[#12161F] rounded-2xl border border-[#1E2430] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-orange-400" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Live Storefront Preview
                </span>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                REAL-TIME SYNC
              </span>
            </div>

            {/* Miniature Browser Canvas */}
            <div
              className="rounded-xl border border-white/10 overflow-hidden shadow-2xl transition-all duration-300"
              style={{
                backgroundColor: form.backgroundColor || '#080d1a',
                color: form.textColor || '#f1f5f9',
                fontFamily: form.fontFamily || 'Plus Jakarta Sans',
              }}
            >
              {/* Mini Notice */}
              {form.noticeBoardEnabled && (
                <div className="px-3 py-1.5 flex items-center gap-2 border-b border-white/10" style={{ backgroundColor: form.surfaceColor }}>
                  <span
                    className="text-[9px] font-black px-2 py-0.5 rounded text-white"
                    style={{ background: `linear-gradient(135deg, ${form.primaryColor}, ${form.accentColor})` }}
                  >
                    NOTICE
                  </span>
                  <span className="text-[10px] truncate opacity-85">
                    24-48h Express Home Delivery · 7-Day Size Exchange
                  </span>
                </div>
              )}

              {/* Mini Header */}
              <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-white/10">
                <div className="flex items-center gap-2">
                  {form.showLogoImage !== false && (
                    <img
                      src={form.logoUrl || '/assets/aistudio/Tech_Web_World_Esports_Emblem_755857cc.png'}
                      alt="Logo"
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 rounded-md object-cover border border-white/15"
                    />
                  )}
                  <div className="leading-none">
                    <div className="text-xs font-black tracking-tight uppercase">
                      <span className="text-white">{form.logoText} </span>
                      <span style={{ color: form.accentColor }}>
                        {form.websiteName.split(' ').slice(1).join(' ') || 'FASHION'}
                      </span>
                    </div>
                    <div className="text-[8px] font-mono opacity-60">{form.logoSubtext}</div>
                  </div>
                </div>
                <span
                  className="text-[9px] font-bold px-2.5 py-1 text-white"
                  style={{ backgroundColor: form.primaryColor, borderRadius: previewRadius }}
                >
                  Sign In
                </span>
              </div>

              {/* Mini Body */}
              <div className="p-3.5 space-y-3">
                {/* Mini Hero */}
                {form.heroEnabled !== false && (
                  <div
                    className="p-3.5 border border-white/10 space-y-1.5"
                    style={{
                      background: `linear-gradient(135deg, ${form.surfaceColor}, ${form.primaryColor}40)`,
                      borderRadius: previewRadius,
                    }}
                  >
                    <span
                      className="inline-block text-[8px] font-mono font-bold px-1.5 py-0.5 rounded text-white"
                      style={{ backgroundColor: `${form.primaryColor}66` }}
                    >
                      NEW SEASON 2026
                    </span>
                    <div className="text-sm font-black text-white leading-tight">
                      {form.featuredSectionTitle || 'Autumn-Winter Collection'}
                    </div>
                    <div className="pt-1">
                      <span
                        className="inline-block text-[9px] font-bold px-3 py-1 text-white"
                        style={{
                          background: `linear-gradient(135deg, ${form.primaryColor}, ${form.accentColor})`,
                          borderRadius: previewRadius,
                        }}
                      >
                        Shop Collection →
                      </span>
                    </div>
                  </div>
                )}

                {/* Mini Product Grid Preview */}
                {form.featuredSectionEnabled !== false && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-bold text-white truncate max-w-[180px]">
                        {form.featuredSectionTitle}
                      </span>
                      <span className="font-mono opacity-60">{form.gridColumns || 4} cols</span>
                    </div>
                    <div
                      className="grid gap-2"
                      style={{
                        gridTemplateColumns: `repeat(${Math.min(form.gridColumns || 4, 3)}, minmax(0, 1fr))`,
                      }}
                    >
                      {[
                        { title: 'Acid-Wash Hoodie', price: 2850 },
                        { title: 'CloudStride Sneaker', price: 3200 },
                        { title: 'Obsidian Chrono', price: 4600 },
                      ]
                        .slice(0, Math.min(form.gridColumns || 4, 3))
                        .map((card, i) => (
                          <div
                            key={i}
                            className="p-2 border border-white/10 space-y-1.5"
                            style={{
                              backgroundColor: form.surfaceColor || '#0f172a',
                              borderRadius: previewRadius,
                            }}
                          >
                            <div
                              className="aspect-[4/3] w-full bg-white/5"
                              style={{ borderRadius: '6px' }}
                            />
                            <div className="text-[9px] font-bold text-white truncate">{card.title}</div>
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] font-mono font-bold" style={{ color: form.accentColor }}>
                                {form.currencySymbol}
                                {card.price}
                              </span>
                              <span
                                className="text-[8px] font-bold px-1.5 py-0.5 text-white rounded"
                                style={{ backgroundColor: form.primaryColor }}
                              >
                                Buy
                              </span>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
              <span className="flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-orange-400" />
                <span>Font: <strong className="text-slate-200">{form.fontFamily || 'Plus Jakarta Sans'}</strong></span>
              </span>
              <span className="font-mono">Radius: {form.cardRadius || 'rounded'}</span>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

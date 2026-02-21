'use client'

import React, { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
// Card components available but using GlassCard wrapper pattern
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Progress } from '@/components/ui/progress'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import { FiImage, FiSearch, FiDownload, FiPlus, FiGrid, FiClock, FiTag, FiFolder, FiChevronRight, FiChevronDown, FiX, FiRefreshCw, FiTrash2, FiEye, FiStar, FiLayers, FiZap, FiTrendingUp, FiHome, FiMenu, FiVideo, FiSettings } from 'react-icons/fi'

// --- Agent IDs ---
const COORDINATOR_AGENT_ID = '69999f83b8bd4d3aac102b9a'
const IMAGE_AGENT_ID = '69999f8333bee1a8dbeac4a4'
const VIDEO_AGENT_ID = '6999a72b2654671e44099545'
const LIBRARY_AGENT_ID = '69999f83b8bd4d3aac102b9c'

// --- Model Source Options ---
const IMAGE_MODEL_OPTIONS = [
  { value: 'dall-e-3', label: 'DALL-E 3 (OpenAI)', provider: 'OpenAI' },
  { value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro (Google)', provider: 'Google' },
  { value: 'stable-diffusion-xl', label: 'Stable Diffusion XL', provider: 'Stability AI' },
  { value: 'midjourney-v6', label: 'Midjourney v6', provider: 'Midjourney' },
  { value: 'flux-pro', label: 'Flux Pro (Black Forest)', provider: 'Black Forest Labs' },
  { value: 'custom', label: 'Custom Model (API)', provider: 'Custom' },
]

const VIDEO_MODEL_OPTIONS = [
  { value: 'sora', label: 'Sora (OpenAI)', provider: 'OpenAI' },
  { value: 'runway-gen3', label: 'Runway Gen-3 Alpha', provider: 'Runway' },
  { value: 'kling-v2', label: 'Kling v2 (Kuaishou)', provider: 'Kuaishou' },
  { value: 'pika-v2', label: 'Pika v2', provider: 'Pika Labs' },
  { value: 'heygen', label: 'HeyGen (Avatar Video)', provider: 'HeyGen' },
  { value: 'custom', label: 'Custom Model (API)', provider: 'Custom' },
]

// --- Constants ---
const BRANDS = ['HDFC', 'SBI', 'ICICI', 'Axis Bank', 'Kotak', 'Amazon Pay', 'Flipkart', 'Paytm', 'PhonePe', 'Gyftr.com']
const THEMES = ['Corporate', 'Festive', 'Promotional', 'Lifestyle', 'Tech', 'Luxury', 'Casual', 'Sports']
const FESTIVALS = ['Diwali', 'Christmas', 'Holi', 'Eid', 'Navratri', 'Independence Day', 'Republic Day', 'Summer Sale', 'New Year', "Valentine's Day"]

// --- Interfaces ---
interface GeneratedAsset {
  id: string
  imageUrl: string
  videoUrl: string
  mediaType: 'image' | 'video'
  modelSource: string
  originalPrompt: string
  refinedPrompt: string
  brand: string
  section: string
  themeTags: string[]
  festivalTags: string[]
  descriptiveTags: string[]
  category: string
  metadataSummary: string
  imageDescription: string
  styleNotes: string
  generatedAt: string
  status: 'generated' | 'saved'
}

// --- Sample Data ---
function getSampleAssets(): GeneratedAsset[] {
  return [
    {
      id: 'sample-1',
      imageUrl: 'https://placehold.co/600x400/F97316/FFF?text=HDFC+Diwali',
      videoUrl: '',
      mediaType: 'image' as const,
      modelSource: 'dall-e-3',
      originalPrompt: 'Create a vibrant Diwali greeting card for HDFC customers with golden diyas and festive lights',
      refinedPrompt: 'A premium Diwali greeting card featuring golden diyas, warm bokeh lights, traditional rangoli patterns, HDFC brand colors (blue and red accents), with text space for "Happy Diwali" message, high-resolution marketing asset',
      brand: 'HDFC',
      section: 'brand_partners',
      themeTags: ['Festive', 'Corporate'],
      festivalTags: ['Diwali'],
      descriptiveTags: ['greeting card', 'golden', 'diyas', 'lights', 'premium'],
      category: 'Festival Greeting',
      metadataSummary: 'HDFC Diwali greeting card with festive golden diya theme',
      imageDescription: 'A beautifully lit Diwali scene with golden diyas arranged in a pattern, warm bokeh lights in the background',
      styleNotes: 'Warm color palette with gold and orange tones, corporate yet festive feel',
      generatedAt: '2025-02-20T14:30:00Z',
      status: 'saved',
    },
    {
      id: 'sample-2',
      imageUrl: 'https://placehold.co/600x400/8B5CF6/FFF?text=Amazon+Pay+Promo',
      videoUrl: '',
      mediaType: 'image' as const,
      modelSource: 'gemini-2.5-pro',
      originalPrompt: 'Design a promotional banner for Amazon Pay cashback offer',
      refinedPrompt: 'A modern promotional banner showcasing Amazon Pay cashback offer with dynamic gradient background, cashback percentage highlight, call-to-action elements, sleek tech-forward design aligned with Amazon brand aesthetics',
      brand: 'Amazon Pay',
      section: 'brand_partners',
      themeTags: ['Promotional', 'Tech'],
      festivalTags: ['Summer Sale'],
      descriptiveTags: ['cashback', 'banner', 'promotional', 'modern', 'tech'],
      category: 'Promotional Banner',
      metadataSummary: 'Amazon Pay summer cashback promotional banner',
      imageDescription: 'Dynamic promotional banner with gradient purple-blue background, featuring cashback offer text',
      styleNotes: 'Modern tech aesthetic with gradient backgrounds and clean typography',
      generatedAt: '2025-02-19T10:15:00Z',
      status: 'saved',
    },
    {
      id: 'sample-3',
      imageUrl: '',
      videoUrl: 'https://placehold.co/600x400/EC4899/FFF?text=Gyftr+Video',
      mediaType: 'video' as const,
      modelSource: 'sora',
      originalPrompt: 'Create a Valentine Day gift card design for Gyftr.com',
      refinedPrompt: "An elegant Valentine's Day gift card design for Gyftr.com featuring romantic pink and red gradients, heart motifs, gift box imagery, premium feel with subtle sparkle effects, brand-aligned modern aesthetic",
      brand: 'Gyftr.com',
      section: 'gyftr',
      themeTags: ['Lifestyle', 'Luxury'],
      festivalTags: ["Valentine's Day"],
      descriptiveTags: ['gift card', 'romantic', 'hearts', 'elegant', 'premium'],
      category: 'Gift Card Design',
      metadataSummary: "Gyftr.com Valentine's Day gift card with romantic premium design",
      imageDescription: "Elegant Valentine's Day themed gift card with pink gradients and heart motifs",
      styleNotes: 'Romantic yet sophisticated color palette with premium feel',
      generatedAt: '2025-02-18T16:45:00Z',
      status: 'generated',
    },
    {
      id: 'sample-4',
      imageUrl: 'https://placehold.co/600x400/10B981/FFF?text=Flipkart+Republic',
      videoUrl: '',
      mediaType: 'image' as const,
      modelSource: 'dall-e-3',
      originalPrompt: 'Republic Day sale banner for Flipkart with tricolour theme',
      refinedPrompt: 'A patriotic Republic Day sale banner for Flipkart featuring Indian tricolor (saffron, white, green) gradient, iconic landmarks silhouette, bold sale typography, Flipkart blue accents, festive yet commercial design',
      brand: 'Flipkart',
      section: 'brand_partners',
      themeTags: ['Festive', 'Promotional'],
      festivalTags: ['Republic Day'],
      descriptiveTags: ['tricolor', 'patriotic', 'sale', 'banner', 'landmarks'],
      category: 'Sale Banner',
      metadataSummary: 'Flipkart Republic Day sale banner with patriotic tricolor theme',
      imageDescription: 'Patriotic sale banner with Indian flag colors, landmark silhouettes, and sale typography',
      styleNotes: 'Bold and energetic with tricolor gradients and commercial appeal',
      generatedAt: '2025-02-17T09:00:00Z',
      status: 'saved',
    },
  ]
}

// --- Markdown Renderer ---
function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

// --- Error Boundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Utility Functions ---
function parseTags(str: string | undefined | null): string[] {
  return (str || '').split(',').map((s: string) => s.trim()).filter(Boolean)
}

function generateId(): string {
  return 'asset-' + Math.random().toString(36).substring(2, 11) + Date.now().toString(36)
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  } catch {
    return dateStr
  }
}

function formatDateTime(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  } catch {
    return dateStr
  }
}

// --- Glass Card wrapper ---
function GlassCard({ children, className, onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      className={cn('backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md rounded-[0.875rem]', onClick ? 'cursor-pointer' : '', className)}
    >
      {children}
    </div>
  )
}

// --- Top Nav Component ---
function TopNav({
  activeSection,
  setActiveSection,
  sidebarOpen,
  setSidebarOpen,
}: {
  activeSection: string
  setActiveSection: (s: 'brand_partners' | 'gyftr') => void
  sidebarOpen: boolean
  setSidebarOpen: (v: boolean) => void
}) {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-[16px] bg-white/70 border-b border-white/[0.18] shadow-sm">
      <div className="flex items-center justify-between px-4 md:px-6 h-14">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <FiMenu className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <FiImage className="h-4 w-4 text-primary-foreground" />
            </div>
            <h1 className="text-lg font-semibold tracking-tight text-foreground">Gyftr AI Media Hub</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Tabs value={activeSection} onValueChange={(v) => setActiveSection(v as 'brand_partners' | 'gyftr')}>
            <TabsList className="h-9">
              <TabsTrigger value="brand_partners" className="text-xs px-3">Brand Partners</TabsTrigger>
              <TabsTrigger value="gyftr" className="text-xs px-3">Gyftr.com</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>
    </header>
  )
}

// --- Sidebar Component ---
function Sidebar({
  activeScreen,
  setActiveScreen,
  sidebarOpen,
  setSidebarOpen,
}: {
  activeScreen: string
  setActiveScreen: (s: 'dashboard' | 'generate' | 'library' | 'logs') => void
  sidebarOpen: boolean
  setSidebarOpen: (v: boolean) => void
}) {
  const navItems = [
    { key: 'dashboard' as const, label: 'Dashboard', icon: FiHome },
    { key: 'generate' as const, label: 'Generate', icon: FiZap },
    { key: 'library' as const, label: 'Library', icon: FiGrid },
    { key: 'logs' as const, label: 'Prompt Logs', icon: FiClock },
  ]

  return (
    <>
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/20 z-30 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}
      <aside className={cn('fixed md:sticky top-14 left-0 z-30 h-[calc(100vh-3.5rem)] w-56 backdrop-blur-[16px] bg-white/70 border-r border-white/[0.18] transition-transform duration-200 md:translate-x-0', sidebarOpen ? 'translate-x-0' : '-translate-x-full')}>
        <nav className="flex flex-col gap-1 p-3 pt-4">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => { setActiveScreen(item.key); setSidebarOpen(false) }}
              className={cn('flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200', activeScreen === item.key ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:bg-secondary hover:text-foreground')}
            >
              <item.icon className="h-4 w-4 flex-shrink-0" />
              {item.label}
            </button>
          ))}
        </nav>
        <Separator className="mx-3 my-2" />
        <div className="p-3">
          <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider mb-2 px-3">Agents</p>
          <AgentStatusList activeAgentId={null} />
        </div>
      </aside>
    </>
  )
}

// --- Agent Status Display ---
function AgentStatusList({ activeAgentId }: { activeAgentId: string | null }) {
  const agents = [
    { id: COORDINATOR_AGENT_ID, name: 'Media Coordinator', purpose: 'Prompt refinement & tagging' },
    { id: IMAGE_AGENT_ID, name: 'Image Generation', purpose: 'AI image creation' },
    { id: VIDEO_AGENT_ID, name: 'Video Generation', purpose: 'AI video creation' },
    { id: LIBRARY_AGENT_ID, name: 'Media Library', purpose: 'Search & filter assets' },
  ]
  return (
    <div className="space-y-1.5">
      {agents.map((agent) => (
        <div key={agent.id} className={cn('flex items-center gap-2 px-3 py-1.5 rounded-md text-xs transition-all', activeAgentId === agent.id ? 'bg-primary/10 text-primary' : 'text-muted-foreground')}>
          <div className={cn('h-1.5 w-1.5 rounded-full flex-shrink-0', activeAgentId === agent.id ? 'bg-primary animate-pulse' : 'bg-muted-foreground/40')} />
          <div className="min-w-0">
            <p className="font-medium truncate">{agent.name}</p>
            <p className="text-[10px] opacity-70 truncate">{agent.purpose}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

// --- Dashboard Screen ---
function DashboardScreen({
  generatedAssets,
  activeSection,
  setActiveSection,
  setActiveScreen,
  setSelectedAsset,
  setDetailOpen,
}: {
  generatedAssets: GeneratedAsset[]
  activeSection: string
  setActiveSection: (s: 'brand_partners' | 'gyftr') => void
  setActiveScreen: (s: 'dashboard' | 'generate' | 'library' | 'logs') => void
  setSelectedAsset: (a: GeneratedAsset) => void
  setDetailOpen: (v: boolean) => void
}) {
  const brandPartnerAssets = generatedAssets.filter((a) => a.section === 'brand_partners')
  const gyftrAssets = generatedAssets.filter((a) => a.section === 'gyftr')
  const recentAssets = [...generatedAssets].sort((a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()).slice(0, 5)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Dashboard</h2>
          <p className="text-sm text-muted-foreground mt-1">Overview of your media assets and recent activity</p>
        </div>
        <Button onClick={() => setActiveScreen('generate')} className="gap-2">
          <FiPlus className="h-4 w-4" />
          Generate New
        </Button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <GlassCard className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <FiImage className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-foreground">{generatedAssets.length}</p>
              <p className="text-xs text-muted-foreground">Total Assets</p>
            </div>
          </div>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <FiFolder className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-foreground">{brandPartnerAssets.length}</p>
              <p className="text-xs text-muted-foreground">Brand Partners</p>
            </div>
          </div>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-pink-500/10 flex items-center justify-center">
              <FiStar className="h-5 w-5 text-pink-500" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-foreground">{gyftrAssets.length}</p>
              <p className="text-xs text-muted-foreground">Gyftr.com</p>
            </div>
          </div>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
              <FiTrendingUp className="h-5 w-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-foreground">{generatedAssets.filter((a) => a.status === 'saved').length}</p>
              <p className="text-xs text-muted-foreground">Saved Assets</p>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Section Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <GlassCard
          className="p-6 hover:shadow-lg transition-all duration-300 hover:scale-[1.01]"
          onClick={() => { setActiveSection('brand_partners'); setActiveScreen('library') }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold tracking-tight">Brand Partners</h3>
            <Badge variant="secondary" className="text-xs">{brandPartnerAssets.length} assets</Badge>
          </div>
          <div className="grid grid-cols-4 gap-2 mb-4">
            {[0, 1, 2, 3].map((i) => {
              const asset = brandPartnerAssets[i]
              return (
                <div key={i} className="aspect-square rounded-lg bg-muted/50 overflow-hidden">
                  {asset?.imageUrl ? (
                    <img src={asset.imageUrl} alt={asset.brand} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <FiImage className="h-5 w-5 text-muted-foreground/40" />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">HDFC, SBI, Amazon Pay & more</p>
            <div className="flex items-center gap-1 text-xs text-primary font-medium">
              View All <FiChevronRight className="h-3 w-3" />
            </div>
          </div>
        </GlassCard>

        <GlassCard
          className="p-6 hover:shadow-lg transition-all duration-300 hover:scale-[1.01]"
          onClick={() => { setActiveSection('gyftr'); setActiveScreen('library') }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold tracking-tight">Gyftr.com</h3>
            <Badge variant="secondary" className="text-xs">{gyftrAssets.length} assets</Badge>
          </div>
          <div className="grid grid-cols-4 gap-2 mb-4">
            {[0, 1, 2, 3].map((i) => {
              const asset = gyftrAssets[i]
              return (
                <div key={i} className="aspect-square rounded-lg bg-muted/50 overflow-hidden">
                  {asset?.imageUrl ? (
                    <img src={asset.imageUrl} alt={asset.brand} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <FiImage className="h-5 w-5 text-muted-foreground/40" />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Gyftr.com branded content</p>
            <div className="flex items-center gap-1 text-xs text-primary font-medium">
              View All <FiChevronRight className="h-3 w-3" />
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Recent Activity */}
      <GlassCard className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold tracking-tight">Recent Activity</h3>
          <Button variant="ghost" size="sm" className="text-xs gap-1" onClick={() => setActiveScreen('logs')}>
            View All <FiChevronRight className="h-3 w-3" />
          </Button>
        </div>
        {recentAssets.length === 0 ? (
          <div className="text-center py-8">
            <FiImage className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No assets generated yet. Create your first one!</p>
            <Button size="sm" className="mt-3 gap-2" onClick={() => setActiveScreen('generate')}>
              <FiPlus className="h-3 w-3" /> Generate Media
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {recentAssets.map((asset) => (
              <div
                key={asset.id}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer"
                onClick={() => { setSelectedAsset(asset); setDetailOpen(true) }}
              >
                <div className="h-12 w-12 rounded-lg overflow-hidden flex-shrink-0 bg-muted relative">
                  {asset.mediaType === 'video' && asset.videoUrl ? (
                    <video src={asset.videoUrl} muted className="w-full h-full object-cover" />
                  ) : asset.imageUrl ? (
                    <img src={asset.imageUrl} alt={asset.brand} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      {asset.mediaType === 'video' ? <FiVideo className="h-4 w-4 text-muted-foreground/40" /> : <FiImage className="h-4 w-4 text-muted-foreground/40" />}
                    </div>
                  )}
                  {asset.mediaType === 'video' && (
                    <div className="absolute bottom-0.5 right-0.5"><FiVideo className="h-3 w-3 text-white drop-shadow" /></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate text-foreground">{asset.originalPrompt}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Badge variant="outline" className="text-[10px] h-5">{asset.brand}</Badge>
                    <span className="text-[10px] text-muted-foreground">{formatDate(asset.generatedAt)}</span>
                  </div>
                </div>
                <Badge variant={asset.status === 'saved' ? 'default' : 'secondary'} className="text-[10px] flex-shrink-0">
                  {asset.status === 'saved' ? 'Saved' : 'Generated'}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  )
}

// --- Generate Media Screen ---
function GenerateScreen({
  generatedAssets,
  setGeneratedAssets,
  activeSection,
  activeAgentId,
  setActiveAgentId,
}: {
  generatedAssets: GeneratedAsset[]
  setGeneratedAssets: React.Dispatch<React.SetStateAction<GeneratedAsset[]>>
  activeSection: string
  activeAgentId: string | null
  setActiveAgentId: (id: string | null) => void
}) {
  const [prompt, setPrompt] = useState('')
  const [selectedBrand, setSelectedBrand] = useState('')
  const [selectedThemes, setSelectedThemes] = useState<string[]>([])
  const [selectedFestivals, setSelectedFestivals] = useState<string[]>([])
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image')
  const [selectedModel, setSelectedModel] = useState('dall-e-3')
  const [customModelApi, setCustomModelApi] = useState('')
  const [showModelSettings, setShowModelSettings] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationStep, setGenerationStep] = useState('')
  const [generationProgress, setGenerationProgress] = useState(0)
  const [currentGeneration, setCurrentGeneration] = useState<GeneratedAsset | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [promptExpanded, setPromptExpanded] = useState(false)

  const currentModelOptions = mediaType === 'image' ? IMAGE_MODEL_OPTIONS : VIDEO_MODEL_OPTIONS

  // Reset model when media type changes
  const handleMediaTypeChange = (type: 'image' | 'video') => {
    setMediaType(type)
    setSelectedModel(type === 'image' ? 'dall-e-3' : 'sora')
  }

  const toggleTheme = (theme: string) => {
    setSelectedThemes((prev) => prev.includes(theme) ? prev.filter((t) => t !== theme) : [...prev, theme])
  }

  const toggleFestival = (festival: string) => {
    setSelectedFestivals((prev) => prev.includes(festival) ? prev.filter((f) => f !== festival) : [...prev, festival])
  }

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setErrorMessage('Please enter a prompt describing the media you want to create.')
      return
    }
    if (!selectedBrand) {
      setErrorMessage('Please select a brand.')
      return
    }

    setErrorMessage('')
    setIsGenerating(true)
    setCurrentGeneration(null)
    setGenerationProgress(10)

    try {
      // Step 1: Coordinator
      setGenerationStep('Refining prompt & generating metadata tags...')
      setActiveAgentId(COORDINATOR_AGENT_ID)
      setGenerationProgress(20)

      const coordinatorMessage = `Generate ${mediaType} media for the following:\nPrompt: ${prompt}\nBrand: ${selectedBrand}\nSection: ${activeSection === 'brand_partners' ? 'Brand Partners' : 'Gyftr.com'}\nThemes: ${selectedThemes.join(', ') || 'General'}\nFestivals: ${selectedFestivals.join(', ') || 'None'}\nMedia Type: ${mediaType}\nModel: ${selectedModel}`

      const coordResult = await callAIAgent(coordinatorMessage, COORDINATOR_AGENT_ID)
      setGenerationProgress(50)

      const coordData = coordResult?.response?.result || {}
      const refinedPrompt = coordData?.refined_prompt || prompt
      const brandTag = coordData?.brand_tag || selectedBrand
      const themeTags = parseTags(coordData?.theme_tags)
      const festivalTags = parseTags(coordData?.festival_tags)
      const descriptiveTags = parseTags(coordData?.descriptive_tags)
      const category = coordData?.category || 'General'
      const metadataSummary = coordData?.metadata_summary || ''

      // Step 2: Image or Video Generation
      const isVideo = mediaType === 'video'
      const generationAgentId = isVideo ? VIDEO_AGENT_ID : IMAGE_AGENT_ID
      setGenerationStep(isVideo ? 'Generating AI video...' : 'Generating AI image...')
      setActiveAgentId(generationAgentId)
      setGenerationProgress(65)

      const mediaResult = await callAIAgent(refinedPrompt, generationAgentId)
      setGenerationProgress(90)

      const mediaFiles = mediaResult?.module_outputs?.artifact_files || []
      const mediaUrl = Array.isArray(mediaFiles) && mediaFiles.length > 0 ? mediaFiles[0]?.file_url : ''
      const mediaData = mediaResult?.response?.result || {}
      const mediaDescription = mediaData?.image_description || mediaData?.video_description || ''
      const styleNotes = mediaData?.style_notes || ''

      const newAsset: GeneratedAsset = {
        id: generateId(),
        imageUrl: isVideo ? '' : (mediaUrl || ''),
        videoUrl: isVideo ? (mediaUrl || '') : '',
        mediaType,
        modelSource: selectedModel,
        originalPrompt: prompt,
        refinedPrompt,
        brand: brandTag,
        section: activeSection,
        themeTags: themeTags.length > 0 ? themeTags : selectedThemes,
        festivalTags: festivalTags.length > 0 ? festivalTags : selectedFestivals,
        descriptiveTags,
        category,
        metadataSummary,
        imageDescription: mediaDescription,
        styleNotes,
        generatedAt: new Date().toISOString(),
        status: 'generated',
      }

      setCurrentGeneration(newAsset)
      setGenerationProgress(100)
      setGenerationStep('Generation complete!')
    } catch (err) {
      setErrorMessage('An error occurred during generation. Please try again.')
    } finally {
      setIsGenerating(false)
      setActiveAgentId(null)
    }
  }

  const handleSave = () => {
    if (currentGeneration) {
      const saved = { ...currentGeneration, status: 'saved' as const }
      setGeneratedAssets((prev) => [saved, ...prev])
      setCurrentGeneration(saved)
    }
  }

  const handleRegenerate = () => {
    handleGenerate()
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Generate Media</h2>
        <p className="text-sm text-muted-foreground mt-1">Create AI-powered marketing assets for {activeSection === 'brand_partners' ? 'Brand Partners' : 'Gyftr.com'}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: Input Form */}
        <div className="lg:col-span-3 space-y-5">
          <GlassCard className="p-6">
            <div className="space-y-5">
              {/* Prompt */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Prompt</Label>
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe the marketing asset you want to create..."
                  className="min-h-[120px] resize-none bg-white/50"
                  disabled={isGenerating}
                />
              </div>

              {/* Brand */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Brand</Label>
                <Select value={selectedBrand} onValueChange={setSelectedBrand} disabled={isGenerating}>
                  <SelectTrigger className="bg-white/50">
                    <SelectValue placeholder="Select a brand" />
                  </SelectTrigger>
                  <SelectContent>
                    {BRANDS.map((brand) => (
                      <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Themes */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Themes</Label>
                <div className="flex flex-wrap gap-2">
                  {THEMES.map((theme) => (
                    <Badge
                      key={theme}
                      variant={selectedThemes.includes(theme) ? 'default' : 'outline'}
                      className={cn('cursor-pointer transition-all duration-200 select-none', selectedThemes.includes(theme) ? 'shadow-sm' : 'hover:bg-secondary')}
                      onClick={() => !isGenerating && toggleTheme(theme)}
                    >
                      {theme}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Festivals */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Festivals</Label>
                <div className="flex flex-wrap gap-2">
                  {FESTIVALS.map((festival) => (
                    <Badge
                      key={festival}
                      variant={selectedFestivals.includes(festival) ? 'default' : 'outline'}
                      className={cn('cursor-pointer transition-all duration-200 select-none', selectedFestivals.includes(festival) ? 'shadow-sm' : 'hover:bg-secondary')}
                      onClick={() => !isGenerating && toggleFestival(festival)}
                    >
                      {festival}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Media Type Toggle */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Media Type</Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={mediaType === 'image' ? 'default' : 'outline'}
                    size="sm"
                    className="flex-1 gap-2"
                    onClick={() => handleMediaTypeChange('image')}
                    disabled={isGenerating}
                  >
                    <FiImage className="h-4 w-4" /> Image
                  </Button>
                  <Button
                    type="button"
                    variant={mediaType === 'video' ? 'default' : 'outline'}
                    size="sm"
                    className="flex-1 gap-2"
                    onClick={() => handleMediaTypeChange('video')}
                    disabled={isGenerating}
                  >
                    <FiVideo className="h-4 w-4" /> Video
                  </Button>
                </div>
              </div>

              {/* Model Source Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">
                    {mediaType === 'image' ? 'Image' : 'Video'} Model Source
                  </Label>
                  <button
                    type="button"
                    onClick={() => setShowModelSettings(!showModelSettings)}
                    className="text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1"
                  >
                    <FiSettings className="h-3 w-3" /> Configure
                  </button>
                </div>
                <Select value={selectedModel} onValueChange={setSelectedModel} disabled={isGenerating}>
                  <SelectTrigger className="bg-white/50">
                    <SelectValue placeholder="Select model source" />
                  </SelectTrigger>
                  <SelectContent>
                    {currentModelOptions.map((model) => (
                      <SelectItem key={model.value} value={model.value}>
                        <span className="flex items-center gap-2">
                          {model.label}
                          <span className="text-[10px] text-muted-foreground">({model.provider})</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {showModelSettings && selectedModel === 'custom' && (
                  <div className="space-y-2 p-3 rounded-lg bg-secondary/30 border border-border">
                    <Label className="text-xs font-medium">Custom API Endpoint</Label>
                    <Input
                      value={customModelApi}
                      onChange={(e) => setCustomModelApi(e.target.value)}
                      placeholder="https://api.your-model.com/v1/generate"
                      className="text-xs bg-white/50"
                      disabled={isGenerating}
                    />
                    <p className="text-[10px] text-muted-foreground">
                      Enter your custom model API endpoint. Ensure it accepts prompt-based generation requests.
                    </p>
                  </div>
                )}
                {showModelSettings && selectedModel !== 'custom' && (
                  <div className="p-3 rounded-lg bg-secondary/30 border border-border">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Provider:</span>
                      <span className="font-medium">{currentModelOptions.find(m => m.value === selectedModel)?.provider}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs mt-1">
                      <span className="text-muted-foreground">Model:</span>
                      <span className="font-medium">{selectedModel}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-2">
                      You can switch models at any time. Each model may produce different visual styles and quality levels.
                    </p>
                  </div>
                )}
              </div>

              {/* Error */}
              {errorMessage && (
                <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">
                  {errorMessage}
                </div>
              )}

              {/* Generate Button */}
              <Button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full h-12 text-sm font-semibold gap-2"
                size="lg"
              >
                {isGenerating ? (
                  <>
                    <FiRefreshCw className="h-4 w-4 animate-spin" />
                    {generationStep || 'Processing...'}
                  </>
                ) : (
                  <>
                    <FiZap className="h-4 w-4" />
                    Generate & Tag {mediaType === 'image' ? 'Image' : 'Video'}
                  </>
                )}
              </Button>
            </div>
          </GlassCard>
        </div>

        {/* Right: Preview/Result */}
        <div className="lg:col-span-2">
          <GlassCard className="p-6 min-h-[500px] flex flex-col">
            {isGenerating ? (
              <div className="flex-1 flex flex-col items-center justify-center space-y-6">
                <div className="w-full space-y-3">
                  <Skeleton className="w-full aspect-[4/3] rounded-lg" />
                  <div className="flex gap-2">
                    <Skeleton className="h-6 w-20 rounded-full" />
                    <Skeleton className="h-6 w-16 rounded-full" />
                    <Skeleton className="h-6 w-24 rounded-full" />
                  </div>
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
                <div className="w-full space-y-2">
                  <Progress value={generationProgress} className="h-2" />
                  <p className="text-xs text-muted-foreground text-center">{generationStep}</p>
                </div>
              </div>
            ) : currentGeneration ? (
              <div className="flex-1 space-y-4">
                {/* Media Preview */}
                <div className="aspect-[4/3] rounded-lg overflow-hidden bg-muted">
                  {currentGeneration.mediaType === 'video' && currentGeneration.videoUrl ? (
                    <video src={currentGeneration.videoUrl} controls className="w-full h-full object-cover" />
                  ) : currentGeneration.imageUrl ? (
                    <img src={currentGeneration.imageUrl} alt="Generated media" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground">
                      {currentGeneration.mediaType === 'video' ? (
                        <FiVideo className="h-12 w-12 mb-2 opacity-40" />
                      ) : (
                        <FiImage className="h-12 w-12 mb-2 opacity-40" />
                      )}
                      <p className="text-xs">{currentGeneration.mediaType === 'video' ? 'Video' : 'Image'} generated (URL may be processing)</p>
                    </div>
                  )}
                </div>

                {/* Tags */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className="bg-primary text-primary-foreground">{currentGeneration.brand}</Badge>
                    <Badge variant="outline" className="text-xs">{currentGeneration.category}</Badge>
                    <Badge variant="secondary" className="text-[10px] gap-1">
                      {currentGeneration.mediaType === 'video' ? <FiVideo className="h-2.5 w-2.5" /> : <FiImage className="h-2.5 w-2.5" />}
                      {currentModelOptions.find(m => m.value === currentGeneration.modelSource)?.label || currentGeneration.modelSource}
                    </Badge>
                  </div>
                  {currentGeneration.themeTags.length > 0 && (
                    <div className="flex items-center gap-1 flex-wrap">
                      <FiTag className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                      {currentGeneration.themeTags.map((t) => (
                        <Badge key={t} variant="secondary" className="text-[10px]">{t}</Badge>
                      ))}
                    </div>
                  )}
                  {currentGeneration.festivalTags.length > 0 && (
                    <div className="flex items-center gap-1 flex-wrap">
                      <FiStar className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                      {currentGeneration.festivalTags.map((f) => (
                        <Badge key={f} variant="secondary" className="text-[10px]">{f}</Badge>
                      ))}
                    </div>
                  )}
                  {currentGeneration.descriptiveTags.length > 0 && (
                    <div className="flex items-center gap-1 flex-wrap">
                      <FiLayers className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                      {currentGeneration.descriptiveTags.map((d) => (
                        <Badge key={d} variant="outline" className="text-[10px]">{d}</Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* Metadata Summary */}
                {currentGeneration.metadataSummary && (
                  <div className="text-xs text-muted-foreground bg-secondary/50 rounded-lg p-3">
                    {renderMarkdown(currentGeneration.metadataSummary)}
                  </div>
                )}

                {/* Prompt Log Collapsible */}
                <div>
                  <button
                    onClick={() => setPromptExpanded(!promptExpanded)}
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors w-full"
                  >
                    {promptExpanded ? <FiChevronDown className="h-3 w-3" /> : <FiChevronRight className="h-3 w-3" />}
                    Prompt Details
                  </button>
                  {promptExpanded && (
                    <div className="mt-2 space-y-2 text-xs bg-secondary/30 rounded-lg p-3">
                      <div>
                        <p className="font-medium text-foreground mb-1">Original Prompt</p>
                        <p className="text-muted-foreground">{currentGeneration.originalPrompt}</p>
                      </div>
                      <Separator />
                      <div>
                        <p className="font-medium text-foreground mb-1">Refined Prompt</p>
                        <p className="text-muted-foreground">{currentGeneration.refinedPrompt}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <Button
                    onClick={handleSave}
                    disabled={currentGeneration.status === 'saved'}
                    className="flex-1 gap-1"
                    size="sm"
                  >
                    {currentGeneration.status === 'saved' ? (
                      <><FiLayers className="h-3 w-3" /> Saved</>
                    ) : (
                      <><FiDownload className="h-3 w-3" /> Accept & Save</>
                    )}
                  </Button>
                  <Button variant="outline" onClick={handleRegenerate} size="sm" className="gap-1">
                    <FiRefreshCw className="h-3 w-3" /> Regenerate
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center">
                <div className="h-24 w-24 rounded-2xl border-2 border-dashed border-muted-foreground/30 flex items-center justify-center mb-4">
                  <FiImage className="h-10 w-10 text-muted-foreground/30" />
                </div>
                <p className="text-sm font-medium text-muted-foreground">Your generated media will appear here</p>
                <p className="text-xs text-muted-foreground/70 mt-1 max-w-[220px]">Fill in the form and click Generate to create AI-powered marketing assets</p>
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  )
}

// --- Media Library Screen ---
function LibraryScreen({
  generatedAssets,
  activeSection,
  setSelectedAsset,
  setDetailOpen,
  setActiveScreen,
  activeAgentId,
  setActiveAgentId,
}: {
  generatedAssets: GeneratedAsset[]
  activeSection: string
  setSelectedAsset: (a: GeneratedAsset) => void
  setDetailOpen: (v: boolean) => void
  setActiveScreen: (s: 'dashboard' | 'generate' | 'library' | 'logs') => void
  activeAgentId: string | null
  setActiveAgentId: (id: string | null) => void
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [searchSummary, setSearchSummary] = useState('')
  const [searchSuggestions, setSearchSuggestions] = useState('')
  const [brandFilters, setBrandFilters] = useState<string[]>([])
  const [themeFilters, setThemeFilters] = useState<string[]>([])
  const [festivalFilters, setFestivalFilters] = useState<string[]>([])
  const [showFilters, setShowFilters] = useState(false)

  const handleSearch = async () => {
    if (!searchQuery.trim()) return
    setIsSearching(true)
    setActiveAgentId(LIBRARY_AGENT_ID)
    setSearchSummary('')
    setSearchSuggestions('')

    try {
      const searchResult = await callAIAgent(searchQuery, LIBRARY_AGENT_ID)
      const searchData = searchResult?.response?.result || {}

      setSearchSummary(searchData?.search_summary || '')
      setSearchSuggestions(searchData?.suggested_refinements || '')

      const brandFilter = searchData?.brand_filter || ''
      const themeFilter = searchData?.theme_filter || ''
      const festivalFilter = searchData?.festival_filter || ''

      if (brandFilter && brandFilter !== 'None' && brandFilter !== 'none') {
        setBrandFilters(parseTags(brandFilter))
      }
      if (themeFilter && themeFilter !== 'None' && themeFilter !== 'none') {
        setThemeFilters(parseTags(themeFilter))
      }
      if (festivalFilter && festivalFilter !== 'None' && festivalFilter !== 'none') {
        setFestivalFilters(parseTags(festivalFilter))
      }
    } catch {
      setSearchSummary('Search encountered an error. Please try again.')
    } finally {
      setIsSearching(false)
      setActiveAgentId(null)
    }
  }

  const clearFilters = () => {
    setBrandFilters([])
    setThemeFilters([])
    setFestivalFilters([])
    setSearchQuery('')
    setSearchSummary('')
    setSearchSuggestions('')
  }

  const toggleBrandFilter = (brand: string) => {
    setBrandFilters((prev) => prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand])
  }

  const toggleThemeFilter = (theme: string) => {
    setThemeFilters((prev) => prev.includes(theme) ? prev.filter((t) => t !== theme) : [...prev, theme])
  }

  const toggleFestivalFilter = (festival: string) => {
    setFestivalFilters((prev) => prev.includes(festival) ? prev.filter((f) => f !== festival) : [...prev, festival])
  }

  // Filter assets
  const filteredAssets = generatedAssets.filter((asset) => {
    if (asset.section !== activeSection) return false
    if (brandFilters.length > 0 && !brandFilters.some((b) => asset.brand.toLowerCase().includes(b.toLowerCase()))) return false
    if (themeFilters.length > 0 && !themeFilters.some((t) => asset.themeTags.some((at) => at.toLowerCase().includes(t.toLowerCase())))) return false
    if (festivalFilters.length > 0 && !festivalFilters.some((f) => asset.festivalTags.some((af) => af.toLowerCase().includes(f.toLowerCase())))) return false
    return true
  })

  const hasActiveFilters = brandFilters.length > 0 || themeFilters.length > 0 || festivalFilters.length > 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Media Library</h2>
          <p className="text-sm text-muted-foreground mt-1">{activeSection === 'brand_partners' ? 'Brand Partners' : 'Gyftr.com'} assets</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-1 md:hidden" onClick={() => setShowFilters(!showFilters)}>
            <FiTag className="h-3 w-3" /> Filters
          </Button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Filters */}
        <div className={cn('w-full md:w-64 flex-shrink-0 space-y-4', showFilters ? 'block' : 'hidden md:block')}>
          {/* AI Search */}
          <GlassCard className="p-4">
            <Label className="text-xs font-medium mb-2 block">AI-Powered Search</Label>
            <div className="flex gap-2">
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search assets with AI..."
                className="text-sm bg-white/50"
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                disabled={isSearching}
              />
              <Button size="icon" variant="outline" onClick={handleSearch} disabled={isSearching}>
                {isSearching ? <FiRefreshCw className="h-4 w-4 animate-spin" /> : <FiSearch className="h-4 w-4" />}
              </Button>
            </div>
            {searchSummary && (
              <div className="mt-2 p-2 rounded-md bg-primary/5 text-xs text-foreground">
                {renderMarkdown(searchSummary)}
              </div>
            )}
            {searchSuggestions && (
              <div className="mt-2 p-2 rounded-md bg-secondary/50 text-xs text-muted-foreground">
                <p className="font-medium mb-1">Suggestions:</p>
                {renderMarkdown(searchSuggestions)}
              </div>
            )}
          </GlassCard>

          {/* Brand Filters */}
          <GlassCard className="p-4">
            <Label className="text-xs font-medium mb-2 block">Brands</Label>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {BRANDS.map((brand) => (
                <div key={brand} className="flex items-center gap-2">
                  <Checkbox
                    id={`brand-${brand}`}
                    checked={brandFilters.includes(brand)}
                    onCheckedChange={() => toggleBrandFilter(brand)}
                  />
                  <label htmlFor={`brand-${brand}`} className="text-xs cursor-pointer">{brand}</label>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Theme Chips */}
          <GlassCard className="p-4">
            <Label className="text-xs font-medium mb-2 block">Themes</Label>
            <div className="flex flex-wrap gap-1.5">
              {THEMES.map((theme) => (
                <Badge
                  key={theme}
                  variant={themeFilters.includes(theme) ? 'default' : 'outline'}
                  className="text-[10px] cursor-pointer select-none"
                  onClick={() => toggleThemeFilter(theme)}
                >
                  {theme}
                </Badge>
              ))}
            </div>
          </GlassCard>

          {/* Festival Chips */}
          <GlassCard className="p-4">
            <Label className="text-xs font-medium mb-2 block">Festivals</Label>
            <div className="flex flex-wrap gap-1.5">
              {FESTIVALS.map((fest) => (
                <Badge
                  key={fest}
                  variant={festivalFilters.includes(fest) ? 'default' : 'outline'}
                  className="text-[10px] cursor-pointer select-none"
                  onClick={() => toggleFestivalFilter(fest)}
                >
                  {fest}
                </Badge>
              ))}
            </div>
          </GlassCard>

          {/* Clear */}
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" className="w-full text-xs gap-1" onClick={clearFilters}>
              <FiX className="h-3 w-3" /> Clear Filters
            </Button>
          )}
        </div>

        {/* Main Grid */}
        <div className="flex-1 min-w-0">
          {hasActiveFilters && (
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              <span className="text-xs text-muted-foreground">Active filters:</span>
              {brandFilters.map((b) => (
                <Badge key={b} variant="default" className="text-[10px] gap-1">
                  {b} <FiX className="h-2.5 w-2.5 cursor-pointer" onClick={() => toggleBrandFilter(b)} />
                </Badge>
              ))}
              {themeFilters.map((t) => (
                <Badge key={t} variant="secondary" className="text-[10px] gap-1">
                  {t} <FiX className="h-2.5 w-2.5 cursor-pointer" onClick={() => toggleThemeFilter(t)} />
                </Badge>
              ))}
              {festivalFilters.map((f) => (
                <Badge key={f} variant="outline" className="text-[10px] gap-1">
                  {f} <FiX className="h-2.5 w-2.5 cursor-pointer" onClick={() => toggleFestivalFilter(f)} />
                </Badge>
              ))}
            </div>
          )}

          {filteredAssets.length === 0 ? (
            <GlassCard className="p-12 text-center">
              <FiImage className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-sm font-medium text-muted-foreground mb-1">No media assets found</p>
              <p className="text-xs text-muted-foreground/70 mb-4">
                {hasActiveFilters ? 'Try adjusting your filters or search query.' : 'Generate your first asset to see it here!'}
              </p>
              {!hasActiveFilters && (
                <Button size="sm" className="gap-2" onClick={() => setActiveScreen('generate')}>
                  <FiPlus className="h-3 w-3" /> Generate Media
                </Button>
              )}
            </GlassCard>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredAssets.map((asset) => (
                <GlassCard
                  key={asset.id}
                  className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:scale-[1.02] group"
                  onClick={() => { setSelectedAsset(asset); setDetailOpen(true) }}
                >
                  <div className="aspect-[4/3] relative overflow-hidden bg-muted">
                    {asset.mediaType === 'video' && asset.videoUrl ? (
                      <video src={asset.videoUrl} muted className="w-full h-full object-cover" />
                    ) : asset.imageUrl ? (
                      <img src={asset.imageUrl} alt={asset.brand} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        {asset.mediaType === 'video' ? <FiVideo className="h-8 w-8 text-muted-foreground/30" /> : <FiImage className="h-8 w-8 text-muted-foreground/30" />}
                      </div>
                    )}
                    <div className="absolute top-2 left-2 flex gap-1">
                      <Badge className="bg-primary text-primary-foreground text-[10px] shadow-md">{asset.brand}</Badge>
                      {asset.mediaType === 'video' && (
                        <Badge className="bg-accent text-accent-foreground text-[10px] shadow-md gap-0.5"><FiVideo className="h-2.5 w-2.5" /> Video</Badge>
                      )}
                    </div>
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Button variant="secondary" size="sm" className="gap-1">
                        <FiEye className="h-3 w-3" /> View Details
                      </Button>
                    </div>
                  </div>
                  <div className="p-3 space-y-2">
                    <div className="flex items-center gap-1 flex-wrap">
                      {asset.themeTags.slice(0, 2).map((t) => (
                        <Badge key={t} variant="secondary" className="text-[10px]">{t}</Badge>
                      ))}
                      {asset.festivalTags.slice(0, 1).map((f) => (
                        <Badge key={f} variant="outline" className="text-[10px]">{f}</Badge>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">{formatDate(asset.generatedAt)}</p>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// --- Asset Detail Modal ---
function AssetDetailModal({
  asset,
  open,
  onClose,
  onDelete,
  setActiveScreen,
}: {
  asset: GeneratedAsset | null
  open: boolean
  onClose: () => void
  onDelete: (id: string) => void
  setActiveScreen: (s: 'dashboard' | 'generate' | 'library' | 'logs') => void
}) {
  const [showPromptLog, setShowPromptLog] = useState(false)

  if (!asset) return null

  const handleDownload = () => {
    const url = asset.mediaType === 'video' ? asset.videoUrl : asset.imageUrl
    if (url) {
      const ext = asset.mediaType === 'video' ? 'mp4' : 'png'
      const a = document.createElement('a')
      a.href = url
      a.download = `${asset.brand}-${asset.category}-${asset.id}.${ext}`
      a.target = '_blank'
      a.rel = 'noopener noreferrer'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden p-0">
        <DialogHeader className="sr-only">
          <DialogTitle>Asset Detail</DialogTitle>
          <DialogDescription>View asset details and metadata</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-5 h-full max-h-[90vh]">
          {/* Media Preview */}
          <div className="md:col-span-3 bg-muted flex items-center justify-center p-4 max-h-[40vh] md:max-h-[90vh]">
            {asset.mediaType === 'video' && asset.videoUrl ? (
              <video src={asset.videoUrl} controls className="max-w-full max-h-full rounded-lg" />
            ) : asset.imageUrl ? (
              <img src={asset.imageUrl} alt={asset.brand} className="max-w-full max-h-full object-contain rounded-lg" />
            ) : (
              <div className="flex flex-col items-center justify-center text-muted-foreground">
                {asset.mediaType === 'video' ? <FiVideo className="h-16 w-16 mb-3 opacity-30" /> : <FiImage className="h-16 w-16 mb-3 opacity-30" />}
                <p className="text-sm">{asset.mediaType === 'video' ? 'Video' : 'Image'} not available</p>
              </div>
            )}
          </div>

          {/* Metadata */}
          <ScrollArea className="md:col-span-2 p-5 max-h-[50vh] md:max-h-[90vh]">
            <div className="space-y-5">
              {/* Brand + Status */}
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className="bg-primary text-primary-foreground text-sm px-3 py-1">{asset.brand}</Badge>
                <Badge variant={asset.status === 'saved' ? 'default' : 'secondary'} className="text-xs">
                  {asset.status === 'saved' ? 'Saved' : 'Generated'}
                </Badge>
              </div>

              {/* Category, Section, Media Type, Model */}
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Category</p>
                <p className="text-sm font-medium">{asset.category}</p>
                <p className="text-xs text-muted-foreground mt-2">Section</p>
                <p className="text-sm font-medium">{asset.section === 'brand_partners' ? 'Brand Partners' : 'Gyftr.com'}</p>
                <p className="text-xs text-muted-foreground mt-2">Media Type</p>
                <div className="flex items-center gap-1.5">
                  {asset.mediaType === 'video' ? <FiVideo className="h-3.5 w-3.5 text-accent" /> : <FiImage className="h-3.5 w-3.5 text-primary" />}
                  <p className="text-sm font-medium capitalize">{asset.mediaType}</p>
                </div>
                <p className="text-xs text-muted-foreground mt-2">Model Source</p>
                <p className="text-sm font-medium">{asset.modelSource || 'Default'}</p>
              </div>

              <Separator />

              {/* Theme Tags */}
              {asset.themeTags.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs text-muted-foreground font-medium">Theme Tags</p>
                  <div className="flex flex-wrap gap-1.5">
                    {asset.themeTags.map((t) => (
                      <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Festival Tags */}
              {asset.festivalTags.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs text-muted-foreground font-medium">Festival Tags</p>
                  <div className="flex flex-wrap gap-1.5">
                    {asset.festivalTags.map((f) => (
                      <Badge key={f} variant="outline" className="text-xs">{f}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Descriptive Tags */}
              {asset.descriptiveTags.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs text-muted-foreground font-medium">Descriptive Tags</p>
                  <div className="flex flex-wrap gap-1.5">
                    {asset.descriptiveTags.map((d) => (
                      <Badge key={d} variant="outline" className="text-[10px]">{d}</Badge>
                    ))}
                  </div>
                </div>
              )}

              <Separator />

              {/* Media Description */}
              {asset.imageDescription && (
                <div className="space-y-1.5">
                  <p className="text-xs text-muted-foreground font-medium">{asset.mediaType === 'video' ? 'Video' : 'Image'} Description</p>
                  <p className="text-sm text-foreground">{asset.imageDescription}</p>
                </div>
              )}

              {/* Style Notes */}
              {asset.styleNotes && (
                <div className="space-y-1.5">
                  <p className="text-xs text-muted-foreground font-medium">Style Notes</p>
                  <p className="text-sm text-foreground">{asset.styleNotes}</p>
                </div>
              )}

              {/* Metadata Summary */}
              {asset.metadataSummary && (
                <div className="space-y-1.5">
                  <p className="text-xs text-muted-foreground font-medium">Metadata Summary</p>
                  <div className="text-sm text-foreground">{renderMarkdown(asset.metadataSummary)}</div>
                </div>
              )}

              <Separator />

              {/* Prompt Log */}
              <div>
                <button
                  onClick={() => setShowPromptLog(!showPromptLog)}
                  className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPromptLog ? <FiChevronDown className="h-3 w-3" /> : <FiChevronRight className="h-3 w-3" />}
                  Prompt Log
                </button>
                {showPromptLog && (
                  <div className="mt-2 space-y-3 bg-secondary/30 rounded-lg p-3">
                    <div>
                      <p className="text-xs font-medium text-foreground mb-1">Original Prompt</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">{asset.originalPrompt}</p>
                    </div>
                    <Separator />
                    <div>
                      <p className="text-xs font-medium text-foreground mb-1">Refined Prompt</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">{asset.refinedPrompt}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Generation Date */}
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground font-medium">Generated</p>
                <p className="text-sm">{formatDateTime(asset.generatedAt)}</p>
              </div>

              <Separator />

              {/* Actions */}
              <div className="flex gap-2">
                <Button size="sm" className="gap-1 flex-1" onClick={handleDownload}>
                  <FiDownload className="h-3 w-3" /> Download
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  className="gap-1"
                  onClick={() => { onDelete(asset.id); onClose() }}
                >
                  <FiTrash2 className="h-3 w-3" /> Delete
                </Button>
              </div>
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// --- Prompt Logs Screen ---
function PromptLogsScreen({
  generatedAssets,
  setSelectedAsset,
  setDetailOpen,
}: {
  generatedAssets: GeneratedAsset[]
  setSelectedAsset: (a: GeneratedAsset) => void
  setDetailOpen: (v: boolean) => void
}) {
  const [logSearchQuery, setLogSearchQuery] = useState('')
  const [sortField, setSortField] = useState<'date' | 'brand'>('date')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  const filteredLogs = generatedAssets
    .filter((a) => {
      if (!logSearchQuery.trim()) return true
      const q = logSearchQuery.toLowerCase()
      return (
        a.originalPrompt.toLowerCase().includes(q) ||
        a.refinedPrompt.toLowerCase().includes(q) ||
        a.brand.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      )
    })
    .sort((a, b) => {
      if (sortField === 'date') {
        const diff = new Date(a.generatedAt).getTime() - new Date(b.generatedAt).getTime()
        return sortDir === 'desc' ? -diff : diff
      }
      const diff = a.brand.localeCompare(b.brand)
      return sortDir === 'desc' ? -diff : diff
    })

  const handleExportCSV = () => {
    const headers = ['Date', 'Original Prompt', 'Refined Prompt', 'Brand', 'Section', 'Media Type', 'Model', 'Category', 'Theme Tags', 'Festival Tags', 'Status']
    const rows = generatedAssets.map((a) => [
      a.generatedAt,
      `"${a.originalPrompt.replace(/"/g, '""')}"`,
      `"${a.refinedPrompt.replace(/"/g, '""')}"`,
      a.brand,
      a.section === 'brand_partners' ? 'Brand Partners' : 'Gyftr.com',
      a.mediaType,
      a.modelSource,
      a.category,
      a.themeTags.join('; '),
      a.festivalTags.join('; '),
      a.status,
    ])

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `gyftr-prompt-logs-${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const toggleSort = (field: 'date' | 'brand') => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir('desc')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Prompt Logs</h2>
          <p className="text-sm text-muted-foreground mt-1">Full traceability of all generation prompts</p>
        </div>
        <Button variant="outline" size="sm" className="gap-1" onClick={handleExportCSV} disabled={generatedAssets.length === 0}>
          <FiDownload className="h-3 w-3" /> Export CSV
        </Button>
      </div>

      {/* Search */}
      <GlassCard className="p-4">
        <Input
          value={logSearchQuery}
          onChange={(e) => setLogSearchQuery(e.target.value)}
          placeholder="Search prompts, brands, categories..."
          className="bg-white/50"
        />
      </GlassCard>

      {filteredLogs.length === 0 ? (
        <GlassCard className="p-12 text-center">
          <FiClock className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
          <p className="text-sm font-medium text-muted-foreground mb-1">No prompt logs yet</p>
          <p className="text-xs text-muted-foreground/70">Logs will appear here after you generate media assets.</p>
        </GlassCard>
      ) : (
        <GlassCard className="overflow-hidden">
          <ScrollArea className="w-full">
            <div className="min-w-[700px]">
              {/* Header */}
              <div className="grid grid-cols-12 gap-3 px-4 py-3 bg-secondary/30 border-b border-border text-xs font-medium text-muted-foreground">
                <button className="col-span-2 flex items-center gap-1 hover:text-foreground text-left" onClick={() => toggleSort('date')}>
                  Date {sortField === 'date' && (sortDir === 'desc' ? <FiChevronDown className="h-3 w-3" /> : <FiChevronRight className="h-3 w-3 -rotate-90" />)}
                </button>
                <div className="col-span-3">Original Prompt</div>
                <div className="col-span-2">Refined Prompt</div>
                <button className="col-span-1 flex items-center gap-1 hover:text-foreground text-left" onClick={() => toggleSort('brand')}>
                  Brand {sortField === 'brand' && (sortDir === 'desc' ? <FiChevronDown className="h-3 w-3" /> : <FiChevronRight className="h-3 w-3 -rotate-90" />)}
                </button>
                <div className="col-span-1">Type</div>
                <div className="col-span-1">Model</div>
                <div className="col-span-1">Status</div>
                <div className="col-span-1">Preview</div>
              </div>

              {/* Rows */}
              {filteredLogs.map((asset) => (
                <div
                  key={asset.id}
                  className="grid grid-cols-12 gap-3 px-4 py-3 border-b border-border/50 hover:bg-secondary/20 cursor-pointer transition-colors items-center text-xs"
                  onClick={() => { setSelectedAsset(asset); setDetailOpen(true) }}
                >
                  <div className="col-span-2 text-muted-foreground">{formatDate(asset.generatedAt)}</div>
                  <div className="col-span-3 truncate text-foreground" title={asset.originalPrompt}>{asset.originalPrompt}</div>
                  <div className="col-span-2 truncate text-muted-foreground" title={asset.refinedPrompt}>{asset.refinedPrompt}</div>
                  <div className="col-span-1">
                    <Badge variant="outline" className="text-[10px]">{asset.brand}</Badge>
                  </div>
                  <div className="col-span-1">
                    <Badge variant="secondary" className="text-[10px] gap-0.5">
                      {asset.mediaType === 'video' ? <FiVideo className="h-2.5 w-2.5" /> : <FiImage className="h-2.5 w-2.5" />}
                      {asset.mediaType === 'video' ? 'Video' : 'Image'}
                    </Badge>
                  </div>
                  <div className="col-span-1 text-muted-foreground truncate text-[10px]" title={asset.modelSource}>{asset.modelSource || '-'}</div>
                  <div className="col-span-1">
                    <Badge variant={asset.status === 'saved' ? 'default' : 'secondary'} className="text-[10px]">
                      {asset.status === 'saved' ? 'Saved' : 'Gen'}
                    </Badge>
                  </div>
                  <div className="col-span-1">
                    <div className="h-8 w-8 rounded overflow-hidden bg-muted flex-shrink-0">
                      {asset.mediaType === 'video' && asset.videoUrl ? (
                        <video src={asset.videoUrl} muted className="w-full h-full object-cover" />
                      ) : asset.imageUrl ? (
                        <img src={asset.imageUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          {asset.mediaType === 'video' ? <FiVideo className="h-3 w-3 text-muted-foreground/40" /> : <FiImage className="h-3 w-3 text-muted-foreground/40" />}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </GlassCard>
      )}
    </div>
  )
}

// --- Main Page Component ---
export default function Page() {
  // Navigation
  const [activeScreen, setActiveScreen] = useState<'dashboard' | 'generate' | 'library' | 'logs'>('dashboard')
  const [activeSection, setActiveSection] = useState<'brand_partners' | 'gyftr'>('brand_partners')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Assets
  const [generatedAssets, setGeneratedAssets] = useState<GeneratedAsset[]>([])

  // Detail Modal
  const [selectedAsset, setSelectedAsset] = useState<GeneratedAsset | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  // Active Agent
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Sample Data Toggle
  const [showSampleData, setShowSampleData] = useState(false)

  // Combine real + sample assets
  const displayAssets = showSampleData ? [...generatedAssets, ...getSampleAssets()] : generatedAssets

  const handleDeleteAsset = (id: string) => {
    setGeneratedAssets((prev) => prev.filter((a) => a.id !== id))
  }

  return (
    <ErrorBoundary>
      <div
        className="min-h-screen font-sans"
        style={{ background: 'linear-gradient(135deg, hsl(30 50% 97%) 0%, hsl(20 45% 95%) 35%, hsl(40 40% 96%) 70%, hsl(15 35% 97%) 100%)' }}
      >
        {/* Top Nav */}
        <TopNav
          activeSection={activeSection}
          setActiveSection={setActiveSection}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />

        <div className="flex">
          {/* Sidebar */}
          <Sidebar
            activeScreen={activeScreen}
            setActiveScreen={setActiveScreen}
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
          />

          {/* Main Content */}
          <main className="flex-1 min-w-0 p-4 md:p-6 lg:p-8">
            {/* Sample Data Toggle */}
            <div className="flex items-center justify-end gap-2 mb-4">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
              <Switch
                id="sample-toggle"
                checked={showSampleData}
                onCheckedChange={setShowSampleData}
              />
            </div>

            {/* Screens */}
            {activeScreen === 'dashboard' && (
              <DashboardScreen
                generatedAssets={displayAssets}
                activeSection={activeSection}
                setActiveSection={setActiveSection}
                setActiveScreen={setActiveScreen}
                setSelectedAsset={setSelectedAsset}
                setDetailOpen={setDetailOpen}
              />
            )}

            {activeScreen === 'generate' && (
              <GenerateScreen
                generatedAssets={displayAssets}
                setGeneratedAssets={setGeneratedAssets}
                activeSection={activeSection}
                activeAgentId={activeAgentId}
                setActiveAgentId={setActiveAgentId}
              />
            )}

            {activeScreen === 'library' && (
              <LibraryScreen
                generatedAssets={displayAssets}
                activeSection={activeSection}
                setSelectedAsset={setSelectedAsset}
                setDetailOpen={setDetailOpen}
                setActiveScreen={setActiveScreen}
                activeAgentId={activeAgentId}
                setActiveAgentId={setActiveAgentId}
              />
            )}

            {activeScreen === 'logs' && (
              <PromptLogsScreen
                generatedAssets={displayAssets}
                setSelectedAsset={setSelectedAsset}
                setDetailOpen={setDetailOpen}
              />
            )}

            {/* Agent Status Footer */}
            <div className="mt-8 md:hidden">
              <GlassCard className="p-3">
                <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider mb-2">Agent Status</p>
                <AgentStatusList activeAgentId={activeAgentId} />
              </GlassCard>
            </div>
          </main>
        </div>

        {/* Asset Detail Modal */}
        <AssetDetailModal
          asset={selectedAsset}
          open={detailOpen}
          onClose={() => setDetailOpen(false)}
          onDelete={handleDeleteAsset}
          setActiveScreen={setActiveScreen}
        />

        {/* FAB - Generate */}
        {activeScreen !== 'generate' && (
          <button
            onClick={() => setActiveScreen('generate')}
            className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 flex items-center justify-center hover:shadow-xl hover:scale-105 transition-all duration-300"
            aria-label="Generate new media"
          >
            <FiPlus className="h-6 w-6" />
          </button>
        )}
      </div>
    </ErrorBoundary>
  )
}

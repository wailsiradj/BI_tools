import { Link } from 'react-router-dom';
import {
    BarChart3, ArrowRight, Check, Database, Shield, Zap,
    Workflow, Layers, Sparkles, PlayCircle, Terminal
} from 'lucide-react';
import { Button } from '@/components/ui/button';

/* ═══════════════════════════════════════════════════════════════════════════
   InsightBI — Ultimate Premium SaaS Landing Page (V3)
   Aesthetics: Zinc + Glassmorphism + Bento Grid + Micro-animations
   Status: Pre-launch / Development Mode
   ═══════════════════════════════════════════════════════════════════════════ */

const LandingPage = () => {
    return (
        <div className="min-h-screen bg-white text-zinc-900 overflow-x-hidden font-sans selection:bg-zinc-900 selection:text-white relative">

            {/* ── STANDARD DESIGN SYSTEM BACKGROUND ── */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/50 to-white" />
            </div>

            {/* ── NAVIGATION ─────────────────────────────────────────── */}
            <nav className="fixed top-0 w-full z-50 px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between px-6 h-16 bg-white/70 backdrop-blur-2xl border border-white/40 rounded-[2rem] shadow-[0_8px_32px_rgba(0,0,0,0.04)]">
                    <Link to="/" className="flex items-center gap-3 group">
                        <div className="w-10 h-10 bg-zinc-900 rounded-2xl flex items-center justify-center shadow-2xl shadow-zinc-900/20 group-hover:scale-105 transition-transform duration-500">
                            <BarChart3 className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-xl font-black tracking-tighter text-zinc-900 leading-none">InsightBI</span>
                    </Link>

                    <div className="hidden lg:flex items-center gap-10 text-[13px] font-bold text-zinc-500 uppercase tracking-widest">
                        <a href="#vision" className="hover:text-zinc-900 transition-all hover:translate-y-[-1px]">Vision</a>
                        <a href="#platform" className="hover:text-zinc-900 transition-all hover:translate-y-[-1px]">Platform</a>
                        <a href="#how" className="hover:text-zinc-900 transition-all hover:translate-y-[-1px]">Process</a>
                        <a href="#pricing" className="hover:text-zinc-900 transition-all hover:translate-y-[-1px]">Early Access</a>
                    </div>

                    <div className="flex items-center gap-4">
                        <Link to="/login" className="hidden sm:block text-sm font-bold text-zinc-500 hover:text-zinc-900 transition-colors uppercase tracking-widest px-4">
                            Login
                        </Link>
                        <Link to="/register">
                            <Button className="bg-zinc-900 hover:bg-black text-white font-bold text-xs uppercase tracking-widest h-11 px-6 rounded-2xl shadow-xl shadow-zinc-900/10 active:scale-95 transition-all">
                                Join Private Beta <ArrowRight className="ml-2 h-3 w-3" />
                            </Button>
                        </Link>
                    </div>
                </div>
            </nav>

            {/* ── HERO SECTION ────────────────────────────────────────── */}
            <section className="relative pt-48 pb-32">
                <div className="max-w-7xl mx-auto px-6 text-center">
                    {/* Announcement Badge */}
                    <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white border border-zinc-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] mb-10 animate-in fade-in slide-in-from-top-4 duration-700">
                        <div className="relative">
                            <div className="w-2 h-2 rounded-full bg-zinc-900 animate-ping absolute" />
                            <div className="w-2 h-2 rounded-full bg-zinc-900 relative" />
                        </div>
                        <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Qodily Labs: Enterprise Intelligence v0.9</span>
                        <div className="w-px h-3 bg-zinc-200" />
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Limited Deployment</span>
                    </div>

                    {/* Headline */}
                    <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] text-zinc-950 mb-8 animate-in ms-blur-in duration-1000">
                        The Future of <br />
                        <span className="text-gradient">Data Intelligence</span>
                    </h1>

                    {/* Description */}
                    <p className="max-w-2xl mx-auto text-lg md:text-xl text-zinc-500 font-medium leading-relaxed mb-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                        Stop juggling disconnected tools. Connect, transform, and visualize your entire business logic in one unified, high-performance workspace.
                    </p>

                    {/* CTA Group */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-24">
                        <Link to="/register">
                            <Button className="relative group bg-zinc-900 hover:bg-black text-white font-bold text-lg h-16 px-10 rounded-[2rem] shadow-2xl shadow-zinc-400 active:scale-95 transition-all">
                                <span className="relative z-10 flex items-center gap-2">
                                    Apply for Early Access <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                                </span>
                            </Button>
                        </Link>
                        <button className="flex items-center gap-3 text-zinc-900 font-bold hover:opacity-70 transition-opacity">
                            <div className="w-12 h-12 rounded-full border border-zinc-200 flex items-center justify-center bg-white shadow-sm">
                                <PlayCircle className="h-5 w-5 fill-zinc-900 text-white" />
                            </div>
                            <span className="text-sm uppercase tracking-widest">Watch Product Vision</span>
                        </button>
                    </div>

                    {/* Hero Visual - Premium Mockup */}
                    <div className="relative max-w-6xl mx-auto">
                        <div className="absolute -inset-10 bg-gradient-to-b from-zinc-200/50 to-transparent rounded-[4rem] blur-[80px] opacity-40" />

                        {/* Interactive UI Cards Popping Out */}
                        <div className="absolute -left-12 top-20 bg-white/80 backdrop-blur-xl border border-white/50 p-4 rounded-3xl shadow-2xl z-20 animate-float hidden xl:block">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="p-2 bg-emerald-50 rounded-xl"><Database className="h-4 w-4 text-emerald-600" /></div>
                                <div>
                                    <p className="text-[10px] font-black uppercase text-zinc-400">Live Data Source</p>
                                    <p className="text-xs font-bold">Main_Cluster_Nodes</p>
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <div className="h-1.5 w-32 bg-zinc-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-400 w-3/4 rounded-full" />
                                </div>
                                <div className="h-1.5 w-24 bg-zinc-100 rounded-full" />
                            </div>
                        </div>

                        <div className="absolute -right-16 bottom-20 bg-zinc-900 border border-zinc-800 p-6 rounded-[2.5rem] shadow-2xl z-20 animate-float hidden xl:block" style={{ animationDelay: '-3s' }}>
                            <p className="text-[9px] font-black uppercase text-zinc-500 tracking-widest mb-4">Real-time Analytics</p>
                            <div className="flex gap-2 items-end h-16">
                                {[30, 60, 45, 90, 70, 40].map((h, i) => (
                                    <div key={i} className="flex-1 w-2.5 bg-zinc-700 rounded-t-sm" style={{ height: `${h}%` }} />
                                ))}
                            </div>
                        </div>

                        {/* Main App Container */}
                        <div className="bg-white rounded-[3rem] p-3 border border-zinc-200 shadow-2xl relative z-10 overflow-hidden">
                            <div className="bg-zinc-50 rounded-[2.5rem] border border-zinc-100 overflow-hidden">
                                <div className="bg-white border-b border-zinc-100 h-14 flex items-center px-8 justify-between">
                                    <div className="flex gap-2">
                                        <div className="w-2.5 h-2.5 rounded-full bg-zinc-200" />
                                        <div className="w-2.5 h-2.5 rounded-full bg-zinc-200" />
                                        <div className="w-2.5 h-2.5 rounded-full bg-zinc-200" />
                                    </div>
                                    <div className="bg-zinc-50 px-12 py-1.5 rounded-full text-[9px] font-mono text-zinc-400 border border-zinc-100">
                                        insightbi.io/workspaces/vanguard-inc
                                    </div>
                                    <div className="w-8 h-8 rounded-full bg-zinc-100 border border-zinc-200" />
                                </div>
                                <div className="p-8 aspect-[16/9] bg-[radial-gradient(#e4e4e7_0.5px,transparent_0.5px)] bg-[size:32px_32px] flex items-center justify-center">
                                    <div className="relative w-full h-full border-2 border-dashed border-zinc-200 rounded-[2rem] flex flex-col items-center justify-center gap-6">
                                        <div className="text-center space-y-4">
                                            <div className="w-16 h-16 bg-white rounded-2xl shadow-xl border border-zinc-100 flex items-center justify-center mx-auto opacity-40">
                                                <Layers className="h-8 w-8 text-zinc-300" />
                                            </div>
                                            <p className="text-sm font-bold text-zinc-300 uppercase tracking-[0.3em]">Canvas Ready for Data Ingestion</p>
                                        </div>

                                        {/* Mock Node connectors */}
                                        <div className="absolute inset-0 overflow-hidden opacity-5">
                                            <div className="absolute top-1/2 left-1/4 w-full h-px bg-zinc-900 rotate-12" />
                                            <div className="absolute top-1/3 right-1/4 w-full h-px bg-zinc-900 -rotate-12" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── BENTO FEATURE GRID ──────────────────────────────────── */}
            <section id="platform" className="py-40 relative">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
                        <div className="max-w-xl">
                            <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-6">
                                One Platform. <br />
                                <span className="text-zinc-400">Total Data Sovereignty.</span>
                            </h2>
                            <p className="text-zinc-500 font-medium">
                                Engineered to bridge the gap between complex raw data and high-impact business decisions.
                            </p>
                        </div>
                        <Link to="/register">
                            <Button variant="outline" className="border-zinc-200 h-14 px-8 rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-zinc-50">
                                Explore Capabilities
                            </Button>
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 auto-rows-[250px]">
                        {/* Card 1: Main Pipeline */}
                        <div className="md:col-span-8 md:row-span-2 group bg-zinc-950 rounded-[2.5rem] p-12 overflow-hidden relative border border-zinc-800 shadow-2xl">
                            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-zinc-900 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
                            <div className="relative z-10 h-full flex flex-col justify-between">
                                <div>
                                    <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-3xl flex items-center justify-center mb-10 group-hover:scale-110 transition-all duration-500">
                                        <Workflow className="h-7 w-7 text-white" />
                                    </div>
                                    <h3 className="text-4xl font-black text-white tracking-tight mb-4 leading-[0.85]">Visual Data <br /> Engineering.</h3>
                                    <p className="text-zinc-400 text-lg max-w-sm font-medium">Build complex logic with a drag-and-drop node graph that speaks your language.</p>
                                </div>
                                <div className="flex items-center gap-6">
                                    <div className="flex -space-x-3">
                                        {[1, 2, 3, 4].map(i => <div key={i} className="w-10 h-10 rounded-full border-2 border-zinc-950 bg-zinc-800" />)}
                                    </div>
                                    <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Collaborating Teams</span>
                                </div>
                            </div>
                        </div>

                        {/* Card 2: Speed */}
                        <div className="md:col-span-4 bg-white rounded-[2.5rem] p-10 border border-zinc-100 shadow-xl flex flex-col justify-between group hover:shadow-2xl transition-all">
                            <div>
                                <Zap className="h-8 w-8 text-zinc-900 mb-6 group-hover:rotate-12 transition-transform" />
                                <h3 className="text-xl font-black tracking-tight mb-2">Zero Latency Engine</h3>
                                <p className="text-sm text-zinc-500 leading-relaxed">Sub-second query performance on terabytes of data using our Polars-powered backend.</p>
                            </div>
                            <div className="h-1 bg-zinc-100 rounded-full mt-6 overflow-hidden">
                                <div className="h-full bg-zinc-900 w-full animate-float" style={{ animationDuration: '3s' }} />
                            </div>
                        </div>

                        {/* Card 3: Security */}
                        <div className="md:col-span-4 bg-zinc-100 rounded-[2.5rem] p-10 flex flex-col gap-4 border border-zinc-200">
                            <Shield className="h-8 w-8 text-zinc-900" />
                            <h3 className="text-xl font-black tracking-tight">Fortified Security</h3>
                            <p className="text-sm text-zinc-500 leading-relaxed">Built with SOC 2 compliance from day one. Single Sign-On and granular row-level security for every department.</p>
                        </div>

                        {/* Card 4: Connections */}
                        <div className="md:col-span-4 md:row-span-1 bg-white rounded-[2.5rem] p-10 border border-zinc-100 shadow-xl group overflow-hidden relative">
                            <div className="absolute bottom-[-20%] right-[-10%] opacity-10 group-hover:opacity-20 transition-opacity">
                                <Database className="w-40 h-40" />
                            </div>
                            <h3 className="text-xl font-black tracking-tight mb-2">Omnichannel Sources</h3>
                            <p className="text-sm text-zinc-500 max-w-[200px]">Ingest metrics from CRM, Cloud Repos, and IoT clusters instantly.</p>
                        </div>

                        {/* Card 5: AI Insights */}
                        <div className="md:col-span-8 bg-zinc-50 rounded-[2.5rem] p-10 border border-zinc-100 shadow-sm relative overflow-hidden group">
                            <div className="absolute right-12 top-10 flex flex-col gap-2">
                                <div className="px-4 py-2 bg-white rounded-xl shadow-lg border border-zinc-100 text-[10px] font-black uppercase text-zinc-400 animate-float translate-x-4">Detecting Anomalies...</div>
                                <div className="px-4 py-2 bg-zinc-900 rounded-xl shadow-lg text-[10px] font-black uppercase text-white animate-float translate-x-[-8px]" style={{ animationDelay: '-1s' }}>AI Core: Optimized</div>
                            </div>
                            <div className="max-w-md">
                                <h3 className="text-3xl font-black tracking-tight mb-4">Autonomous Intelligence</h3>
                                <p className="text-zinc-500 font-medium">InsightBI automatically suggests the best cleanup steps and chart types for your specific datasets.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── VISION / DEVELOPMENT STATUS ─────────────────────────── */}
            <section id="vision" className="py-40 bg-zinc-50 border-y border-zinc-100 relative">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="bg-white rounded-[4rem] p-12 md:p-24 border border-zinc-200 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-zinc-100 blur-[60px] rounded-full -translate-y-1/2 translate-x-1/2" />

                        <div className="max-w-3xl relative z-10 text-left">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-12 h-12 bg-zinc-900 rounded-2xl flex items-center justify-center shadow-lg"><Terminal className="h-5 w-5 text-white" /></div>
                                <p className="text-xs font-black uppercase tracking-[0.4em] text-zinc-400">Our Commitment</p>
                            </div>
                            <h2 className="text-5xl font-black tracking-tighter mb-8 leading-[0.9]">
                                We aren't just <br />
                                building a tool. We're <br />
                                crafting a <span className="text-zinc-400 italic">legacy</span>.
                            </h2>
                            <p className="text-xl text-zinc-500 font-medium leading-relaxed mb-12">
                                InsightBI is currently in heavy development. Our engineering team is focused on sub-second execution speeds and a flawless user experience. We invite elite data teams to join our private beta.
                            </p>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-8 border-y border-zinc-50">
                                <div>
                                    <p className="text-2xl font-black">2026</p>
                                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-1">Full Launch</p>
                                </div>
                                <div>
                                    <p className="text-2xl font-black">Private</p>
                                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-1">Beta Status</p>
                                </div>
                                <div>
                                    <p className="text-2xl font-black">98.4%</p>
                                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-1">Core Reliability</p>
                                </div>
                                <div>
                                    <p className="text-2xl font-black">Open</p>
                                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-1">Waitlist</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── EARLY ACCESS PRICING ─────────────────────────────────── */}
            <section id="pricing" className="py-40 bg-white">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-24">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-zinc-50 border border-zinc-100 mb-6">
                            <Sparkles className="h-3 w-3 text-zinc-400" />
                            <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Early Access Plans</span>
                        </div>
                        <h2 className="text-5xl font-black tracking-tighter mb-6">Founding Membership</h2>
                        <p className="text-zinc-500 text-lg max-w-xl mx-auto font-medium">
                            Join during the dev phase and lock in lifetime perks. Restricted to 100 pioneer organizations world-wide.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                        {[
                            {
                                tier: 'Discovery',
                                price: '$0',
                                desc: 'For independent researchers and early explorers.',
                                features: ['5 Dynamic Datasets', '10 Transform Pipelines', 'Private Slack Access', 'Priority Support'],
                                button: 'Join Waitlist',
                                highlight: false
                            },
                            {
                                tier: 'Enterprise Beta',
                                price: '$1,290',
                                desc: 'For full teams looking to shape the future of our product.',
                                features: ['Unlimited Workspace', 'Live Roadmapping Votes', 'Direct engineering line', 'White-glove migration', 'SOC 2 Ready Environment'],
                                button: 'Apply for Beta',
                                highlight: true
                            },
                            {
                                tier: 'Custom / OEM',
                                price: 'Custom',
                                desc: 'For embedding InsightBI as your own white-label suite.',
                                features: ['Full Source Access', 'Brand Masking', 'Dedicated Infrastructure', 'On-premise deployment', 'Lifetime Support SLA'],
                                button: 'Speak to Founder',
                                highlight: false
                            },
                        ].map((plan) => (
                            <div key={plan.tier} className={`relative rounded-[3rem] p-12 border ${plan.highlight ? 'bg-zinc-950 text-white border-zinc-800 shadow-2xl scale-105 z-10' : 'bg-zinc-50 border-zinc-100 text-zinc-900'} flex flex-col justify-between transition-transform`}>
                                {plan.highlight && (
                                    <div className="absolute top-[-15px] left-1/2 -translate-x-1/2 bg-white text-zinc-950 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl">Best Value for Teams</div>
                                )}
                                <div>
                                    <h3 className="text-xs font-black uppercase tracking-[0.4em] text-zinc-500 mb-4">{plan.tier}</h3>
                                    <div className="flex items-baseline gap-2 mb-6">
                                        <span className="text-5xl font-black tracking-tighter">{plan.price}</span>
                                        {plan.price !== 'Custom' && <span className={`text-sm font-bold ${plan.highlight ? 'text-zinc-500' : 'text-zinc-400'}`}>/one-time fee</span>}
                                    </div>
                                    <p className={`text-sm font-medium leading-relaxed mb-10 ${plan.highlight ? 'text-zinc-400' : 'text-zinc-500'}`}>{plan.desc}</p>
                                    <ul className="space-y-4 mb-12">
                                        {plan.features.map(f => (
                                            <li key={f} className="flex gap-4 items-center">
                                                <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${plan.highlight ? 'bg-white/10' : 'bg-black/5'}`}>
                                                    <Check className="h-3 w-3" />
                                                </div>
                                                <span className="text-xs font-bold uppercase tracking-widest">{f}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <Button className={`w-full h-14 rounded-2xl font-bold uppercase tracking-widest text-xs shadow-xl active:scale-95 transition-all ${plan.highlight ? 'bg-white text-zinc-900 hover:bg-zinc-100' : 'bg-zinc-900 text-white hover:bg-black'}`}>
                                    {plan.button}
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── FINAL CTA ──────────────────────────────────────────── */}
            <section className="py-40 bg-zinc-950 text-white relative overflow-hidden">
                <div className="absolute inset-0 bg-mesh opacity-10" />
                <div className="relative max-w-4xl mx-auto px-6 text-center">
                    <h2 className="text-5xl md:text-7xl font-black tracking-tighter mb-8 animate-float">
                        Ready to join the <br /> elite data cohort?
                    </h2>
                    <p className="text-zinc-400 text-lg md:text-xl font-medium mb-12 max-w-2xl mx-auto leading-relaxed">
                        We are manually reviewing every application to ensure our beta testers get the highest level of direct support.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                        <Link to="/register">
                            <Button className="bg-white text-zinc-950 hover:bg-zinc-100 font-black text-xs uppercase tracking-[0.2em] h-16 px-12 rounded-[2rem] shadow-2xl active:scale-95 transition-all">
                                Request Access Now
                            </Button>
                        </Link>
                        <Button variant="outline" className="border-zinc-800 text-zinc-400 hover:text-white uppercase tracking-widest text-xs h-16 px-10 rounded-[2rem] hover:bg-white/5 transition-all">
                            Talk to Engineering
                        </Button>
                    </div>
                </div>
            </section>

            {/* ── FOOTER ─────────────────────────────────────────────── */}
            <footer className="py-24 bg-zinc-50/50 border-t border-zinc-200 relative overflow-hidden">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <div className="flex flex-col md:flex-row items-start justify-between gap-12 mb-20">
                        <div className="max-w-xs">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 bg-zinc-900 rounded-2xl flex items-center justify-center shadow-lg">
                                    <BarChart3 className="h-5 w-5 text-white" />
                                </div>
                                <span className="text-xl font-black tracking-tighter text-zinc-900 leading-none">InsightBI</span>
                            </div>
                            <p className="text-sm text-zinc-600 font-medium leading-relaxed">
                                The next-generation business intelligence workspace. Precision-engineered for modern data teams to transform raw data into actionable insights.
                            </p>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-16">
                            {[
                                { title: 'Product', links: ['Beta Access', 'Vision', 'Security'] },
                                { title: 'Legal', links: ['Privacy Policy', 'Terms of Service', 'Compliance'] },
                                { title: 'Connect', links: ['Twitter / X', 'LinkedIn', 'GitHub'] },
                            ].map(col => (
                                <div key={col.title}>
                                    <p className="text-[11px] font-black uppercase tracking-[0.2em] text-zinc-900 mb-6">{col.title}</p>
                                    <ul className="space-y-4">
                                        {col.links.map(l => <li key={l}><a href="#" className="text-xs font-bold text-zinc-600 hover:text-zinc-900 transition-colors uppercase tracking-widest">{l}</a></li>)}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="pt-10 border-t border-zinc-200 flex flex-col sm:flex-row justify-between items-center gap-6">
                        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">© 2026 InsightBI Intelligence Platform. Engineered by Qodily • Build v0.9.12</p>
                        <div className="flex items-center gap-8 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">
                            <span className="flex items-center gap-2 text-zinc-600"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Infrastructure Scale-Ready</span>
                            <span className="text-zinc-600">SOC 2 Compliance</span>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;

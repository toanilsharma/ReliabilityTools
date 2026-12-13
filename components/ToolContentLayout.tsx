import React from 'react';
import { ChevronDown, ChevronUp, Share2, Monitor, X, Printer } from 'lucide-react';
import { useLocation, Link } from 'react-router-dom';
import ContextGlossaryPanel from './ContextGlossaryPanel';
import SEO from './SEO';
import { getSeoMetadata } from '../utils/seoConfig';
import { 
    createToolSchema, 
    createFaqSchema,
    createHowToSchema
} from '../utils/schemaGenerator';

import ToolToArticleBanner from './ToolToArticleBanner';
import LearnByPlayingCard from './LearnByPlayingCard';
import CalculationPipeline from './CalculationPipeline';
import { trackResultShared } from '../utils/analytics';
import { useToast } from '../context/ToastContext';

interface FAQItem {
    question: string;
    answer: string;
}

interface ToolContentLayoutProps {
    title: string;
    description: string;
    toolComponent: React.ReactNode;
    content: React.ReactNode;
    faqs: FAQItem[];
    keywords?: string;
    canonicalUrl?: string;
    schema?: any;
    pipelineParams?: Record<string, string | number | null | undefined>;
}

const ToolContentLayout: React.FC<ToolContentLayoutProps> = ({
    title,
    description,
    toolComponent,
    content,
    faqs,
    keywords,
    canonicalUrl: customCanonicalUrl,
    schema: customSchema,
    pipelineParams
}) => {
    const [openFaqIndex, setOpenFaqIndex] = React.useState<number | null>(null);
    const [isProjectorMode, setIsProjectorMode] = React.useState(false);
    const { showToast } = useToast();

    React.useEffect(() => {
        if (typeof document === 'undefined') return;
        document.body.classList.toggle('projector-mode', isProjectorMode);
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isProjectorMode) setIsProjectorMode(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => {
            document.body.classList.remove('projector-mode');
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [isProjectorMode]);
    const location = useLocation();
    const defaultSeo = getSeoMetadata(location.pathname);

    const toggleFaq = (index: number) => {
        setOpenFaqIndex(openFaqIndex === index ? null : index);
    };

    // Enforce clean canonical URL: ignore legacy hash URLs (#) and prioritize canonical trailing slash from seoConfig
    const cleanCustomCanonical = customCanonicalUrl && !customCanonicalUrl.includes('#')
        ? (customCanonicalUrl.endsWith('/') ? customCanonicalUrl : `${customCanonicalUrl}/`)
        : null;
    const canonicalUrl = cleanCustomCanonical || defaultSeo.canonical;

    // Structured JSON-LD Schemas: WebApplication, FAQPage, and HowTo
    // (BreadcrumbList is owned globally by JsonLd.tsx from routes-registry.ts)
    const toolWebAppSchema = createToolSchema(title, description, canonicalUrl, customSchema);
    const faqSchema = createFaqSchema(faqs || []);
    const howToSchema = createHowToSchema(title, canonicalUrl);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <SEO 
                canonicalUrl={canonicalUrl} 
                keywords={keywords} 
                schema={[toolWebAppSchema, faqSchema, howToSchema].filter(Boolean)} 
            />

            <div className="mb-10 text-center max-w-4xl mx-auto projector-hide">
                <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white mb-6 leading-tight">
                    {title}
                </h1>
                <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                    {description}
                </p>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-6">
                    Standards Verified &middot; Last Updated: Dec 2026 &middot; Author:{' '}
                    <Link to="/about/" className="text-cyan-600 dark:text-cyan-400 hover:underline font-semibold">
                        Anil Sharma
                    </Link>
                </p>
                <div className="flex flex-wrap justify-center gap-3 sm:gap-4 no-print">
                    <button
                        onClick={() => window.scrollTo({ top: (document.getElementById('tool-container')?.offsetTop ?? 0) - 100, behavior: 'smooth' })}
                        className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2.5 px-7 rounded-full shadow-md transition-colors"
                    >
                        Use Tool Now
                    </button>
                    <button
                        onClick={() => {
                            trackResultShared('header_share', title);
                            if (navigator.share) {
                                navigator.share({
                                    title: title,
                                    text: description,
                                    url: window.location.href,
                                });
                            } else {
                                navigator.clipboard.writeText(window.location.href);
                                showToast('Link copied to clipboard!', 'success');
                            }
                        }}
                        className="flex items-center gap-2 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-semibold py-2.5 px-5 rounded-full hover:border-cyan-500/50 transition-colors"
                    >
                        <Share2 className="w-4 h-4" /> Share
                    </button>
                    <Link
                        to="/embed"
                        className="flex items-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold py-2.5 px-5 rounded-full hover:opacity-90 transition-opacity"
                    >
                        Embed This Calculator
                    </Link>
                    <button
                        type="button"
                        onClick={() => setIsProjectorMode(true)}
                        className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 font-semibold py-2.5 px-5 rounded-full hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors"
                        title="Hide navigation and enlarge calculator for classroom projectors"
                    >
                        <Monitor className="w-4 h-4" /> Classroom Mode
                    </button>
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="flex items-center gap-2 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-semibold py-2.5 px-5 rounded-full hover:border-cyan-500/50 transition-colors"
                        title="Print clean engineering audit or university lab worksheet"
                    >
                        <Printer className="w-4 h-4" /> Print Lab Sheet
                    </button>
                </div>
            </div>

            {isProjectorMode && (
                <div className="fixed top-4 right-4 z-[130] flex items-center gap-3 bg-slate-900/95 text-white px-4 py-2 rounded-full border border-cyan-500/40 shadow-2xl backdrop-blur-md no-print">
                    <span className="text-xs font-bold text-cyan-400">Classroom / Projector Mode</span>
                    <button
                        type="button"
                        onClick={() => setIsProjectorMode(false)}
                        className="inline-flex items-center gap-1 text-xs font-bold bg-white/10 hover:bg-white/20 px-3 py-1 rounded-full transition-colors"
                    >
                        <X className="w-3.5 h-3.5" /> Exit (Esc)
                    </button>
                </div>
            )}

            <div id="tool-container" className="scroll-mt-24 mb-16">
                {/* Print-Only University Lab & Plant Audit Header */}
                <div className="hidden print:block mb-4 pb-3 border-b-2 border-slate-800 text-left">
                    <div className="flex items-center justify-between text-xs font-mono text-slate-600 mb-1">
                        <span>RELIABILITYTOOLS.CO.IN &mdash; ENGINEERING WORKSHEET</span>
                        <span>Generated: {new Date().toLocaleDateString()}</span>
                    </div>
                    <div className="text-base font-bold text-black mb-2">{title}</div>
                    <div className="grid grid-cols-2 gap-4 text-xs text-slate-700">
                        <div>Course / Asset ID: _______________________________</div>
                        <div>Engineer / Student: _______________________________</div>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                    <div className="p-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 opacity-20 dark:opacity-40"></div>
                    <div className="p-6 md:p-8">
                        {toolComponent}
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-4 gap-12 projector-hide">
                <div className="lg:col-span-3 space-y-12">
                    <article className="prose prose-lg dark:prose-invert max-w-none prose-headings:font-bold prose-headings:text-slate-900 dark:prose-headings:text-white prose-a:text-cyan-600 dark:prose-a:text-cyan-400 hover:prose-a:text-cyan-500">
                        {content}
                    </article>

                    <LearnByPlayingCard />

                    <ToolToArticleBanner />

                    <CalculationPipeline params={pipelineParams} />

                    {faqs && faqs.length > 0 && (
                        <section className="pt-12 border-t border-slate-200 dark:border-slate-800">
                            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-8">Frequently Asked Questions</h2>
                            <div className="space-y-4">
                                {faqs.map((faq, index) => (
                                    <div
                                        key={index}
                                        className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden transition-all duration-200 hover:border-cyan-500/50 dark:hover:border-cyan-500/50"
                                    >
                                        <button
                                            onClick={() => toggleFaq(index)}
                                            className="w-full flex items-center justify-between p-6 text-left focus:outline-none"
                                        >
                                            <span className="text-lg font-semibold text-slate-900 dark:text-white pr-8">{faq.question}</span>
                                            {openFaqIndex === index ? (
                                                <ChevronUp className="w-5 h-5 text-cyan-500 flex-shrink-0" />
                                            ) : (
                                                <ChevronDown className="w-5 h-5 text-slate-400 flex-shrink-0" />
                                            )}
                                        </button>
                                        <div
                                            className={`transition-all duration-300 ease-in-out ${openFaqIndex === index ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
                                                }`}
                                        >
                                            <div className="px-6 pb-6 text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-700/50 pt-4 mt-2">
                                                <div dangerouslySetInnerHTML={{
                                                    __html: faq.answer
                                                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                                                        .replace(/\(\$\\beta\$\)/g, '(&beta;)')
                                                        .replace(/\$\\beta\$/g, '&beta;')
                                                }} />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </div>

                <div className="lg:col-span-1 space-y-8">
                    <div className="sticky top-24 space-y-8">

                        <ContextGlossaryPanel />

                        <div className="bg-gradient-to-br from-cyan-900 to-slate-900 rounded-xl p-6 text-white shadow-lg">
                            <h3 className="font-bold text-lg mb-2">Need Help?</h3>
                            <p className="text-cyan-100 text-sm mb-4">Get professional reliability consulting for your facility.</p>
                            <Link to="/contact/" className="block w-full bg-white text-cyan-900 text-center font-bold py-2 rounded-lg hover:bg-cyan-50 transition-colors">
                                Contact Us
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ToolContentLayout;

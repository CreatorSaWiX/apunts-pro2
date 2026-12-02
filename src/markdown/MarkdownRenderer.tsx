import React from "react";
import { useTranslation } from "react-i18next";

import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkDirective from "remark-directive";
import katex from "katex";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import remarkMark from "./remarkMark";
import "katex/dist/katex.min.css"; // Import katex styles
import "mafs/font.css"; // Mafs fonts 

import { remarkDirectiveRehype } from "./remarkDirectiveRehype";
import { remarkCodeMetadata } from "./remarkCodeMetadata";
import { rehypeHeadingIds } from "./rehypeHeadingIds";
import Spinner from "../components/ui/Spinner";

const CodeBlock = React.lazy(() => import("../components/ui/editors/CodeBlock"));
import Callout from "../components/ui/Callout";
const SimulationPlayer = React.lazy(() => import("../components/ui/players/SimulationPlayer"));
const UMLCanvas = React.lazy(() => import("../components/ui/visualizers/sql/uml/UMLCanvas"));
const UMLToRelationalVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/uml/UMLToRelationalVisualizer"));
const DMLPlayer = React.lazy(() => import("../components/ui/visualizers/sql/dml/DMLPlayer"));
const DeletePlayer = React.lazy(() => import("../components/ui/visualizers/sql/dml/DeletePlayer"));
const UpdatePlayer = React.lazy(() => import("../components/ui/visualizers/sql/dml/UpdatePlayer"));
const DACVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/dac/DACVisualizer"));
const ViewVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/views/ViewVisualizer"));
const ViewUpdatableVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/views/ViewUpdatableVisualizer"));
const DbHierarchyVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/DbHierarchyVisualizer"));
const SessionVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/SessionVisualizer"));
const AcidVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/AcidVisualizer"));
const InterferencesVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/InterferencesVisualizer"));
const RecoverabilityVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/RecoverabilityVisualizer"));
const GranuleVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/GranuleVisualizer"));
const PrecedenceVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/PrecedenceVisualizer"));
const LockRulesVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/LockRulesVisualizer"));
const TwoPhaseLockVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/TwoPhaseLockVisualizer"));
const IsolationVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/IsolationVisualizer"));
const DeadlockVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/DeadlockVisualizer"));
const LogRecoveryVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/LogRecoveryVisualizer"));
const PlpgsqlVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/PlpgsqlVisualizer"));
const PlpgsqlReturnVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/PlpgsqlReturnVisualizer"));
const SetofVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/SetofVisualizer"));
const PlpgsqlVarVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/PlpgsqlVarVisualizer"));
const FoundVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/FoundVisualizer"));
const ForLoopVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/ForLoopVisualizer"));
const ExceptionVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/ExceptionVisualizer"));
const ECAVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/ECAVisualizer"));
const TriggerOrderVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/TriggerOrderVisualizer"));
const TriggerVarsVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/TriggerVarsVisualizer"));
const TriggerReturnVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/TriggerReturnVisualizer"));
const IncrementalTriggerVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/IncrementalTriggerVisualizer"));
const StatementGuardVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/StatementGuardVisualizer"));
const BeforeModifyVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/BeforeModifyVisualizer"));
const BeforeFkVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/BeforeFkVisualizer"));
const JdbcIntroVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/JdbcIntroVisualizer"));
const JdbcConnectionVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/JdbcConnectionVisualizer"));
const JdbcStatementVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/JdbcStatementVisualizer"));
const ResultSetVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/ResultSetVisualizer"));
const JdbcExceptionVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/JdbcExceptionVisualizer"));
const StorageArchVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/StorageArchVisualizer"));
const SlottedPageVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/SlottedPageVisualizer"));
const VirtualSpaceVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/VirtualSpaceVisualizer"));
const BPlusTreeVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/BPlusTreeVisualizer"));
const BPlusSizingVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/BPlusSizingVisualizer"));
const IndexCostVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/IndexCostVisualizer"));
const MultiAttrIndexVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/MultiAttrIndexVisualizer"));
const IndexStrategyVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/IndexStrategyVisualizer"));
const DomainVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/DomainVisualizer"));
const AssertionVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/AssertionVisualizer"));
const DistinctVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/DistinctVisualizer"));
const GroupByVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/GroupByVisualizer"));
const AggregateVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/AggregateVisualizer"));
const NaturalJoinVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/NaturalJoinVisualizer"));
const UnionVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/UnionVisualizer"));
const JoinAggVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/JoinAggVisualizer"));
const ExtractVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/ExtractVisualizer"));
const IntervalVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/IntervalVisualizer"));
const RelationalAlgebraVisualizer = React.lazy(() => import("../components/ui/visualizers/sql/RelationalAlgebraVisualizer"));

// — Shared —
const GraphVisualizer = React.lazy(() => import("../components/ui/visualizers/shared/GraphVisualizer"));
// — Pro2 (data structures) —
const StackVisualizer = React.lazy(() => import("../components/ui/visualizers/pro2/StackVisualizer"));
const QueueVisualizer = React.lazy(() => import("../components/ui/visualizers/pro2/QueueVisualizer"));
const HeapVisualizer = React.lazy(() => import("../components/ui/visualizers/pro2/HeapVisualizer"));
const BSTVisualizer = React.lazy(() => import("../components/ui/visualizers/pro2/BSTVisualizer"));
const ListGraphVisualizer = React.lazy(() => import("../components/ui/visualizers/pro2/ListGraphVisualizer"));
const BinTreeVisualizer = React.lazy(() => import("../components/ui/visualizers/pro2/BinTreeVisualizer"));
const VectorVisualizer = React.lazy(() => import("../components/ui/visualizers/pro2/VectorVisualizer"));
const ListVisualizer = React.lazy(() => import("../components/ui/visualizers/pro2/ListVisualizer"));
const PointerVisualizer = React.lazy(() => import("../components/ui/visualizers/pro2/PointerVisualizer"));
// — M2 (maths) —
const MafsVisualizer = React.lazy(() => import("../components/ui/visualizers/m2/MafsVisualizer"));
// — EDA (algorithms) —
const DictVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/DictVisualizer"));
const TADVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/TADVisualizer"));
const DirectAddressVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/DirectAddressVisualizer"));
const HashVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/HashVisualizer"));
const CollisionVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/CollisionVisualizer"));
const ChainingVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/ChainingVisualizer"));
const OpenAddressVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/OpenAddressVisualizer"));
const TreeTermVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/TreeTermVisualizer"));
const ABCVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/ABCVisualizer"));
const ABCDegenerateVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/ABCDegenerateVisualizer"));
const AVLRotVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/AVLRotVisualizer"));
const AVLInsertVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/AVLInsertVisualizer"));
const AVLDeleteVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/AVLDeleteVisualizer"));
const AsymptoticVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/AsymptoticVisualizer"));
const GrowthHierarchyVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/GrowthHierarchyVisualizer"));
const DivideConquerVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/DivideConquerVisualizer"));
const SelectionSortVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/SelectionSortVisualizer"));
const InsertionSortVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/InsertionSortVisualizer"));
const MergeVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/MergeVisualizer"));
const MergeQueueVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/MergeQueueVisualizer"));
const QuickSortVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/QuickSortVisualizer"));
const HoarePartitionVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/HoarePartitionVisualizer"));
const FastPowerVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/FastPowerVisualizer"));
const MergeSortTreeVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/MergeSortTreeVisualizer"));
const BinarySearchVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/BinarySearchVisualizer"));
const HybridMergeVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/HybridMergeVisualizer"));
const MergeBottomUpVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/MergeBottomUpVisualizer"));
const KaratsubaVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/KaratsubaVisualizer"));
const NaiveMultVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/NaiveMultVisualizer"));
const NaiveMatMultVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/NaiveMatMultVisualizer"));
const StrassenVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/StrassenVisualizer"));
const HanoiVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/HanoiVisualizer"));
const MedianVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/MedianVisualizer"));
const BFPRTVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/BFPRTVisualizer"));
const PriorityQueueCompareVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/PriorityQueueCompareVisualizer"));
const TreeTopologyVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/TreeTopologyVisualizer"));
const MinMaxHeapVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/MinMaxHeapVisualizer"));
const HeapSurarVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/HeapSurarVisualizer"));
const HeapEnfonsarVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/HeapEnfonsarVisualizer"));
const TernaryHeapVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/TernaryHeapVisualizer"));
const HeapBuildVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/HeapBuildVisualizer"));
const HeapsortVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/HeapsortVisualizer"));
const DFSVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/DFSVisualizer"));
const BFSVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/BFSVisualizer"));
const DijkstraVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/DijkstraVisualizer"));
const GraphRepVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/GraphRepVisualizer"));
const TopoSortVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/TopoSortVisualizer"));
const MSTVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/MSTVisualizer"));
const GridBFSVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/GridBFSVisualizer"));
const WaterJugsVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/WaterJugsVisualizer"));
const BacktrackVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/BacktrackVisualizer"));
const SubsetsVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/SubsetsVisualizer"));
const SubsetsKVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/SubsetsKVisualizer"));
const PermutationsVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/PermutationsVisualizer"));
const NQueensVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/NQueensVisualizer"));
const Backtrack2DVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/Backtrack2DVisualizer"));
const DerangementsVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/DerangementsVisualizer"));
const HamiltonVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/HamiltonVisualizer"));
const KnapsackVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/KnapsackVisualizer"));
const PNPClassesVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/PNPClassesVisualizer"));
const ReductionTreeVisualizer = React.lazy(() => import("../components/ui/visualizers/eda/ReductionTreeVisualizer"));
// — SO (operating systems) —
const OpenSUSEShellPlayer = React.lazy(() => import("../components/ui/visualizers/so/OpenSUSEShellPlayer"));
const OSMediatorViz = React.lazy(() => import("../components/ui/visualizers/so/OSMediatorViz"));
const CCompilePipelineViz = React.lazy(() => import("../components/ui/visualizers/so/CCompilePipelineViz"));
const ProcessStatesViz = React.lazy(() => import("../components/ui/visualizers/so/ProcessStatesViz"));
const ProcessOverviewViz = React.lazy(() => import("../components/ui/visualizers/so/ProcessOverviewViz"));
const SignalPcbViz = React.lazy(() => import("../components/ui/visualizers/so/SignalPcbViz"));
const KillViz = React.lazy(() => import("../components/ui/visualizers/so/KillViz"));
const SigactionViz = React.lazy(() => import("../components/ui/visualizers/so/SigactionViz"));
const SigmaskViz = React.lazy(() => import("../components/ui/visualizers/so/SigmaskViz"));
const SigsuspendViz = React.lazy(() => import("../components/ui/visualizers/so/SigsuspendViz"));
const AlarmViz = React.lazy(() => import("../components/ui/visualizers/so/AlarmViz"));
const ForkViz = React.lazy(() => import("../components/ui/visualizers/so/ForkViz"));
const ExecViz = React.lazy(() => import("../components/ui/visualizers/so/ExecViz"));
const BlockedViz = React.lazy(() => import("../components/ui/visualizers/so/BlockedViz"));
const ZombieViz = React.lazy(() => import("../components/ui/visualizers/so/ZombieViz"));
const StoppedViz = React.lazy(() => import("../components/ui/visualizers/so/StoppedViz"));
const ContextSwitchViz = React.lazy(() => import("../components/ui/visualizers/so/ContextSwitchViz"));
const SchedulerViz = React.lazy(() => import("../components/ui/visualizers/so/SchedulerViz"));
const RoundRobinViz = React.lazy(() => import("../components/ui/visualizers/so/RoundRobinViz"));
const CFSViz = React.lazy(() => import("../components/ui/visualizers/so/CFSViz"));
const MMUViz = React.lazy(() => import("../components/ui/visualizers/so/MMUViz"));
const TLBViz = React.lazy(() => import("../components/ui/visualizers/so/TLBViz"));
const PageTableViz = React.lazy(() => import("../components/ui/visualizers/so/PageTableViz"));
const PagingViz = React.lazy(() => import("../components/ui/visualizers/so/PagingViz"));
const MemLayoutViz = React.lazy(() => import("../components/ui/visualizers/so/MemLayoutViz"));
const SbrkViz = React.lazy(() => import("../components/ui/visualizers/so/SbrkViz"));
const MallocViz = React.lazy(() => import("../components/ui/visualizers/so/MallocViz"));
const MmapViz = React.lazy(() => import("../components/ui/visualizers/so/MmapViz"));
const ThrashingViz = React.lazy(() => import("../components/ui/visualizers/so/ThrashingViz"));
const PageFaultViz = React.lazy(() => import("../components/ui/visualizers/so/PageFaultViz"));
const COWViz = React.lazy(() => import("../components/ui/visualizers/so/COWViz"));
const SharedLibViz = React.lazy(() => import("../components/ui/visualizers/so/SharedLibViz"));
const DemandPagingViz = React.lazy(() => import("../components/ui/visualizers/so/DemandPagingViz"));
const AddrSpaceViz = React.lazy(() => import("../components/ui/visualizers/so/AddrSpaceViz"));
const FragViz = React.lazy(() => import("../components/ui/visualizers/so/FragViz"));
const PageReplaceViz = React.lazy(() => import("../components/ui/visualizers/so/PageReplaceViz"));
const IoLayersViz = React.lazy(() => import("../components/ui/visualizers/so/IoLayersViz"));
const KernelTablesViz = React.lazy(() => import("../components/ui/visualizers/so/KernelTablesViz"));
const IoBlockingViz = React.lazy(() => import("../components/ui/visualizers/so/IoBlockingViz"));
const Dup2Viz = React.lazy(() => import("../components/ui/visualizers/so/Dup2Viz"));
const PipeViz = React.lazy(() => import("../components/ui/visualizers/so/PipeViz"));
const ForkIoViz = React.lazy(() => import("../components/ui/visualizers/so/ForkIoViz"));
const UnixFsViz = React.lazy(() => import("../components/ui/visualizers/so/UnixFsViz"));
const ThreadModelsViz = React.lazy(() => import("../components/ui/visualizers/so/ThreadModelsViz"));
const ThreadMemoryViz = React.lazy(() => import("../components/ui/visualizers/so/ThreadMemoryViz"));
const PthreadViz = React.lazy(() => import("../components/ui/visualizers/so/PthreadViz"));
const RaceConditionViz = React.lazy(() => import("../components/ui/visualizers/so/RaceConditionViz"));
const MutexViz = React.lazy(() => import("../components/ui/visualizers/so/MutexViz"));
const LinkedInEmbed = React.lazy(() => import("../components/ui/embeds/LinkedInEmbed"));
const YoutubeEmbed = React.lazy(() => import("../components/ui/embeds/YoutubeEmbed"));
const Accordion = React.lazy(() => import("../components/ui/Accordion"));
const PdfEmbedViewer = React.lazy(() => import("../components/ui/PdfEmbedViewer").then(m => ({ default: m.PdfEmbedViewer })));
const ThreeFallback = () => {
    const { t } = useTranslation();
    return (
        <div className="w-full h-64 bg-slate-950 rounded-2xl border border-amber-500/30 my-8 flex flex-col items-center justify-center gap-3 p-8">
            <div className="text-3xl">🧊</div>
            <p className="text-amber-400 font-semibold text-sm text-center">{t('markdown.threeUnavailableTitle')}</p>
            <p className="text-slate-500 text-xs text-center max-w-xs">
                {t('markdown.threeUnavailableDesc')}
            </p>
        </div>
    );
};

const ThreeVisualizer = React.lazy(() =>
    import("../components/ui/visualizers/shared/ThreeVisualizer").catch(() => ({
        default: ThreeFallback
    }))
);


/**
 * Fast, bounded in-memory cache for KaTeX HTML strings.
 * Uses `output: 'html'` to avoid generating duplicate MathML DOM trees that
 * trigger expensive native MathML layout passes on iOS/macOS WebKit (Safari),
 * and renders via `dangerouslySetInnerHTML` to avoid ~20,000+ React Fibers per note.
 */
const katexHtmlCache = new Map<string, string>();
const MAX_KATEX_CACHE_SIZE = 4000;

function renderKatexCached(tex: string, displayMode: boolean): string {
    const cacheKey = `${displayMode ? 'D:' : 'I:'}${tex}`;
    const cached = katexHtmlCache.get(cacheKey);
    if (cached !== undefined) return cached;

    const html = katex.renderToString(tex, {
        displayMode,
        output: 'html',
        throwOnError: false,
        strict: false,
    });

    if (katexHtmlCache.size >= MAX_KATEX_CACHE_SIZE) {
        katexHtmlCache.clear();
    }
    katexHtmlCache.set(cacheKey, html);
    return html;
}

/**
 * Staggered background mount queue for below-the-fold visualizers so that
 * 30+ heavy interactive players/visualizers don't block the initial page paint,
 * while still mounting progressively in the background before the user scrolls to them.
 */
const idleMountQueue: Array<() => void> = [];
let idleDrainTimer: ReturnType<typeof setTimeout> | null = null;

function processIdleMountQueue() {
    idleDrainTimer = null;
    const batch = idleMountQueue.splice(0, 2);
    for (const cb of batch) {
        cb();
    }
    if (idleMountQueue.length > 0) {
        scheduleNextIdleBatch();
    }
}

function scheduleNextIdleBatch() {
    if (idleDrainTimer !== null || idleMountQueue.length === 0) return;
    idleDrainTimer = setTimeout(() => {
        if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
            (window as Window & { requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback(
                processIdleMountQueue,
                { timeout: 120 }
            );
        } else {
            processIdleMountQueue();
        }
    }, 45);
}

function enqueueIdleMount(cb: () => void): () => void {
    idleMountQueue.push(cb);
    scheduleNextIdleBatch();
    return () => {
        const idx = idleMountQueue.indexOf(cb);
        if (idx !== -1) idleMountQueue.splice(idx, 1);
    };
}

const VizFallback = () => {
    const { t } = useTranslation();
    return (
        <div className="h-64 animate-pulse bg-slate-900/40 border border-white/5 rounded-2xl w-full my-12 flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <Spinner size="lg" variant="emerald" />
                <span className="text-xs font-mono text-slate-500 uppercase tracking-widest">{t('markdown.loadingEngine')}</span>
            </div>
        </div>
    );
};

const VizErrorDisplay = ({ error }: { error: Error | null }) => {
    const { t } = useTranslation();
    return (
        <div className="w-full h-48 bg-slate-950 rounded-2xl border border-red-500/30 my-8 flex flex-col items-center justify-center gap-3 p-8">
            <p className="text-red-400 font-semibold text-sm text-center">{t('markdown.componentError')}</p>
            <p className="text-slate-500 text-xs text-center max-w-xs font-mono">
                {error?.message || t('markdown.unknownError')}
            </p>
        </div>
    );
};

/**
 * ErrorBoundary — Catches rendering errors in lazy-loaded visualizers
 * so a single broken component doesn't crash the entire markdown page.
 */
class VizErrorBoundary extends React.Component<
    { children: React.ReactNode },
    { hasError: boolean; error: Error | null }
> {
    constructor(props: { children: React.ReactNode }) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error) {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        if (import.meta.env.DEV) {
            console.error('[MarkdownRenderer] Component error:', error, errorInfo);
        }
    }

    render() {
        if (this.state.hasError) {
            return <VizErrorDisplay error={this.state.error} />;
        }
        return this.props.children;
    }
}

const DeferredVisualizer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [shouldRender, setShouldRender] = React.useState(() => {
        return typeof window === 'undefined' || typeof IntersectionObserver === 'undefined';
    });
    const placeholderRef = React.useRef<HTMLDivElement | null>(null);

    React.useLayoutEffect(() => {
        if (shouldRender) return;
        const el = placeholderRef.current;
        if (!el) return;

        // Mount immediately if within 1600px of the initial viewport
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        if (rect.top < vh + 1600 && rect.bottom > -600) {
            setShouldRender(true);
            return;
        }

        let mounted = false;
        const triggerMount = () => {
            if (mounted) return;
            mounted = true;
            setShouldRender(true);
        };

        const cancelIdle = enqueueIdleMount(triggerMount);

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        cancelIdle();
                        triggerMount();
                        observer.disconnect();
                        break;
                    }
                }
            },
            { rootMargin: '1800px 0px' }
        );

        observer.observe(el);
        return () => {
            cancelIdle();
            observer.disconnect();
        };
    }, [shouldRender]);

    if (!shouldRender) {
        return (
            <div ref={placeholderRef} className="w-full">
                <VizFallback />
            </div>
        );
    }

    return <>{children}</>;
};

/** Suspense + ErrorBoundary wrapper for all lazy-loaded visualizers */
const SafeSuspense = ({ children }: { children: React.ReactNode }) => (
    <VizErrorBoundary>
        <DeferredVisualizer>
            <React.Suspense fallback={<VizFallback />}>
                {children}
            </React.Suspense>
        </DeferredVisualizer>
    </VizErrorBoundary>
);

type MarkdownRendererProps = {
    content: string;
    components?: React.ComponentProps<typeof ReactMarkdown>["components"];
};

type MarkdownComponentProps = Record<string, unknown>;

const defaultComponents: Record<string, React.FC<MarkdownComponentProps>> = {
    download: (props: MarkdownComponentProps) => {
        const href = (props.href || props.url || props.src) as string;
        const label = (props.label || props.title || 'Descarregar') as string;
        const description = props.description as string;
        return (
            <div className="flex flex-wrap items-center gap-3 my-4 not-prose">
                {description && <span className="text-slate-300 text-sm font-semibold">{description}</span>}
                <a
                    href={href}
                    download
                    className="inline-flex items-center justify-center gap-2 px-3.5 py-1.5 text-[11px] font-bold tracking-wider uppercase rounded-xl border transition select-none bg-sky-500/10 text-sky-400 border-sky-500/20 hover:bg-sky-500/20 hover:border-sky-500/40 hover:text-sky-300 shadow-md shadow-sky-950/20 group no-underline w-fit"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="group-hover:scale-110 group-hover:-translate-y-0.5 transition-transform duration-200">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                        <polyline points="7 10 12 15 17 10"/>
                        <line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                    <span>{label}</span>
                </a>
            </div>
        );
    },
    // Custom directive for videos: ::videoviz[src="/m2/video.webm" delay="3500"]
    videoviz: (props: MarkdownComponentProps) => {
        return (
            <SafeSuspense>
                <SimulationPlayer {...(props as unknown as React.ComponentProps<typeof SimulationPlayer>)} type="video" />
            </SafeSuspense>
        );
    },
    accordion: (props: MarkdownComponentProps) => {
        return (
            <SafeSuspense>
                <Accordion {...(props as unknown as React.ComponentProps<typeof Accordion>)} />
            </SafeSuspense>
        );
    },
    // Custom directive for graphs: ::graph
    graph: (props: MarkdownComponentProps) => {
        return (
            <SafeSuspense>
                <GraphVisualizer {...(props as unknown as React.ComponentProps<typeof GraphVisualizer>)} />
            </SafeSuspense>
        );
    },
    // Callouts from ::note, ::tip, etc.
    callout: (props: MarkdownComponentProps) => {
        return <Callout {...(props as unknown as React.ComponentProps<typeof Callout>)} />;
    },
    algoviz: (props: MarkdownComponentProps) => {
        return (
            <SafeSuspense>
                <SimulationPlayer type="algo" algorithm={props.algorithm as string} />
            </SafeSuspense>
        );
    },
    oopviz: (props: MarkdownComponentProps) => {
        return (
            <SafeSuspense>
                <SimulationPlayer type="oop" simulation={props.simulation as string} />
            </SafeSuspense>
        );
    },
    sqlviz: (props: MarkdownComponentProps) => {
        return (
            <SafeSuspense>
                <SimulationPlayer
                    type="sql"
                    simulation={props.simulation as string}
                    defaultTab={props.defaultTab as any}
                />
            </SafeSuspense>
        );
    },
    distinctviz: () => {
        return (
            <SafeSuspense>
                <DistinctVisualizer />
            </SafeSuspense>
        );
    },
    groupbyviz: () => {
        return (
            <SafeSuspense>
                <GroupByVisualizer />
            </SafeSuspense>
        );
    },
    aggregateviz: () => {
        return (
            <SafeSuspense>
                <AggregateVisualizer />
            </SafeSuspense>
        );
    },
    naturaljoinviz: () => {
        return (
            <SafeSuspense>
                <NaturalJoinVisualizer />
            </SafeSuspense>
        );
    },
    unionviz: () => {
        return (
            <SafeSuspense>
                <UnionVisualizer />
            </SafeSuspense>
        );
    },
    joinaggviz: () => {
        return (
            <SafeSuspense>
                <JoinAggVisualizer />
            </SafeSuspense>
        );
    },
    extractviz: () => {
        return (
            <SafeSuspense>
                <ExtractVisualizer />
            </SafeSuspense>
        );
    },
    intervalviz: () => {
        return (
            <SafeSuspense>
                <IntervalVisualizer />
            </SafeSuspense>
        );
    },
    relalgviz: () => {
        return (
            <SafeSuspense>
                <RelationalAlgebraVisualizer />
            </SafeSuspense>
        );
    },
    umlviz: (props: MarkdownComponentProps) => {
        return (
            <SafeSuspense>
                <UMLCanvas
                    schema={props.schema as string}
                    title={props.title as string}
                    height={props.height as string}
                />
            </SafeSuspense>
        );
    },
    uml2relviz: () => {
        return (
            <SafeSuspense>
                <UMLToRelationalVisualizer />
            </SafeSuspense>
        );
    },
    dmlviz: (props: MarkdownComponentProps) => {
        if (props.operation === 'delete' || props.type === 'delete') {
            return (
                <SafeSuspense>
                    <DeletePlayer />
                </SafeSuspense>
            );
        }
        if (props.operation === 'update' || props.type === 'update') {
            return (
                <SafeSuspense>
                    <UpdatePlayer />
                </SafeSuspense>
            );
        }
        return (
            <SafeSuspense>
                <DMLPlayer />
            </SafeSuspense>
        );
    },
    deleteviz: () => {
        return (
            <SafeSuspense>
                <DeletePlayer />
            </SafeSuspense>
        );
    },
    updateviz: () => {
        return (
            <SafeSuspense>
                <UpdatePlayer />
            </SafeSuspense>
        );
    },
    dacviz: () => {
        return (
            <SafeSuspense>
                <DACVisualizer />
            </SafeSuspense>
        );
    },
    viewviz: () => {
        return (
            <SafeSuspense>
                <ViewVisualizer />
            </SafeSuspense>
        );
    },
    viewupdviz: () => {
        return (
            <SafeSuspense>
                <ViewUpdatableVisualizer />
            </SafeSuspense>
        );
    },
    dbhierarchyviz: () => {
        return (
            <SafeSuspense>
                <DbHierarchyVisualizer />
            </SafeSuspense>
        );
    },
    sessionviz: () => {
        return (
            <SafeSuspense>
                <SessionVisualizer />
            </SafeSuspense>
        );
    },
    txviz: () => {
        return (
            <SafeSuspense>
                <SessionVisualizer />
            </SafeSuspense>
        );
    },
    acidviz: () => {
        return (
            <SafeSuspense>
                <AcidVisualizer />
            </SafeSuspense>
        );
    },
    interferencesviz: () => {
        return (
            <SafeSuspense>
                <InterferencesVisualizer />
            </SafeSuspense>
        );
    },
    recoverviz: () => {
        return (
            <SafeSuspense>
                <RecoverabilityVisualizer />
            </SafeSuspense>
        );
    },
    granuleviz: () => {
        return (
            <SafeSuspense>
                <GranuleVisualizer />
            </SafeSuspense>
        );
    },
    precedenceviz: () => {
        return (
            <SafeSuspense>
                <PrecedenceVisualizer />
            </SafeSuspense>
        );
    },
    lockviz: () => {
        return (
            <SafeSuspense>
                <LockRulesVisualizer />
            </SafeSuspense>
        );
    },
    pr2fviz: () => {
        return (
            <SafeSuspense>
                <TwoPhaseLockVisualizer />
            </SafeSuspense>
        );
    },
    isolationviz: () => {
        return (
            <SafeSuspense>
                <IsolationVisualizer />
            </SafeSuspense>
        );
    },
    deadlockviz: () => {
        return (
            <SafeSuspense>
                <DeadlockVisualizer />
            </SafeSuspense>
        );
    },
    logviz: () => {
        return (
            <SafeSuspense>
                <LogRecoveryVisualizer />
            </SafeSuspense>
        );
    },
    plpgsqlviz: () => {
        return (
            <SafeSuspense>
                <PlpgsqlVisualizer />
            </SafeSuspense>
        );
    },
    returnviz: () => {
        return (
            <SafeSuspense>
                <PlpgsqlReturnVisualizer />
            </SafeSuspense>
        );
    },
    setofviz: () => {
        return (
            <SafeSuspense>
                <SetofVisualizer />
            </SafeSuspense>
        );
    },
    varviz: () => {
        return (
            <SafeSuspense>
                <PlpgsqlVarVisualizer />
            </SafeSuspense>
        );
    },
    foundviz: () => {
        return (
            <SafeSuspense>
                <FoundVisualizer />
            </SafeSuspense>
        );
    },
    forloopviz: () => {
        return (
            <SafeSuspense>
                <ForLoopVisualizer />
            </SafeSuspense>
        );
    },
    exceptionviz: () => {
        return (
            <SafeSuspense>
                <ExceptionVisualizer />
            </SafeSuspense>
        );
    },
    ecaviz: () => {
        return (
            <SafeSuspense>
                <ECAVisualizer />
            </SafeSuspense>
        );
    },
    triggerviz: () => {
        return (
            <SafeSuspense>
                <TriggerOrderVisualizer />
            </SafeSuspense>
        );
    },
    tgvarsviz: () => {
        return (
            <SafeSuspense>
                <TriggerVarsVisualizer />
            </SafeSuspense>
        );
    },
    trigretviz: () => {
        return (
            <SafeSuspense>
                <TriggerReturnVisualizer />
            </SafeSuspense>
        );
    },
    incrtriggerviz: () => {
        return (
            <SafeSuspense>
                <IncrementalTriggerVisualizer />
            </SafeSuspense>
        );
    },
    stmtguardviz: () => {
        return (
            <SafeSuspense>
                <StatementGuardVisualizer />
            </SafeSuspense>
        );
    },
    beforemodviz: () => {
        return (
            <SafeSuspense>
                <BeforeModifyVisualizer />
            </SafeSuspense>
        );
    },
    beforefkviz: () => {
        return (
            <SafeSuspense>
                <BeforeFkVisualizer />
            </SafeSuspense>
        );
    },
    jdbcviz: () => {
        return (
            <SafeSuspense>
                <JdbcIntroVisualizer />
            </SafeSuspense>
        );
    },
    jdbcconnviz: () => {
        return (
            <SafeSuspense>
                <JdbcConnectionVisualizer />
            </SafeSuspense>
        );
    },
    jdbcstmtviz: () => {
        return (
            <SafeSuspense>
                <JdbcStatementVisualizer />
            </SafeSuspense>
        );
    },
    resultsetviz: () => {
        return (
            <SafeSuspense>
                <ResultSetVisualizer />
            </SafeSuspense>
        );
    },
    sqlexceptionviz: () => {
        return (
            <SafeSuspense>
                <JdbcExceptionVisualizer />
            </SafeSuspense>
        );
    },
    storagearchviz: () => {
        return (
            <SafeSuspense>
                <StorageArchVisualizer />
            </SafeSuspense>
        );
    },
    slottedpageviz: () => {
        return (
            <SafeSuspense>
                <SlottedPageVisualizer />
            </SafeSuspense>
        );
    },
    evviz: () => {
        return (
            <SafeSuspense>
                <VirtualSpaceVisualizer />
            </SafeSuspense>
        );
    },
    bplusviz: () => {
        return (
            <SafeSuspense>
                <BPlusTreeVisualizer />
            </SafeSuspense>
        );
    },
    bplussizingviz: () => {
        return (
            <SafeSuspense>
                <BPlusSizingVisualizer />
            </SafeSuspense>
        );
    },
    indexcostviz: () => {
        return (
            <SafeSuspense>
                <IndexCostVisualizer />
            </SafeSuspense>
        );
    },
    multiindexviz: () => {
        return (
            <SafeSuspense>
                <MultiAttrIndexVisualizer />
            </SafeSuspense>
        );
    },
    strategyviz: () => {
        return (
            <SafeSuspense>
                <IndexStrategyVisualizer />
            </SafeSuspense>
        );
    },
    domainviz: () => {
        return (
            <SafeSuspense>
                <DomainVisualizer />
            </SafeSuspense>
        );
    },
    assertionviz: () => {
        return (
            <SafeSuspense>
                <AssertionVisualizer />
            </SafeSuspense>
        );
    },
    stackviz: () => {
        return (
            <SafeSuspense>
                <StackVisualizer />
            </SafeSuspense>
        );
    },
    queueviz: () => {
        return (
            <SafeSuspense>
                <QueueVisualizer />
            </SafeSuspense>
        );
    },
    heapviz: () => {
        return (
            <SafeSuspense>
                <HeapVisualizer />
            </SafeSuspense>
        );
    },
    bstviz: () => {
        return (
            <SafeSuspense>
                <BSTVisualizer />
            </SafeSuspense>
        );
    },
    dictviz: () => {
        return (
            <SafeSuspense>
                <DictVisualizer />
            </SafeSuspense>
        );
    },
    tadviz: () => {
        return (
            <SafeSuspense>
                <TADVisualizer />
            </SafeSuspense>
        );
    },
    directaddressviz: () => {
        return (
            <SafeSuspense>
                <DirectAddressVisualizer />
            </SafeSuspense>
        );
    },
    hashviz: () => {
        return (
            <SafeSuspense>
                <HashVisualizer />
            </SafeSuspense>
        );
    },
    collisionviz: () => {
        return (
            <SafeSuspense>
                <CollisionVisualizer />
            </SafeSuspense>
        );
    },
    chainingviz: () => {
        return (
            <SafeSuspense>
                <ChainingVisualizer />
            </SafeSuspense>
        );
    },
    openaddressviz: () => {
        return (
            <SafeSuspense>
                <OpenAddressVisualizer />
            </SafeSuspense>
        );
    },
    treeterviz: () => {
        return (
            <SafeSuspense>
                <TreeTermVisualizer />
            </SafeSuspense>
        );
    },
    abcviz: () => {
        return (
            <SafeSuspense>
                <ABCVisualizer />
            </SafeSuspense>
        );
    },
    abcdegenviz: () => {
        return (
            <SafeSuspense>
                <ABCDegenerateVisualizer />
            </SafeSuspense>
        );
    },
    avlrotviz: () => {
        return (
            <SafeSuspense>
                <AVLRotVisualizer />
            </SafeSuspense>
        );
    },
    avlinsertviz: () => {
        return (
            <SafeSuspense>
                <AVLInsertVisualizer />
            </SafeSuspense>
        );
    },
    avldeleteviz: () => {
        return (
            <SafeSuspense>
                <AVLDeleteVisualizer />
            </SafeSuspense>
        );
    },
    asymptoticviz: () => {
        return (
            <SafeSuspense>
                <AsymptoticVisualizer />
            </SafeSuspense>
        );
    },
    growthviz: () => {
        return (
            <SafeSuspense>
                <GrowthHierarchyVisualizer />
            </SafeSuspense>
        );
    },
    dncviz: () => {
        return (
            <SafeSuspense>
                <DivideConquerVisualizer />
            </SafeSuspense>
        );
    },
    selectionsortviz: () => {
        return (
            <SafeSuspense>
                <SelectionSortVisualizer />
            </SafeSuspense>
        );
    },
    insertionsortviz: () => {
        return (
            <SafeSuspense>
                <InsertionSortVisualizer />
            </SafeSuspense>
        );
    },
    mergeviz: () => {
        return (
            <SafeSuspense>
                <MergeVisualizer />
            </SafeSuspense>
        );
    },
    mergequeueviz: () => {
        return (
            <SafeSuspense>
                <MergeQueueVisualizer />
            </SafeSuspense>
        );
    },
    quicksortviz: () => {
        return (
            <SafeSuspense>
                <QuickSortVisualizer />
            </SafeSuspense>
        );
    },
    hoarepartviz: () => {
        return (
            <SafeSuspense>
                <HoarePartitionVisualizer />
            </SafeSuspense>
        );
    },
    fastpowerviz: () => {
        return (
            <SafeSuspense>
                <FastPowerVisualizer />
            </SafeSuspense>
        );
    },
    mergerecviz: () => {
        return (
            <SafeSuspense>
                <MergeSortTreeVisualizer />
            </SafeSuspense>
        );
    },
    binarysearchviz: () => {
        return (
            <SafeSuspense>
                <BinarySearchVisualizer />
            </SafeSuspense>
        );
    },
    hybridmergeviz: () => {
        return (
            <SafeSuspense>
                <HybridMergeVisualizer />
            </SafeSuspense>
        );
    },
    mergebottomupviz: () => {
        return (
            <SafeSuspense>
                <MergeBottomUpVisualizer />
            </SafeSuspense>
        );
    },
    karatsubaviz: () => {
        return (
            <SafeSuspense>
                <KaratsubaVisualizer />
            </SafeSuspense>
        );
    },
    naivemultviz: () => {
        return (
            <SafeSuspense>
                <NaiveMultVisualizer />
            </SafeSuspense>
        );
    },
    naivematmultviz: () => {
        return (
            <SafeSuspense>
                <NaiveMatMultVisualizer />
            </SafeSuspense>
        );
    },
    strassenmatmultviz: () => {
        return (
            <SafeSuspense>
                <StrassenVisualizer />
            </SafeSuspense>
        );
    },
    hanoiviz: () => {
        return (
            <SafeSuspense>
                <HanoiVisualizer />
            </SafeSuspense>
        );
    },
    medianviz: () => {
        return (
            <SafeSuspense>
                <MedianVisualizer />
            </SafeSuspense>
        );
    },
    bfprtviz: () => {
        return (
            <SafeSuspense>
                <BFPRTVisualizer />
            </SafeSuspense>
        );
    },
    pqcompareviz: (props: MarkdownComponentProps) => {
        const type = props.type as import("../components/ui/visualizers/eda/PriorityQueueCompareVisualizer").PQVizType | undefined;
        return (
            <SafeSuspense>
                <PriorityQueueCompareVisualizer type={type} />
            </SafeSuspense>
        );
    },
    treetopoviz: () => {
        return (
            <SafeSuspense>
                <TreeTopologyVisualizer />
            </SafeSuspense>
        );
    },
    minmaxheapviz: (props: MarkdownComponentProps) => {
        const type = props.type as "min" | "max" | undefined;
        return (
            <SafeSuspense>
                <MinMaxHeapVisualizer type={type} />
            </SafeSuspense>
        );
    },
    surarviz: () => {
        return (
            <SafeSuspense>
                <HeapSurarVisualizer />
            </SafeSuspense>
        );
    },
    enfonsarviz: () => {
        return (
            <SafeSuspense>
                <HeapEnfonsarVisualizer />
            </SafeSuspense>
        );
    },
    ternaryheapviz: () => {
        return (
            <SafeSuspense>
                <TernaryHeapVisualizer />
            </SafeSuspense>
        );
    },
    heapbuildviz: () => {
        return (
            <SafeSuspense>
                <HeapBuildVisualizer />
            </SafeSuspense>
        );
    },
    heapsortviz: () => {
        return (
            <SafeSuspense>
                <HeapsortVisualizer />
            </SafeSuspense>
        );
    },
    dfsviz: () => {
        return (
            <SafeSuspense>
                <DFSVisualizer />
            </SafeSuspense>
        );
    },
    bfsviz: () => {
        return (
            <SafeSuspense>
                <BFSVisualizer />
            </SafeSuspense>
        );
    },
    dijkstraviz: () => {
        return (
            <SafeSuspense>
                <DijkstraVisualizer />
            </SafeSuspense>
        );
    },
    graphrepviz: () => {
        return (
            <SafeSuspense>
                <GraphRepVisualizer />
            </SafeSuspense>
        );
    },
    toposortviz: () => {
        return (
            <SafeSuspense>
                <TopoSortVisualizer />
            </SafeSuspense>
        );
    },
    mstviz: () => {
        return (
            <SafeSuspense>
                <MSTVisualizer />
            </SafeSuspense>
        );
    },
    gridbfsviz: () => {
        return (
            <SafeSuspense>
                <GridBFSVisualizer />
            </SafeSuspense>
        );
    },
    jugsviz: () => {
        return (
            <SafeSuspense>
                <WaterJugsVisualizer />
            </SafeSuspense>
        );
    },
    backtrackviz: () => {
        return (
            <SafeSuspense>
                <BacktrackVisualizer />
            </SafeSuspense>
        );
    },
    subsetsviz: () => {
        return (
            <SafeSuspense>
                <SubsetsVisualizer />
            </SafeSuspense>
        );
    },
    subsetskviz: () => {
        return (
            <SafeSuspense>
                <SubsetsKVisualizer />
            </SafeSuspense>
        );
    },
    permutationsviz: () => {
        return (
            <SafeSuspense>
                <PermutationsVisualizer />
            </SafeSuspense>
        );
    },
    nqueensviz: () => {
        return (
            <SafeSuspense>
                <NQueensVisualizer />
            </SafeSuspense>
        );
    },
    backtrack2dviz: () => {
        return (
            <SafeSuspense>
                <Backtrack2DVisualizer />
            </SafeSuspense>
        );
    },
    derangementsviz: () => {
        return (
            <SafeSuspense>
                <DerangementsVisualizer />
            </SafeSuspense>
        );
    },
    hamiltonviz: () => {
        return (
            <SafeSuspense>
                <HamiltonVisualizer />
            </SafeSuspense>
        );
    },
    knapsackviz: () => {
        return (
            <SafeSuspense>
                <KnapsackVisualizer />
            </SafeSuspense>
        );
    },
    pnpviz: () => {
        return (
            <SafeSuspense>
                <PNPClassesVisualizer />
            </SafeSuspense>
        );
    },
    reductiontreeviz: () => {
        return (
            <SafeSuspense>
                <ReductionTreeVisualizer />
            </SafeSuspense>
        );
    },
    vectorviz: () => {
        return (
            <SafeSuspense>
                <VectorVisualizer />
            </SafeSuspense>
        );
    },
    linkedlistviz: () => {
        return (
            <SafeSuspense>
                <ListVisualizer />
            </SafeSuspense>
        );
    },
    pointerviz: () => {
        return (
            <SafeSuspense>
                <PointerVisualizer />
            </SafeSuspense>
        );
    },
    listviz: (props: MarkdownComponentProps) => {
        return (
            <SafeSuspense>
                <ListGraphVisualizer {...(props as unknown as React.ComponentProps<typeof ListGraphVisualizer>)} />
            </SafeSuspense>
        );
    },
    bintreeviz: () => {
        return (
            <SafeSuspense>
                <BinTreeVisualizer />
            </SafeSuspense>
        );
    },
    proofviz: (props: MarkdownComponentProps) => {
        return (
            <SafeSuspense>
                <SimulationPlayer type="proof" proofId={props.proof as string} />
            </SafeSuspense>
        );
    },
    mafs: (props: MarkdownComponentProps) => {
        const { node: _node, ...rest } = props;
        return (
            <SafeSuspense>
                <MafsVisualizer {...(rest as unknown as React.ComponentProps<typeof MafsVisualizer>)} />
            </SafeSuspense>
        );
    },
    threeviz: (props: MarkdownComponentProps) => {
        const { node: _node, ...rest } = props;
        return (
            <SafeSuspense>
                <ThreeVisualizer {...(rest as unknown as React.ComponentProps<typeof ThreeVisualizer>)} />
            </SafeSuspense>
        );
    },
    linkedinviz: (props: MarkdownComponentProps) => {
        const { node: _node, ...rest } = props;
        return (
            <SafeSuspense>
                <LinkedInEmbed {...(rest as unknown as React.ComponentProps<typeof LinkedInEmbed>)} />
            </SafeSuspense>
        );
    },
    youtubeviz: (props: MarkdownComponentProps) => {
        const { node: _node, ...rest } = props;
        return (
            <SafeSuspense>
                <YoutubeEmbed {...(rest as unknown as React.ComponentProps<typeof YoutubeEmbed>)} />
            </SafeSuspense>
        );
    },
    shellviz: (props: MarkdownComponentProps) => {
        const { node: _node, ...rest } = props;
        return (
            <SafeSuspense>
                <OpenSUSEShellPlayer {...(rest as any)} />
            </SafeSuspense>
        );
    },
    osmediatorviz: () => {
        return (
            <SafeSuspense>
                <OSMediatorViz />
            </SafeSuspense>
        );
    },
    compileviz: () => {
        return (
            <SafeSuspense>
                <CCompilePipelineViz />
            </SafeSuspense>
        );
    },
    processviz: () => {
        return (
            <SafeSuspense>
                <ProcessStatesViz />
            </SafeSuspense>
        );
    },
    procoverviewviz: () => {
        return (
            <SafeSuspense>
                <ProcessOverviewViz />
            </SafeSuspense>
        );
    },
    processoverviewviz: () => {
        return (
            <SafeSuspense>
                <ProcessOverviewViz />
            </SafeSuspense>
        );
    },
    signalpcbviz: () => {
        return (
            <SafeSuspense>
                <SignalPcbViz />
            </SafeSuspense>
        );
    },
    killviz: () => {
        return (
            <SafeSuspense>
                <KillViz />
            </SafeSuspense>
        );
    },
    sigactionviz: () => {
        return (
            <SafeSuspense>
                <SigactionViz />
            </SafeSuspense>
        );
    },
    sigprocmaskviz: () => {
        return (
            <SafeSuspense>
                <SigmaskViz />
            </SafeSuspense>
        );
    },
    sigmaskviz: () => {
        return (
            <SafeSuspense>
                <SigmaskViz />
            </SafeSuspense>
        );
    },
    sigsuspendviz: () => {
        return (
            <SafeSuspense>
                <SigsuspendViz />
            </SafeSuspense>
        );
    },
    alarmviz: () => {
        return (
            <SafeSuspense>
                <AlarmViz />
            </SafeSuspense>
        );
    },
    forkviz: () => {
        return (
            <SafeSuspense>
                <ForkViz />
            </SafeSuspense>
        );
    },
    execviz: () => {
        return (
            <SafeSuspense>
                <ExecViz />
            </SafeSuspense>
        );
    },
    blockedviz: () => {
        return (
            <SafeSuspense>
                <BlockedViz />
            </SafeSuspense>
        );
    },
    zombieviz: () => {
        return (
            <SafeSuspense>
                <ZombieViz />
            </SafeSuspense>
        );
    },
    stoppedviz: () => {
        return (
            <SafeSuspense>
                <StoppedViz />
            </SafeSuspense>
        );
    },
    contextswitchviz: () => {
        return (
            <SafeSuspense>
                <ContextSwitchViz />
            </SafeSuspense>
        );
    },
    schedulerviz: () => {
        return (
            <SafeSuspense>
                <SchedulerViz />
            </SafeSuspense>
        );
    },
    roundrobinviz: () => {
        return (
            <SafeSuspense>
                <RoundRobinViz />
            </SafeSuspense>
        );
    },
    cfsviz: () => {
        return (
            <SafeSuspense>
                <CFSViz />
            </SafeSuspense>
        );
    },
    mmuviz: () => {
        return (
            <SafeSuspense>
                <MMUViz />
            </SafeSuspense>
        );
    },
    tlbviz: () => {
        return (
            <SafeSuspense>
                <TLBViz />
            </SafeSuspense>
        );
    },
    pagetableviz: () => {
        return (
            <SafeSuspense>
                <PageTableViz />
            </SafeSuspense>
        );
    },
    pagingviz: () => {
        return (
            <SafeSuspense>
                <PagingViz />
            </SafeSuspense>
        );
    },
    memlayoutviz: () => {
        return (
            <SafeSuspense>
                <MemLayoutViz />
            </SafeSuspense>
        );
    },
    sbrkviz: () => {
        return (
            <SafeSuspense>
                <SbrkViz />
            </SafeSuspense>
        );
    },
    mallocviz: () => {
        return (
            <SafeSuspense>
                <MallocViz />
            </SafeSuspense>
        );
    },
    mmapviz: () => {
        return (
            <SafeSuspense>
                <MmapViz />
            </SafeSuspense>
        );
    },
    thrashingviz: () => {
        return (
            <SafeSuspense>
                <ThrashingViz />
            </SafeSuspense>
        );
    },
    pagefaultviz: () => {
        return (
            <SafeSuspense>
                <PageFaultViz />
            </SafeSuspense>
        );
    },
    cowviz: () => {
        return (
            <SafeSuspense>
                <COWViz />
            </SafeSuspense>
        );
    },
    sharedlibviz: () => {
        return (
            <SafeSuspense>
                <SharedLibViz />
            </SafeSuspense>
        );
    },
    demandpagingviz: () => {
        return (
            <SafeSuspense>
                <DemandPagingViz />
            </SafeSuspense>
        );
    },
    addrspaceviz: () => {
        return (
            <SafeSuspense>
                <AddrSpaceViz />
            </SafeSuspense>
        );
    },
    fragviz: () => {
        return (
            <SafeSuspense>
                <FragViz />
            </SafeSuspense>
        );
    },
    pagereplaceviz: () => {
        return (
            <SafeSuspense>
                <PageReplaceViz />
            </SafeSuspense>
        );
    },
    iolayersviz: () => {
        return (
            <SafeSuspense>
                <IoLayersViz />
            </SafeSuspense>
        );
    },
    kerneltablesviz: () => {
        return (
            <SafeSuspense>
                <KernelTablesViz />
            </SafeSuspense>
        );
    },
    ioblockingviz: () => {
        return (
            <SafeSuspense>
                <IoBlockingViz />
            </SafeSuspense>
        );
    },
    dup2viz: () => {
        return (
            <SafeSuspense>
                <Dup2Viz />
            </SafeSuspense>
        );
    },
    pipeviz: () => {
        return (
            <SafeSuspense>
                <PipeViz />
            </SafeSuspense>
        );
    },
    forkioviz: () => {
        return (
            <SafeSuspense>
                <ForkIoViz />
            </SafeSuspense>
        );
    },
    unixfsviz: () => {
        return (
            <SafeSuspense>
                <UnixFsViz />
            </SafeSuspense>
        );
    },
    threadmodelsviz: () => {
        return (
            <SafeSuspense>
                <ThreadModelsViz />
            </SafeSuspense>
        );
    },
    threadmemoryviz: () => {
        return (
            <SafeSuspense>
                <ThreadMemoryViz />
            </SafeSuspense>
        );
    },
    pthreadviz: () => {
        return (
            <SafeSuspense>
                <PthreadViz />
            </SafeSuspense>
        );
    },
    raceviz: () => {
        return (
            <SafeSuspense>
                <RaceConditionViz />
            </SafeSuspense>
        );
    },
    mutexviz: () => {
        return (
            <SafeSuspense>
                <MutexViz />
            </SafeSuspense>
        );
    },
    pre: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
    code(props: React.ComponentPropsWithoutRef<'code'> & { metadata?: string }) {
        const { children, className, ...rest } = props;

        if (className?.includes('language-math')) {
            const isDisplay = className.includes('math-display') || !className.includes('math-inline');
            const rawTex = String(children ?? '').replace(/\n$/, '');
            const html = renderKatexCached(rawTex, isDisplay);
            if (isDisplay) {
                return (
                    <span
                        className="katex-display-wrapper block my-4 overflow-x-auto overflow-y-hidden py-1"
                        dangerouslySetInnerHTML={{ __html: html }}
                    />
                );
            }
            return (
                <span
                    className="katex-inline-wrapper"
                    dangerouslySetInnerHTML={{ __html: html }}
                />
            );
        }

        const match = /language-([\w+-]+)/.exec(className || '');

        // Access metadata passed by remarkCodeMetadata via hProperties -> props
        const metadata = props.metadata || '';
        const titleMatch = metadata.match(/\[(.*?)\]/);
        const title = titleMatch ? titleMatch[1] : undefined;

        return match ? (
            <div className="not-prose my-8 -mx-4 md:mx-0">
                <SafeSuspense>
                    <CodeBlock
                        code={String(children).replace(/\n$/, '')}
                        language={match[1]}
                        title={title}
                    />
                </SafeSuspense>
            </div>
        ) : (
            <code {...rest}
                className="px-1.5 py-0.5 rounded-md bg-white/10 text-sky-300 font-mono text-[0.9em] border border-white/5">
                {children}
            </code>
        );
    },
    h1: ({ ...props }) => (
        <h1 className="text-3xl md:text-4xl font-bold text-white mt-16 mb-6 scroll-mt-24 md:scroll-mt-28 tracking-tight" {...props} />
    ),
    h2: ({ ...props }) => (
        <h2 className="text-2xl md:text-3xl font-bold text-slate-100 mt-16 mb-6 scroll-mt-24 md:scroll-mt-28 tracking-tight" {...props} />
    ),
    h3: ({ ...props }) => (
        <h3 className="text-xl font-semibold text-white mt-10 mb-4 scroll-mt-24 md:scroll-mt-28" {...props} />
    ),
    h4: ({ ...props }) => (
        <h4 className="text-sm font-bold -mb-4 text-slate-100" {...props} />
    ),
    p: ({ ...props }) => (
        <p className="text-slate-300 leading-8 mb-6 text-lg" {...props} />
    ),
    ul: ({ ...props }) => (
        <ul className="space-y-2 my-6 list-disc pl-6 marker:text-slate-500 [&_ul]:my-2 [&_ul]:list-[circle] [&_ul]:marker:text-slate-600" {...props} />
    ),
    ol: ({ ...props }) => (
        <ol className="space-y-2 my-6 list-decimal pl-6 marker:text-slate-500 marker:font-bold" {...props} />
    ),
    li: ({ ...props }) => (
        <li className="text-slate-300 pl-2 leading-relaxed" {...props} />
    ),
    strong: ({ ...props }) => (
        <strong className="font-bold text-white" {...props} />
    ),
    blockquote: ({ ...props }) => (
        <blockquote
            className="border-l-4 border-sky-500/50 bg-sky-500/5 px-6 py-4 rounded-r-xl my-8 text-slate-300 italic not-prose" {...props} />
    ),
    table: ({ ...props }) => (
        <div className="overflow-x-auto my-8 border border-white/10 rounded-xl bg-slate-900/40 not-prose">
            <table className="w-full text-left text-sm" {...props} />
        </div>
    ),
    thead: ({ ...props }) => (
        <thead className="bg-slate-800/80 border-b border-white/10 text-slate-200 font-bold" {...props} />
    ),
    th: ({ ...props }) => (
        <th className="px-4 py-3 border-r border-white/10 last:border-r-0" {...props} />
    ),
    td: ({ ...props }) => (
        <td className="px-4 py-3 border-b text-slate-300 border-r border-white/10 last:border-r-0 group-last:border-b-0" {...props} />
    ),
    tr: ({ ...props }) => (
        <tr className="group" {...props} />
    ),
    mark: ({ ...props }) => (
        <mark className="bg-amber-500/20 text-amber-200 font-medium rounded-sm px-1.5 py-0.5" {...props} />
    ),
    object: ({ ...props }: React.ComponentPropsWithoutRef<'object'> & { src?: string }) => {
        const data = (props.data || props.src) as string;
        const type = (props.type as string) || '';
        const isPdf = type === 'application/pdf' || (typeof data === 'string' && data.toLowerCase().includes('.pdf'));

        if (isPdf && data) {
            return (
                <SafeSuspense>
                    <PdfEmbedViewer data={data} {...props} />
                </SafeSuspense>
            );
        }

        return <object {...props} />;
    }
};

const rehypePluginsConfig = [
    rehypeRaw,
    [rehypeSanitize, {
        ...defaultSchema,
        tagNames: [
            ...(defaultSchema.tagNames || []),
            'svg', 'path', 'polyline', 'line', 'polygon', 'rect', 'circle', 'g',
            'shellviz', 'download', 'videoviz', 'accordion', 'graph', 'callout', 'algoviz', 'oopviz', 'sqlviz', 'distinctviz', 'groupbyviz', 'aggregateviz', 'naturaljoinviz', 'unionviz', 'joinaggviz', 'extractviz', 'intervalviz', 'relalgviz', 'umlviz', 'uml2relviz', 'dmlviz', 'deleteviz', 'updateviz', 'dacviz', 'viewviz', 'viewupdviz', 'dbhierarchyviz', 'sessionviz', 'txviz', 'acidviz', 'interferencesviz', 'recoverviz', 'granuleviz', 'precedenceviz', 'lockviz', 'pr2fviz', 'isolationviz', 'deadlockviz', 'logviz', 'plpgsqlviz', 'returnviz', 'setofviz', 'varviz', 'foundviz', 'forloopviz', 'exceptionviz', 'ecaviz', 'triggerviz', 'tgvarsviz', 'trigretviz', 'incrtriggerviz', 'stmtguardviz', 'beforemodviz', 'beforefkviz', 'jdbcviz', 'jdbcconnviz', 'jdbcstmtviz', 'resultsetviz', 'sqlexceptionviz', 'storagearchviz', 'slottedpageviz', 'evviz', 'bplusviz', 'bplussizingviz', 'indexcostviz', 'multiindexviz', 'strategyviz', 'domainviz', 'assertionviz',
            'stackviz', 'queueviz', 'heapviz', 'bstviz', 'vectorviz', 'linkedlistviz', 'pointerviz',
            'listviz', 'bintreeviz', 'proofviz', 'mafs', 'threeviz', 'three',
            'asymptoticviz', 'growthviz', 'dncviz', 'selectionsortviz', 'insertionsortviz', 'mergeviz', 'mergequeueviz', 'quicksortviz', 'hoarepartviz', 'fastpowerviz', 'mergerecviz', 'binarysearchviz', 'hybridmergeviz', 'mergebottomupviz', 'karatsubaviz', 'naivemultviz', 'naivematmultviz', 'strassenmatmultviz', 'hanoiviz', 'medianviz', 'bfprtviz', 'pqcompareviz', 'treetopoviz', 'minmaxheapviz', 'surarviz', 'enfonsarviz', 'ternaryheapviz', 'heapbuildviz', 'heapsortviz', 'dfsviz', 'bfsviz', 'dijkstraviz', 'graphrepviz', 'toposortviz', 'mstviz', 'gridbfsviz', 'jugsviz', 'backtrackviz', 'subsetsviz', 'subsetskviz', 'permutationsviz', 'nqueensviz', 'backtrack2dviz', 'derangementsviz', 'hamiltonviz', 'knapsackviz', 'pnpviz', 'reductiontreeviz', 'dictviz', 'tadviz', 'directaddressviz', 'hashviz', 'collisionviz', 'chainingviz', 'openaddressviz', 'treeterviz', 'abcviz', 'abcdegenviz', 'avlrotviz', 'avlinsertviz', 'avldeleteviz', 'osmediatorviz', 'compileviz', 'processviz', 'procoverviewviz', 'processoverviewviz', 'signalpcbviz', 'killviz', 'sigactionviz', 'sigprocmaskviz', 'sigmaskviz', 'sigsuspendviz', 'alarmviz', 'forkviz', 'execviz', 'blockedviz', 'zombieviz', 'stoppedviz', 'contextswitchviz', 'schedulerviz', 'roundrobinviz', 'cfsviz', 'mmuviz', 'tlbviz', 'pagetableviz', 'pagingviz', 'memlayoutviz', 'sbrkviz', 'mallocviz', 'mmapviz', 'thrashingviz', 'pagefaultviz', 'sharedlibviz', 'cowviz', 'demandpagingviz', 'addrspaceviz', 'fragviz', 'pagereplaceviz', 'iolayersviz', 'kerneltablesviz', 'ioblockingviz', 'dup2viz', 'pipeviz', 'forkioviz', 'unixfsviz', 'threadmodelsviz', 'threadmemoryviz', 'pthreadviz', 'raceviz', 'mutexviz', 'linkedinviz', 'youtubeviz', 'object', 'mark'
        ],
        attributes: {
            ...defaultSchema.attributes,
            'code': ['className', 'metadata'],
            '*': ['className', 'class', 'style', 'id'],
            'a': ['href', 'target', 'rel', 'download', 'className', 'class', 'title'],
            'svg': ['xmlns', 'width', 'height', 'viewBox', 'fill', 'stroke', 'strokeWidth', 'strokeLinecap', 'strokeLinejoin', 'className', 'class', 'style'],
            'path': ['d', 'fill', 'stroke', 'strokeWidth', 'strokeLinecap', 'strokeLinejoin', 'className', 'class'],
            'polyline': ['points', 'fill', 'stroke', 'strokeWidth', 'strokeLinecap', 'strokeLinejoin', 'className', 'class'],
            'line': ['x1', 'y1', 'x2', 'y2', 'fill', 'stroke', 'strokeWidth', 'strokeLinecap', 'strokeLinejoin', 'className', 'class'],
            'circle': ['cx', 'cy', 'r', 'fill', 'stroke', 'strokeWidth', 'className', 'class'],
            'rect': ['x', 'y', 'width', 'height', 'rx', 'ry', 'fill', 'stroke', 'strokeWidth', 'className', 'class'],
            'download': ['href', 'url', 'src', 'label', 'title', 'format', 'type', 'description'],
            'videoviz': ['src', 'url', 'delay', 'transparent'],
            'shellviz': ['scenario', 'title', 'initialCommand', 'command', 'initialInput', 'suggestions', 'variant', 'compact'],
            'oopviz': ['simulation'],
            'algoviz': ['algorithm'],
            'sqlviz': ['simulation', 'defaultTab'],
            'umlviz': ['schema', 'title', 'height'],
            'uml2relviz': [],
            'dmlviz': ['operation', 'type'],
            'deleteviz': [],
            'updateviz': [],
            'dacviz': [],
            'viewviz': [],
            'viewupdviz': [],
            'proofviz': ['proof'],
            'youtubeviz': ['src', 'caption'],
            'linkedinviz': ['src'],
            'mafs': ['type'],
            'threeviz': ['type'],
            'graph': ['edges', 'nodes', 'height', 'directed'],
            'listviz': ['edges', 'nodes', 'height', 'directed'],
            'accordion': ['title', 'defaultOpen'],
            'callout': ['type', 'title'],
            'pqcompareviz': ['type', 'mode', 'operation'],
            'graphrepviz': ['mode'],
            'gridbfsviz': [],
            'jugsviz': [],
            'backtrackviz': [],
            'subsetsviz': [],
            'subsetskviz': [],
            'nqueensviz': [],
            'backtrack2dviz': [],
            'permutationsviz': [],
            'derangementsviz': [],
            'hamiltonviz': [],
            'knapsackviz': [],
            'pnpviz': [],
            'reductiontreeviz': [],
            'minmaxheapviz': ['type', 'variant'],
            'object': ['data', 'type', 'width', 'height'],
        }
    }],
    rehypeHeadingIds,
];

const remarkPluginsConfig = [remarkDirective, remarkDirectiveRehype, remarkCodeMetadata, remarkGfm, remarkMark, remarkMath];

/**
 * MarkdownRenderer — Memoized to prevent the 9-pass AST pipeline
 * from re-executing on every parent re-render (critical for scroll-driven
 * animations in TopicPage that trigger 60fps re-renders).
 */
export const MarkdownRenderer = React.memo(
    function MarkdownRenderer({ content, components: customComponents }: MarkdownRendererProps) {
        const mergedComponents = React.useMemo(() => {
            return {
                ...defaultComponents,
                ...customComponents,
            };
        }, [customComponents]);

        return (
            <VizErrorBoundary>
                <ReactMarkdown
                    rehypePlugins={rehypePluginsConfig as import('unified').PluggableList}
                    remarkPlugins={remarkPluginsConfig as import('unified').PluggableList}
                    components={mergedComponents as unknown as React.ComponentProps<typeof ReactMarkdown>["components"]}
                >
                    {content}
                </ReactMarkdown>
            </VizErrorBoundary>
        );
    },
    (prev, next) => prev.content === next.content && prev.components === next.components
);
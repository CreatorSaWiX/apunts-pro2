"use client";

import React, { useState } from "react";

type NodeId =
    | "cnf-sat"
    | "3-sat"
    | "clica"
    | "si"
    | "rv"
    | "3-color"
    | "k-color"
    | "1-sat"
    | "2-sat"
    | "2-color";

interface TreeNode {
    id: NodeId;
    label: string;
    sublabel?: string;
    x: number;
    y: number;
    w: number;
    kind: "root" | "npc" | "p";
    parent: NodeId | null;
    reductionTitle: string;
    mapping: string;
    intuition: string;
    witness: string;
}

const NODES: TreeNode[] = [
    {
        id: "cnf-sat",
        label: "CNF-SAT",
        sublabel: "Cook-Levin",
        x: 340,
        y: 36,
        w: 112,
        kind: "root",
        parent: null,
        reductionTitle: "Punt de partida (Teorema de Cook-Levin, 1971)",
        mapping: "Tot A ∈ NP  ≤p  CNF-SAT",
        intuition: "Qualsevol verificador polinòmic es pot traduir a un circuit lògic AND/OR/NOT i convertir en una fórmula CNF satisfactible sii existeix un testimoni vàlid.",
        witness: "Assignació booleana α de n bits (avaluació en temps polinòmic).",
    },
    {
        id: "3-sat",
        label: "3-SAT",
        sublabel: "≤ 3 literals",
        x: 115,
        y: 124,
        w: 102,
        kind: "npc",
        parent: "cnf-sat",
        reductionTitle: "CNF-SAT  ≤p  3-SAT",
        mapping: "(a₁ ∨ … ∨ aₖ) ↦ (a₁∨a₂∨z₂) ∧ (¬z₂∨a₃∨z₃) ∧ …",
        intuition: "Les clàusules de mida > 3 es parteixen en una cadena de clàusules de 3 literals connectades per variables pont noves zᵢ que propaguen si algun literal és cert.",
        witness: "Assignació booleana α de n bits.",
    },
    {
        id: "clica",
        label: "CLICA",
        sublabel: "Subgraf complet",
        x: 340,
        y: 124,
        w: 106,
        kind: "npc",
        parent: "cnf-sat",
        reductionTitle: "CNF-SAT  ≤p  CLICA",
        mapping: "F (m clàusules) ↦ (G, m) amb vèrtexs (lᵢ, j)",
        intuition: "Creem un vèrtex per cada ocurrència d'un literal i posem aresta entre parells de clàusules diferents que no es contradiguin. Una clica de mida m tria 1 literal cert per clàusula.",
        witness: "Subconjunt S ⊆ V de mida k comprovable en O(k²·n).",
    },
    {
        id: "3-color",
        label: "3-COLOR",
        sublabel: "3 colors",
        x: 565,
        y: 124,
        w: 106,
        kind: "npc",
        parent: "cnf-sat",
        reductionTitle: "CNF-SAT  ≤p  3-COLOR",
        mapping: "F ↦ G amb triangle {V, G, B}, parells (x, ¬x) i gadgets",
        intuition: "Els colors fan de Cert (G) i Fals (V). Cada parell (x, ¬x) connectat a B té valors oposats, i cada clàusula afegeix un subgraf que només es pot 3-colorir si algun literal és G.",
        witness: "Coloració c : V → {0, 1, 2} comprovable en Θ(n + m).",
    },
    {
        id: "si",
        label: "SI",
        sublabel: "Subconj. indep.",
        x: 340,
        y: 204,
        w: 106,
        kind: "npc",
        parent: "clica",
        reductionTitle: "CLICA  ≤p  SI",
        mapping: "(G, k) ↦ (Ḡ, k)  (graf complementari)",
        intuition: "Un conjunt de k vèrtexs té totes les arestes possibles a G sii no en té cap al graf complementari Ḡ (on invertim arestes per no-arestes).",
        witness: "Conjunt H ⊆ V de mida k sense arestes internes.",
    },
    {
        id: "rv",
        label: "RV",
        sublabel: "Recobriment",
        x: 340,
        y: 280,
        w: 106,
        kind: "npc",
        parent: "si",
        reductionTitle: "SI  ≤p  RV",
        mapping: "(G, k) ↦ (G, n − k)  on n = |V|",
        intuition: "H és un conjunt independent de mida k sii cap aresta té els dos extrems dins H, és a dir, sii V \\ H (mida n − k) toca totes les arestes de G.",
        witness: "Conjunt R ⊆ V de mida k que toca totes les arestes.",
    },
    {
        id: "k-color",
        label: "k-COLOR",
        sublabel: "k > 3",
        x: 565,
        y: 204,
        w: 106,
        kind: "npc",
        parent: "3-color",
        reductionTitle: "3-COLOR  ≤p  k-COLOR (k > 3)",
        mapping: "G ↦ G + K_{k−3} connectat a tot G",
        intuition: "Els k − 3 vèrtexs nous del subgraf complet consumeixen obligatòriament k − 3 colors propis, deixant exactament 3 colors lliures per pintar G.",
        witness: "Coloració c : V → {1, …, k} comprovable en Θ(n + m).",
    },
    {
        id: "1-sat",
        label: "1-SAT",
        x: 68,
        y: 280,
        w: 76,
        kind: "p",
        parent: null,
        reductionTitle: "Cas particular tractable (∈ P)",
        mapping: "Sense reducció a NP-C (algorisme lineal directe)",
        intuition: "Amb 1 sol literal per clàusula, només cal comprovar que no apareguin alhora una variable x i la seva negació ¬x.",
        witness: "Decidible directament en Θ(n).",
    },
    {
        id: "2-sat",
        label: "2-SAT",
        x: 158,
        y: 280,
        w: 76,
        kind: "p",
        parent: null,
        reductionTitle: "Cas particular tractable (∈ P)",
        mapping: "(a ∨ b) ≡ (¬a ⇒ b) ∧ (¬b ⇒ a)",
        intuition: "Transformem la fórmula en un graf dirigit d'implicacions: és insatisfactible sii alguna variable x té camí dirigit fins a ¬x i retorn fins a x.",
        witness: "Decidible en temps polinòmic (BFS/DFS o SCC).",
    },
    {
        id: "2-color",
        label: "1 / 2-COLOR",
        x: 565,
        y: 280,
        w: 106,
        kind: "p",
        parent: null,
        reductionTitle: "Cas particular tractable (∈ P)",
        mapping: "1-COLOR: E = ∅ · 2-COLOR: graf bipartit",
        intuition: "Pintar amb 2 colors equival a comprovar que no hi ha cicles de longitud senar mitjançant un recorregut BFS/DFS alternant colors.",
        witness: "Decidible directament en Θ(n + m).",
    },
];

const NODE_MAP = new Map<NodeId, TreeNode>(NODES.map((n) => [n.id, n]));

const EDGES: { from: NodeId; to: NodeId }[] = [
    { from: "cnf-sat", to: "3-sat" },
    { from: "cnf-sat", to: "clica" },
    { from: "cnf-sat", to: "3-color" },
    { from: "clica", to: "si" },
    { from: "si", to: "rv" },
    { from: "3-color", to: "k-color" },
];

function getAncestorChain(id: NodeId): Set<NodeId> {
    const chain = new Set<NodeId>();
    let cur: NodeId | null = id;
    while (cur) {
        chain.add(cur);
        cur = NODE_MAP.get(cur)?.parent ?? null;
    }
    return chain;
}

export default function ReductionTreeVisualizer() {
    const [selectedId, setSelectedId] = useState<NodeId>("clica");
    const [collapseP, setCollapseP] = useState<boolean>(false);

    const selectedNode = NODE_MAP.get(selectedId) ?? NODES[0];
    const activeChain = getAncestorChain(selectedId);

    const canSimulateCollapse = selectedNode.kind !== "p";

    const getNodeVisual = (node: TreeNode) => {
        const isSelected = node.id === selectedId;
        const inChain = activeChain.has(node.id);

        if (collapseP && canSimulateCollapse) {
            // Everything NP-C collapses into P!
            return {
                box: isSelected
                    ? "fill-emerald-500/35 stroke-emerald-300"
                    : "fill-emerald-500/20 stroke-emerald-400/70",
                text: "fill-emerald-100",
                sub: "fill-emerald-300/90",
            };
        }

        if (node.kind === "p") {
            return {
                box: isSelected
                    ? "fill-emerald-500/30 stroke-emerald-300"
                    : "fill-emerald-500/12 stroke-emerald-400/50 hover:fill-emerald-500/20",
                text: "fill-emerald-200",
                sub: "fill-emerald-300/75",
            };
        }

        if (node.kind === "root") {
            return {
                box: isSelected
                    ? "fill-amber-500/35 stroke-amber-300"
                    : inChain
                    ? "fill-amber-500/25 stroke-amber-400/80"
                    : "fill-amber-500/15 stroke-amber-400/50 hover:fill-amber-500/25",
                text: "fill-amber-100",
                sub: "fill-amber-300/85",
            };
        }

        return {
            box: isSelected
                ? "fill-sky-500/30 stroke-sky-300"
                : inChain
                ? "fill-violet-500/25 stroke-violet-300/80"
                : "fill-white/[0.04] stroke-white/20 hover:fill-white/[0.08]",
            text: isSelected || inChain ? "fill-white" : "fill-slate-200",
            sub: isSelected ? "fill-sky-300" : "fill-slate-400",
        };
    };

    return (
        <div className="w-full my-7 font-mono text-xs select-none not-prose flex flex-col items-center gap-4">
            {/* Top controls */}
            <div className="w-full max-w-3xl flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-3 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-sm bg-amber-400/30 border border-amber-400/70 inline-block" />
                        Cook-Levin
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-sm bg-violet-400/25 border border-violet-400/70 inline-block" />
                        NP-complet
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400/25 border border-emerald-400/70 inline-block" />
                        Tractable (∈ P)
                    </span>
                </div>

                <button
                    type="button"
                    onClick={() => setCollapseP((v) => !v)}
                    disabled={!canSimulateCollapse}
                    className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-all border ${
                        !canSimulateCollapse
                            ? "opacity-40 cursor-not-allowed bg-white/[0.02] border-white/10 text-slate-500"
                            : collapseP
                            ? "bg-emerald-500/25 text-emerald-200 border-emerald-400/60 shadow-sm"
                            : "bg-white/[0.04] text-slate-300 hover:text-white border-white/15 hover:border-emerald-400/50"
                    }`}
                >
                    {collapseP && canSimulateCollapse
                        ? `✓ ${selectedNode.label} ∈ P ⇒ Tot NP = P`
                        : `Simular ${canSimulateCollapse ? selectedNode.label : "NP-C"} ∈ P`}
                </button>
            </div>

            {/* Interactive SVG tree */}
            <svg viewBox="0 0 680 322" className="w-full max-w-3xl h-auto overflow-visible" aria-label="Arbre de reduccions polinòmiques">
                <defs>
                    <marker id="red-arrow-dim" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="rgba(148,163,184,0.55)" />
                    </marker>
                    <marker id="red-arrow-lit" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
                    </marker>
                    <marker id="red-arrow-p" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
                    </marker>
                </defs>

                {/* Subtle P-frontier separator */}
                <line
                    x1="28"
                    y1="246"
                    x2="232"
                    y2="246"
                    stroke="rgba(52, 211, 153, 0.28)"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                />
                <line
                    x1="480"
                    y1="246"
                    x2="652"
                    y2="246"
                    stroke="rgba(52, 211, 153, 0.28)"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                />
                <text x="113" y="239" textAnchor="middle" className="fill-emerald-400/70 text-[9px] uppercase tracking-wider">
                    Casos particulars ∈ P
                </text>
                <text x="565" y="239" textAnchor="middle" className="fill-emerald-400/70 text-[9px] uppercase tracking-wider">
                    Casos particulars ∈ P
                </text>

                {/* Reduction arrows */}
                {EDGES.map(({ from, to }) => {
                    const a = NODE_MAP.get(from)!;
                    const b = NODE_MAP.get(to)!;
                    const x1 = a.x;
                    const y1 = a.y + 20;
                    const x2 = b.x;
                    const y2 = b.y - 22;

                    const isHighlighted = activeChain.has(from) && activeChain.has(to);
                    const isCollapsed = collapseP && canSimulateCollapse;

                    return (
                        <g key={`${from}-${to}`}>
                            <line
                                x1={x1}
                                y1={y1}
                                x2={x2}
                                y2={y2}
                                stroke={
                                    isCollapsed
                                        ? "#34d399"
                                        : isHighlighted
                                        ? "#38bdf8"
                                        : "rgba(148, 163, 184, 0.35)"
                                }
                                strokeWidth={isCollapsed || isHighlighted ? 2 : 1.3}
                                markerEnd={
                                    isCollapsed
                                        ? "url(#red-arrow-p)"
                                        : isHighlighted
                                        ? "url(#red-arrow-lit)"
                                        : "url(#red-arrow-dim)"
                                }
                                className="transition-all duration-200"
                            />
                            {/* ≤p label on edge */}
                            <text
                                x={(x1 + x2) / 2 + (x1 === x2 ? 12 : x2 < x1 ? -14 : 14)}
                                y={(y1 + y2) / 2 + 2}
                                textAnchor="middle"
                                className={`text-[9px] font-bold ${
                                    isCollapsed
                                        ? "fill-emerald-300"
                                        : isHighlighted
                                        ? "fill-sky-300"
                                        : "fill-slate-500"
                                }`}
                            >
                                ≤p
                            </text>
                        </g>
                    );
                })}

                {/* Nodes */}
                {NODES.map((node) => {
                    const vis = getNodeVisual(node);
                    const h = node.sublabel ? 38 : 30;
                    return (
                        <g
                            key={node.id}
                            onClick={() => {
                                setSelectedId(node.id);
                                if (node.kind === "p") setCollapseP(false);
                            }}
                            className="cursor-pointer"
                        >
                            <rect
                                x={node.x - node.w / 2}
                                y={node.y - h / 2}
                                width={node.w}
                                height={h}
                                rx={9}
                                strokeWidth={node.id === selectedId ? 2 : 1.3}
                                className={`transition-all duration-200 ${vis.box}`}
                            />
                            <text
                                x={node.x}
                                y={node.sublabel ? node.y - 3 : node.y + 4}
                                textAnchor="middle"
                                className={`text-[11px] font-bold pointer-events-none ${vis.text}`}
                            >
                                {node.label}
                            </text>
                            {node.sublabel && (
                                <text
                                    x={node.x}
                                    y={node.y + 11}
                                    textAnchor="middle"
                                    className={`text-[8.5px] pointer-events-none ${vis.sub}`}
                                >
                                    {node.sublabel}
                                </text>
                            )}
                        </g>
                    );
                })}
            </svg>

            {/* Detail panel */}
            <div className="w-full max-w-3xl rounded-xl bg-white/[0.03] border border-white/10 px-4 py-3 flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                        className={`font-bold text-[12px] ${
                            collapseP && canSimulateCollapse
                                ? "text-emerald-300"
                                : selectedNode.kind === "p"
                                ? "text-emerald-300"
                                : selectedNode.kind === "root"
                                ? "text-amber-300"
                                : "text-sky-300"
                        }`}
                    >
                        {selectedNode.reductionTitle}
                    </span>
                    <code className="text-[10.5px] px-2 py-0.5 rounded bg-white/[0.05] text-slate-200 border border-white/10">
                        {selectedNode.mapping}
                    </code>
                </div>
                <p className="text-slate-300 text-[11.5px] leading-relaxed">{selectedNode.intuition}</p>
                <p className="text-slate-400 text-[10.5px]">
                    <span className="text-slate-300 font-semibold">Certificat / Cost:</span> {selectedNode.witness}
                </p>
            </div>
        </div>
    );
}

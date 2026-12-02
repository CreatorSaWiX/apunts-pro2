"use client";

import React, { useState } from "react";

type ScenarioId = "a" | "b" | "c" | "compare";

interface ProblemItem {
    id: string;
    label: string;
    group: "p" | "npc" | "exp";
    /** Coordinates inside the 640x280 detailed SVG */
    pos: {
        a: { x: number; y: number };
        b: { x: number; y: number };
        c: { x: number; y: number };
    };
    desc: Record<"a" | "b" | "c", string>;
}

const PROBLEMS: ProblemItem[] = [
    {
        id: "cami-curt",
        label: "CAMÍ CURT",
        group: "p",
        pos: { a: { x: 248, y: 122 }, b: { x: 248, y: 122 }, c: { x: 225, y: 118 } },
        desc: {
            a: "Pertany a P: un BFS troba la distància mínima en temps polinòmic Θ(n + m).",
            b: "Pertany a P (sense canvis respecte a la hipòtesi estàndard).",
            c: "Pertany a P: resoldre el camí curt continua sent polinòmic.",
        },
    },
    {
        id: "connectivitat",
        label: "CONNECTIVITAT",
        group: "p",
        pos: { a: { x: 235, y: 156 }, b: { x: 235, y: 156 }, c: { x: 205, y: 156 } },
        desc: {
            a: "Pertany a P: un DFS/BFS comprova si tot vèrtex és accessible en Θ(n + m).",
            b: "Pertany a P: té algorisme determinista eficient.",
            c: "Pertany a P.",
        },
    },
    {
        id: "primalitat",
        label: "PRIMALITAT",
        group: "p",
        pos: { a: { x: 248, y: 190 }, b: { x: 248, y: 190 }, c: { x: 225, y: 192 } },
        desc: {
            a: "Pertany a P (algorisme AKS, 2002): decideix si és primer en polinòmic, tot i no trobar factors.",
            b: "Pertany a P.",
            c: "Pertany a P.",
        },
    },
    {
        id: "2-color",
        label: "2-COLOR",
        group: "p",
        pos: { a: { x: 295, y: 138 }, b: { x: 295, y: 138 }, c: { x: 278, y: 138 } },
        desc: {
            a: "Pertany a P: equival a comprovar si el graf és bipartit amb BFS/DFS en Θ(n + m).",
            b: "Pertany a P.",
            c: "Pertany a P.",
        },
    },
    {
        id: "cnf-sat",
        label: "CNF-SAT",
        group: "npc",
        pos: { a: { x: 405, y: 102 }, b: { x: 422, y: 98 }, c: { x: 356, y: 112 } },
        desc: {
            a: "NP-complet (Cook-Levin): verificar una assignació és polinòmic, però no se sap trobar-la en polinòmic.",
            b: "Si NP = EXP, tot problema exponencial tindria testimonis verificables en polinòmic, però continuaria fora de P.",
            c: "Si P = NP, existiria un algorisme polinòmic per a CNF-SAT (i per a tots els NP-complets!).",
        },
    },
    {
        id: "3-color",
        label: "3-COLOR",
        group: "npc",
        pos: { a: { x: 422, y: 142 }, b: { x: 446, y: 138 }, c: { x: 368, y: 148 } },
        desc: {
            a: "NP-complet: verificar 3 colors a totes les arestes costa Θ(n + m), però cercar-los costa temps exponencial.",
            b: "NP-complet (fora de P, ja que P ≠ EXP).",
            c: "Si P = NP, podríem trobar 3-coloracions en temps polinòmic.",
        },
    },
    {
        id: "clica",
        label: "CLICA",
        group: "npc",
        pos: { a: { x: 396, y: 178 }, b: { x: 416, y: 176 }, c: { x: 344, y: 184 } },
        desc: {
            a: "NP-complet: verificar k vèrtexs connectats costa O(k²·n), però cercar la clica és exponencial fins ara.",
            b: "NP-complet (dins d'NP = EXP, fora de P).",
            c: "Si P = NP, podríem trobar clics de mida k en temps polinòmic.",
        },
    },
    {
        id: "viatjant",
        label: "VIATJANT",
        group: "npc",
        pos: { a: { x: 432, y: 210 }, b: { x: 454, y: 208 }, c: { x: 378, y: 212 } },
        desc: {
            a: "NP-complet (versió decisional): comprovar una ruta de cost ≤ k és immediat; trobar-la no.",
            b: "NP-complet (fora de P).",
            c: "Si P = NP, el viatjant de comerç tindria solució polinòmica.",
        },
    },
    {
        id: "aturada-fitada",
        label: "ATURADA FITADA",
        group: "exp",
        pos: { a: { x: 545, y: 154 }, b: { x: 534, y: 154 }, c: { x: 530, y: 154 } },
        desc: {
            a: "Sabem que és a EXP \\ P (per jerarquia temporal): simular k passos costa ~2^|k|, i és impossible fer-ho en polinòmic.",
            b: "Si NP = EXP, fins i tot aquest problema hauria de tenir testimonis verificables en polinòmic (escenari molt improbable).",
            c: "Continua fora de P = NP, perquè sabem amb certesa que P ≠ EXP!",
        },
    },
];

const SCENARIO_META: Record<"a" | "b" | "c", { title: string; subtitle: string; relation: string }> = {
    a: {
        title: "(a) Hipòtesi estàndard",
        subtitle: "Verificar solucions és estrictament més fàcil que trobar-les, i NP no arriba a tot EXP.",
        relation: "P ⊊ NP ⊊ EXP",
    },
    b: {
        title: "(b) NP = EXP",
        subtitle: "Tot problema resoluble en temps exponencial tindria testimonis verificables en temps polinòmic.",
        relation: "P ⊊ NP = EXP",
    },
    c: {
        title: "(c) P = NP",
        subtitle: "Qualsevol problema amb verificació ràpida també es podria resoldre ràpidament (col·lapse de NP-C).",
        relation: "P = NP ⊊ EXP",
    },
};

export default function PNPClassesVisualizer() {
    const [scenario, setScenario] = useState<ScenarioId>("a");
    const [selectedId, setSelectedId] = useState<string>("3-color");

    const selectedProblem = PROBLEMS.find((p) => p.id === selectedId) ?? PROBLEMS[0];

    const activeScenario = scenario === "compare" ? "a" : scenario;

    // Ellipse geometry per scenario in detailed view (640x280)
    const expGeom = { cx: 320, cy: 150, rx: 295, ry: 120 };
    const npGeom =
        activeScenario === "b"
            ? { cx: 320, cy: 150, rx: 291, ry: 116 }
            : activeScenario === "c"
            ? { cx: 290, cy: 154, rx: 148, ry: 88 }
            : { cx: 300, cy: 152, rx: 196, ry: 96 };
    const pGeom =
        activeScenario === "c"
            ? { cx: 290, cy: 154, rx: 148, ry: 88 }
            : { cx: 245, cy: 154, rx: 98, ry: 70 };

    const getChipStyle = (group: ProblemItem["group"], isSelected: boolean) => {
        const effectiveGroup = activeScenario === "c" && group === "npc" ? "p" : group;
        if (effectiveGroup === "p") {
            return isSelected
                ? "fill-emerald-500/30 stroke-emerald-300 text-emerald-200"
                : "fill-emerald-500/15 stroke-emerald-400/50 text-emerald-300/90 hover:fill-emerald-500/25";
        }
        if (effectiveGroup === "npc") {
            return isSelected
                ? "fill-violet-500/35 stroke-violet-300 text-violet-100"
                : "fill-violet-500/15 stroke-violet-400/50 text-violet-300/90 hover:fill-violet-500/25";
        }
        return isSelected
            ? "fill-amber-500/30 stroke-amber-300 text-amber-100"
            : "fill-amber-500/15 stroke-amber-400/50 text-amber-300/90 hover:fill-amber-500/25";
    };

    return (
        <div className="w-full my-7 font-mono text-xs select-none not-prose flex flex-col items-center gap-4">
            {/* Mode selector pills */}
            <div className="flex flex-wrap items-center justify-center gap-1 bg-white/[0.04] p-1 rounded-xl border border-white/10">
                {(
                    [
                        { id: "a", label: "(a) P ⊊ NP ⊊ EXP" },
                        { id: "b", label: "(b) NP = EXP" },
                        { id: "c", label: "(c) P = NP" },
                        { id: "compare", label: "Comparar les 3" },
                    ] as const
                ).map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => setScenario(tab.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all duration-150 ${
                            scenario === tab.id
                                ? "bg-sky-500/20 text-sky-300 border border-sky-400/40 shadow-sm"
                                : "text-slate-400 hover:text-slate-200 border border-transparent"
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {scenario === "compare" ? (
                /* 3-up side-by-side comparison */
                <div className="w-full max-w-3xl flex flex-col gap-3">
                    <svg viewBox="0 0 720 210" className="w-full h-auto overflow-visible" aria-label="Tres possibilitats per a P vs NP">
                        {/* (a) */}
                        <g className="cursor-pointer group" onClick={() => setScenario("a")}>
                            <text x="120" y="18" textAnchor="middle" className="fill-sky-300 text-[11px] font-bold">
                                (a) Hipòtesi estàndard
                            </text>
                            <ellipse cx="120" cy="112" rx="104" ry="76" className="fill-amber-500/[0.07] stroke-amber-400/50 transition-all group-hover:stroke-amber-300" strokeWidth="1.5" />
                            <text x="120" y="52" textAnchor="middle" className="fill-amber-300 text-[10px] font-bold">EXP</text>

                            <ellipse cx="120" cy="122" rx="76" ry="52" className="fill-violet-500/[0.11] stroke-violet-400/60" strokeWidth="1.5" />
                            <text x="120" y="86" textAnchor="middle" className="fill-violet-300 text-[10px] font-bold">NP</text>

                            <ellipse cx="120" cy="134" rx="44" ry="26" className="fill-emerald-500/[0.16] stroke-emerald-400/75" strokeWidth="1.5" />
                            <text x="120" y="138" textAnchor="middle" className="fill-emerald-300 text-[11px] font-bold">P</text>
                            <text x="120" y="202" textAnchor="middle" className="fill-slate-400 text-[10px]">P ⊊ NP ⊊ EXP</text>
                        </g>

                        {/* (b) */}
                        <g className="cursor-pointer group" onClick={() => setScenario("b")}>
                            <text x="360" y="18" textAnchor="middle" className="fill-slate-300 text-[11px] font-bold group-hover:fill-sky-300">
                                (b) Col·lapse superior
                            </text>
                            <ellipse cx="360" cy="112" rx="104" ry="76" className="fill-violet-500/[0.09] stroke-amber-400/60 transition-all group-hover:stroke-amber-300" strokeWidth="1.5" />
                            <ellipse cx="360" cy="112" rx="99" ry="71" className="fill-none stroke-violet-400/50" strokeWidth="1.2" strokeDasharray="4 3" />
                            <text x="360" y="64" textAnchor="middle" className="fill-violet-200 text-[10px] font-bold">NP = EXP</text>

                            <ellipse cx="360" cy="132" rx="46" ry="28" className="fill-emerald-500/[0.16] stroke-emerald-400/75" strokeWidth="1.5" />
                            <text x="360" y="136" textAnchor="middle" className="fill-emerald-300 text-[11px] font-bold">P</text>
                            <text x="360" y="202" textAnchor="middle" className="fill-slate-400 text-[10px]">P ⊊ NP = EXP</text>
                        </g>

                        {/* (c) */}
                        <g className="cursor-pointer group" onClick={() => setScenario("c")}>
                            <text x="600" y="18" textAnchor="middle" className="fill-slate-300 text-[11px] font-bold group-hover:fill-sky-300">
                                (c) Col·lapse inferior
                            </text>
                            <ellipse cx="600" cy="112" rx="104" ry="76" className="fill-amber-500/[0.07] stroke-amber-400/50 transition-all group-hover:stroke-amber-300" strokeWidth="1.5" />
                            <text x="600" y="54" textAnchor="middle" className="fill-amber-300 text-[10px] font-bold">EXP</text>

                            <ellipse cx="600" cy="126" rx="58" ry="36" className="fill-emerald-500/[0.18] stroke-emerald-400/80" strokeWidth="1.5" />
                            <ellipse cx="600" cy="126" rx="53" ry="31" className="fill-none stroke-violet-400/55" strokeWidth="1.2" strokeDasharray="4 3" />
                            <text x="600" y="130" textAnchor="middle" className="fill-emerald-200 text-[11px] font-bold">P = NP</text>
                            <text x="600" y="202" textAnchor="middle" className="fill-slate-400 text-[10px]">P = NP ⊊ EXP</text>
                        </g>
                    </svg>
                    <p className="text-center text-[11px] text-slate-400">
                        Fes clic sobre qualsevol dels tres diagrames per veure on se situen els problemes concrets.
                    </p>
                </div>
            ) : (
                /* Detailed interactive view */
                <div className="w-full max-w-3xl flex flex-col gap-3">
                    <svg viewBox="0 0 640 280" className="w-full h-auto overflow-visible" aria-label="Mapa de classes P, NP i EXP">
                        {/* EXP */}
                        <ellipse
                            cx={expGeom.cx}
                            cy={expGeom.cy}
                            rx={expGeom.rx}
                            ry={expGeom.ry}
                            className="fill-amber-500/[0.06] stroke-amber-400/50 transition-all duration-300"
                            strokeWidth="1.6"
                        />
                        <text x="538" y="64" textAnchor="middle" className="fill-amber-300 text-[12px] font-bold">
                            {activeScenario === "b" ? "NP = EXP" : "EXP"}
                        </text>

                        {/* NP */}
                        <ellipse
                            cx={npGeom.cx}
                            cy={npGeom.cy}
                            rx={npGeom.rx}
                            ry={npGeom.ry}
                            className={`transition-all duration-300 ${
                                activeScenario === "c"
                                    ? "fill-none stroke-violet-400/50"
                                    : "fill-violet-500/[0.09] stroke-violet-400/60"
                            }`}
                            strokeWidth="1.6"
                            strokeDasharray={activeScenario !== "a" ? "5 4" : undefined}
                        />
                        {activeScenario === "a" && (
                            <text x="415" y="74" textAnchor="middle" className="fill-violet-300 text-[12px] font-bold">
                                NP
                            </text>
                        )}

                        {/* P */}
                        <ellipse
                            cx={pGeom.cx}
                            cy={pGeom.cy}
                            rx={pGeom.rx}
                            ry={pGeom.ry}
                            className="fill-emerald-500/[0.14] stroke-emerald-400/75 transition-all duration-300"
                            strokeWidth="1.6"
                        />
                        <text
                            x={activeScenario === "c" ? 288 : 245}
                            y={activeScenario === "c" ? 84 : 100}
                            textAnchor="middle"
                            className="fill-emerald-300 text-[12px] font-bold"
                        >
                            {activeScenario === "c" ? "P = NP" : "P"}
                        </text>

                        {/* Problem pills */}
                        {PROBLEMS.map((prob) => {
                            const { x, y } = prob.pos[activeScenario];
                            const isSelected = prob.id === selectedId;
                            const pillW = Math.max(76, prob.label.length * 6.8 + 16);
                            const chipCls = getChipStyle(prob.group, isSelected);
                            return (
                                <g
                                    key={prob.id}
                                    onClick={() => setSelectedId(prob.id)}
                                    className="cursor-pointer transition-transform duration-200"
                                >
                                    <rect
                                        x={x - pillW / 2}
                                        y={y - 11}
                                        width={pillW}
                                        height={22}
                                        rx={6}
                                        strokeWidth={isSelected ? 1.8 : 1.1}
                                        className={`transition-all duration-200 ${chipCls}`}
                                    />
                                    <text
                                        x={x}
                                        y={y + 3.5}
                                        textAnchor="middle"
                                        className={`text-[9.5px] font-semibold pointer-events-none ${
                                            isSelected ? "fill-white" : "fill-slate-200"
                                        }`}
                                    >
                                        {prob.label}
                                    </text>
                                </g>
                            );
                        })}
                    </svg>

                    {/* Explanation card */}
                    <div className="w-full rounded-xl bg-white/[0.03] border border-white/10 px-4 py-3 flex flex-col gap-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sky-300 font-bold text-[12px]">
                                {SCENARIO_META[activeScenario].title} · {SCENARIO_META[activeScenario].relation}
                            </span>
                            <span className="text-[11px] text-slate-400">
                                Problema seleccionat: <strong className="text-slate-100">{selectedProblem.label}</strong>
                            </span>
                        </div>
                        <p className="text-slate-300 text-[11.5px] leading-relaxed">
                            {selectedProblem.desc[activeScenario]}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}

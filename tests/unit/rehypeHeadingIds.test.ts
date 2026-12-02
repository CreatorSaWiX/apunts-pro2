import { rehypeHeadingIds, slugifyHeading } from '../../src/markdown/rehypeHeadingIds';

describe('slugifyHeading', () => {
    it('normalizes Catalan accents and punctuation', () => {
        expect(slugifyHeading("1. Anàlisi d'algorismes")).toBe('1-analisi-d-algorismes');
        expect(slugifyHeading("2. Dividir i vèncer")).toBe('2-dividir-i-vencer');
        expect(slugifyHeading("Fórmules d'indexació")).toBe('formules-d-indexacio');
    });

    it('handles LaTeX commands inside headings cleanly', () => {
        expect(slugifyHeading('Cerca binària \\Theta(\\log n)')).toBe('cerca-binaria-n');
    });

    it('falls back to section for empty or symbol-only input', () => {
        expect(slugifyHeading('   ')).toBe('section');
        expect(slugifyHeading('$$$')).toBe('section');
    });
});

describe('rehypeHeadingIds', () => {
    it('assigns deterministic unique IDs and data-toc-heading to h1, h2, h3 and ignores h4/p', () => {
        const tree = {
            type: 'root',
            children: [
                {
                    type: 'element',
                    tagName: 'h1',
                    properties: {},
                    children: [{ type: 'text', value: 'Títol principal' }],
                },
                {
                    type: 'element',
                    tagName: 'h2',
                    properties: {},
                    children: [{ type: 'text', value: 'Secció duplicada' }],
                },
                {
                    type: 'element',
                    tagName: 'h3',
                    properties: {},
                    children: [
                        { type: 'text', value: 'Subsecció ' },
                        { type: 'element', tagName: 'code', properties: {}, children: [{ type: 'text', value: 'libc' }] },
                    ],
                },
                {
                    type: 'element',
                    tagName: 'h2',
                    properties: {},
                    children: [{ type: 'text', value: 'Secció duplicada' }],
                },
                {
                    type: 'element',
                    tagName: 'h4',
                    properties: {},
                    children: [{ type: 'text', value: 'Ignored h4' }],
                },
                {
                    type: 'element',
                    tagName: 'p',
                    properties: {},
                    children: [{ type: 'text', value: 'Paragraph' }],
                },
            ],
        };

        rehypeHeadingIds()(tree);

        expect(tree.children[0].properties).toEqual({
            id: 'titol-principal',
            'data-toc-heading': '1',
        });
        expect(tree.children[1].properties).toEqual({
            id: 'seccio-duplicada',
            'data-toc-heading': '2',
        });
        expect(tree.children[2].properties).toEqual({
            id: 'subseccio-libc',
            'data-toc-heading': '3',
        });
        expect(tree.children[3].properties).toEqual({
            id: 'seccio-duplicada-2',
            'data-toc-heading': '2',
        });
        expect(tree.children[4].properties).toEqual({});
        expect(tree.children[5].properties).toEqual({});
    });
});

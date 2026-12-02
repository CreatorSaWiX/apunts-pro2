import { visit } from 'unist-util-visit';
import type { Node } from 'unist';

interface HastNode extends Node {
    type: string;
    tagName?: string;
    value?: string;
    properties?: Record<string, unknown>;
    children?: HastNode[];
}

const HEADING_LEVELS: Record<string, '1' | '2' | '3'> = {
    h1: '1',
    h2: '2',
    h3: '3',
};

function extractText(node: HastNode): string {
    if (node.type === 'text' && typeof node.value === 'string') {
        return node.value;
    }
    if (!Array.isArray(node.children)) return '';
    return node.children.map(extractText).join('');
}

export function slugifyHeading(text: string): string {
    const slug = text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/\\[a-z]+/g, ' ')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

    return slug || 'section';
}

/**
 * Rehype plugin placed AFTER rehypeSanitize so heading IDs are never clobbered
 * with `user-content-` and `data-toc-heading` marks exclusively genuine Markdown
 * headings (never internal headings rendered inside interactive visualizers).
 */
export function rehypeHeadingIds() {
    return (tree: HastNode) => {
        const seenCounts = new Map<string, number>();

        visit(tree, 'element', (node: HastNode) => {
            const level = node.tagName ? HEADING_LEVELS[node.tagName] : undefined;
            if (!level) return;

            const rawText = extractText(node).trim();
            const baseSlug = slugifyHeading(rawText);
            const prevCount = seenCounts.get(baseSlug) ?? 0;
            const nextCount = prevCount + 1;
            seenCounts.set(baseSlug, nextCount);

            const uniqueId = nextCount === 1 ? baseSlug : `${baseSlug}-${nextCount}`;

            node.properties = {
                ...(node.properties || {}),
                id: uniqueId,
                'data-toc-heading': level,
            };
        });
    };
}

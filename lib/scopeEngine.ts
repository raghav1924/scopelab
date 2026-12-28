export type ScopeMode = "donut" | "layer" | "audit";

export interface ScopeConfig {
  id: string;
  name: string;
  mode: ScopeMode;
  rootSelector: string;
  limitSelector: string;
  targetSelector: string;
  enableDonutLimit: boolean;
  useCascadeLayer: boolean;
  layerOrder: string[];
  activeLayer: string;
}

export interface DomNodeEvaluation {
  id: string;
  selector: string;
  depth: number;
  isLimitBoundary: boolean;
  inDonutScope: boolean;
  inLegacyDescendant: boolean;
  leakedByLegacy: boolean;
}

export interface LayerPriorityItem {
  name: string;
  rank: number;
  isUnlayered: boolean;
  winsCascade: boolean;
}

/**
 * Evaluates a representative nested DOM subtree to contrast
 * `@scope (<root>) to (<limit>)` against legacy descendant `<root> <target>`.
 */
export function evaluateDonutTree(config: ScopeConfig): {
  nodes: DomNodeEvaluation[];
  leakCount: number;
  protectedCount: number;
} {
  const rawTree = [
    { id: "n1", selector: config.rootSelector, depth: 0, insideLimit: false, isTarget: false, isBoundary: false },
    { id: "n2", selector: `${config.rootSelector}__header`, depth: 1, insideLimit: false, isTarget: true, isBoundary: false },
    { id: "n3", selector: `${config.rootSelector}__meta`, depth: 1, insideLimit: false, isTarget: true, isBoundary: false },
    { id: "n4", selector: config.limitSelector, depth: 1, insideLimit: true, isTarget: false, isBoundary: true },
    { id: "n5", selector: ".nested-widget__title", depth: 2, insideLimit: true, isTarget: true, isBoundary: false },
    { id: "n6", selector: ".nested-widget__badge", depth: 2, insideLimit: true, isTarget: true, isBoundary: false },
  ];

  const nodes: DomNodeEvaluation[] = rawTree.map((item) => {
    const inLegacyDescendant = item.isTarget;
    const inDonutScope =
      item.isTarget && (!config.enableDonutLimit || !item.insideLimit);
    const leakedByLegacy = inLegacyDescendant && !inDonutScope;
    return {
      id: item.id,
      selector: item.selector,
      depth: item.depth,
      isLimitBoundary: item.isBoundary && config.enableDonutLimit,
      inDonutScope,
      inLegacyDescendant,
      leakedByLegacy,
    };
  });

  const leakCount = nodes.filter((n) => n.leakedByLegacy).length;
  const protectedCount = nodes.filter(
    (n) => config.enableDonutLimit && !n.inDonutScope && n.inLegacyDescendant
  ).length;

  return { nodes, leakCount, protectedCount };
}

/**
 * Computes CSS @layer cascade precedence (later layers beat earlier layers,
 * and unlayered styles beat all @layer declarations).
 */
export function evaluateLayerPrecedence(config: ScopeConfig): LayerPriorityItem[] {
  const list = config.layerOrder.map((name, idx) => ({
    name,
    rank: idx + 1,
    isUnlayered: false,
    winsCascade: config.useCascadeLayer && name === config.activeLayer && idx === config.layerOrder.length - 1,
  }));

  list.push({
    name: "unlayered (highest priority)",
    rank: list.length + 1,
    isUnlayered: true,
    winsCascade: !config.useCascadeLayer,
  });

  return list;
}

/**
 * Generates zero-runtime CSS (@scope + @layer), React JSX, and Tailwind v4 snippets.
 */
export function generateScopeCode(config: ScopeConfig): {
  css: string;
  react: string;
  tailwind: string;
} {
  const layerHeader = config.useCascadeLayer
    ? `@layer ${config.layerOrder.join(", ")};\n\n@layer ${config.activeLayer} {\n`
    : "";
  const layerFooter = config.useCascadeLayer ? "\n}" : "";
  const indent = config.useCascadeLayer ? "  " : "";

  const scopeHeader = config.enableDonutLimit
    ? `${indent}@scope (${config.rootSelector}) to (${config.limitSelector}) {`
    : `${indent}@scope (${config.rootSelector}) {`;

  const css = `${layerHeader}${scopeHeader}
${indent}  :scope {
${indent}    border-radius: 1rem;
${indent}    border: 1px solid #e2e8f0;
${indent}  }

${indent}  ${config.targetSelector} {
${indent}    color: #d97706;
${indent}    font-weight: 600;
${indent}  }
${indent}}${layerFooter}`;

  const react = `export function ScopedCard({ children }) {
  return (
    <article className="${config.rootSelector.replace(".", "")}">
      <header className="${config.rootSelector.replace(".", "")}__header">
        Scoped Header
      </header>
      {/* Donut boundary: styles inside @scope stop before ${config.limitSelector} */}
      <div className="${config.limitSelector.replace(".", "")}">
        {children}
      </div>
    </article>
  );
}`;

  const tailwind = `/* Tailwind CSS v4 @layer + @scope integration */
@layer components {
  @scope (${config.rootSelector})${config.enableDonutLimit ? ` to (${config.limitSelector})` : ""} {
    ${config.targetSelector} {
      @apply font-semibold text-amber-600;
    }
  }
}`;

  return { css, react, tailwind };
}

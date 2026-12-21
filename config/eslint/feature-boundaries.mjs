import path from "node:path"

/**
 * ESLint rule: a feature may only be imported through its public API.
 *
 *   ✓ import type { Todo } from "~/features/todo"            (index.ts)
 *   ✗ import type { Todo } from "~/features/todo/types/todo.type"
 *   ✗ import { x } from "../../todo/utils/x"
 *
 * Code inside a feature may import its own files freely. Everything outside
 * (other features, app/pages, app/components, …) must use the feature root.
 *
 * Auto-imported composables, stores and components are global by design and
 * are not covered — this rule is about explicit imports.
 */

const INDEX_FILE = /^index(?:\.[cm]?[jt]s|\.vue)?$/

const rule = {
  meta: {
    type: "problem",
    docs: { description: "Import features only through their public index.ts" },
    schema: [],
    messages: {
      deepImport:
        'Import "{{feature}}" through its public API ("~/features/{{feature}}"), not "{{source}}". ' +
        "Export what other code needs from features/{{feature}}/index.ts.",
    },
  },

  create(context) {
    const appDir = path.resolve(context.cwd, "app")
    const featuresDir = path.join(appDir, "features")
    const filename = context.filename

    const ownFeature = featureOf(path.relative(featuresDir, filename))

    function resolveTarget(source) {
      if (source.startsWith(".")) return path.resolve(path.dirname(filename), source)
      if (source.startsWith("~/") || source.startsWith("@/")) {
        return path.resolve(appDir, source.slice(2))
      }
      if (source.startsWith("~~/") || source.startsWith("@@/")) {
        return path.resolve(context.cwd, source.slice(3))
      }
      return null
    }

    function check(node, source) {
      if (typeof source !== "string") return
      const target = resolveTarget(source)
      if (!target) return

      const relative = path.relative(featuresDir, target)
      const feature = featureOf(relative)
      if (!feature || feature === ownFeature) return

      const rest = relative.split(path.sep).slice(1)
      const isPublic = rest.length === 0 || (rest.length === 1 && INDEX_FILE.test(rest[0]))
      if (isPublic) return

      context.report({ node, messageId: "deepImport", data: { feature, source } })
    }

    return {
      ImportDeclaration: (node) => check(node, node.source.value),
      ExportAllDeclaration: (node) => check(node, node.source.value),
      ExportNamedDeclaration: (node) => node.source && check(node, node.source.value),
      ImportExpression: (node) => check(node, node.source.value),
    }
  },
}

/** "todo/types/x.ts" → "todo"; paths outside app/features → null. */
function featureOf(relativeToFeatures) {
  if (
    !relativeToFeatures ||
    relativeToFeatures.startsWith("..") ||
    path.isAbsolute(relativeToFeatures)
  ) {
    return null
  }
  return relativeToFeatures.split(path.sep)[0] || null
}

export default { rules: { boundaries: rule } }

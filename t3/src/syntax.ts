import type { ThemeSyntax } from "@t3tools/shared/themePalettes";

/** Keep T3's highlighter, tokenization, wrapping and user palette overrides. */
const colors = [
  ["#e9e1c9", "foreground embedded"],
  ["#c0c1b0", "comment comment.doc markup.strikethrough markup.quote hint"],
  [
    "#b6d993",
    "string string.template template_string text.literal markup.raw markup.raw.inline markup.raw.block diff.plus",
  ],
  ["#9fd8bf", "string.escape string.special string.regex"],
  [
    "#efd188",
    "string.special.symbol constant constant.css color constant.color markup.bold variant diff.delta",
  ],
  ["#b8cedf", "number boolean value string.plain plain_value unit number.unit"],
  [
    "#ffb18d",
    "keyword keyword.directive keyword.control.at-rule at_keyword keyword.important punctuation.special preproc markup.italic link_uri diff.minus",
  ],
  [
    "#95cfc4",
    "keyword.operator selector.pseudo pseudo_class_selector pseudo_element_selector operator",
  ],
  [
    "#e8c079",
    "function function.method function.builtin function.special.definition function.call selector.id id_name method_definition function.method.call markup.link.text",
  ],
  ["#d8b4d4", "type type.builtin constructor type.class tag.component enum"],
  [
    "#efdfbd",
    "variable variable.member property variable.scss variable.css property.custom property.object property_identifier shorthand_property_identifier shorthand_property_identifier_pattern",
  ],
  ["#ffd094", "variable.builtin variable.special variable.language this self label namespace"],
  ["#d7ccb1", "variable.parameter"],
  ["#adceec", "property.css property.definition property_name markup.link.url link_text primary"],
  [
    "#f9b68b",
    "tag.css tag_name tag.jsx tag markup.heading markup.list markup.list.numbered markup.list.unnumbered title selector",
  ],
  ["#abd3a6", "class class_name selector.class attribute"],
  [
    "#c0c2b0",
    "punctuation punctuation.bracket punctuation.delimiter punctuation.list_marker predictive",
  ],
  ["#b4cfea", "decorator attribute.builtin"],
] as const;

export const gateSyntax: ThemeSyntax = Object.fromEntries(
  colors.flatMap(([color, scopes]) => scopes.split(" ").map((name) => [name, { color }])),
);

// A file viewer can inherit Shiki when another viewer has already loaded it
// on this renderer thread. Map the same colors to its TextMate scopes.
const editorScopes = [
  ["comment", "comment, punctuation.definition.comment"],
  ["string", "string, markup.inline.raw"],
  ["string.escape", "constant.character.escape, string.regexp"],
  ["keyword", "keyword, storage, punctuation.definition.template-expression"],
  ["operator", "keyword.operator"],
  ["number", "constant.numeric, constant.language"],
  ["constant", "constant.other, variable.other.constant"],
  ["variable", "variable, meta.object-literal.key"],
  ["variable.parameter", "variable.parameter"],
  ["function", "entity.name.function, support.function, variable.function"],
  ["type", "entity.name.type, support.type, storage.type, support.class, entity.name.class"],
  ["tag", "entity.name.tag"],
  ["attribute", "entity.other.attribute-name"],
  ["punctuation", "punctuation, meta.brace"],
  ["property", "variable.other.property, support.type.property-name"],
  ["diff.plus", "markup.inserted"],
  ["diff.minus", "markup.deleted"],
] as const;
export function gateTextMate(name: string) {
  const fg = gateSyntax.foreground!.color!;
  const bg = "#0e1614";
  return {
    name,
    type: "dark" as const,
    fg,
    bg,
    colors: { "editor.foreground": fg, "editor.background": bg },
    tokenColors: editorScopes.map(([key, scope]) => ({
      scope: scope.split(", "),
      settings: { foreground: gateSyntax[key]!.color! },
    })),
  };
}

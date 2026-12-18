import { defineArrayMember, defineField, defineType } from "sanity";

import { highlightDecorator, highlightIcon } from "../../components/HighlightDecorator";

// The three highlight colours the Home "About" paragraph uses (see globals.css).
const HIGHLIGHTS = [
  { title: "Highlight: blue", value: "hlMaya", color: "#38b6ff" },
  { title: "Highlight: light blue", value: "hlJeans", color: "#69c8ff" },
  { title: "Highlight: pale blue", value: "hlPale", color: "#cfeeff" },
];

// Global site content (singleton — one editable document). Drives the hero,
// the Home "About" section, footer, and social links shared across pages.
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site Settings",
  type: "document",
  fieldsets: [
    {
      name: "about",
      title: "Home: About section",
      description: "The statement and two-column paragraph under the hero. Empty fields fall back to the text in the code.",
      options: { collapsible: true, collapsed: false },
    },
  ],
  fields: [
    defineField({
      name: "siteName",
      type: "string",
      description: 'Display name used in the title, wordmark, and byline, e.g. "Khaled Ibrahim".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "heroHeading",
      type: "string",
      description: 'Hero title, e.g. "Hello 👋, I am Khaled Ibrahim".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "heroIntro",
      type: "text",
      rows: 3,
      description: "Intro paragraph under the hero heading.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "aboutHeadline",
      title: "Headline",
      type: "text",
      rows: 2,
      fieldset: "about",
      description: 'The large statement, e.g. "I build intelligent systems and compete in programming contests for fun."',
    }),
    defineField({
      name: "aboutBody",
      title: "Paragraph",
      type: "array",
      fieldset: "about",
      description: "Select words and use the blue swatches to highlight them. Bold and italic also work.",
      of: [
        defineArrayMember({
          type: "block",
          styles: [{ title: "Normal", value: "normal" }],
          lists: [],
          marks: {
            decorators: [
              { title: "Bold", value: "strong" },
              { title: "Italic", value: "em" },
              ...HIGHLIGHTS.map(({ title, value, color }) => ({
                title,
                value,
                icon: highlightIcon(color),
                component: highlightDecorator(color),
              })),
            ],
            annotations: [],
          },
        }),
      ],
    }),
    defineField({
      name: "aboutCta",
      title: "Contact line",
      type: "string",
      fieldset: "about",
      description: "Underlined sentence at the end of the paragraph that opens an email to you.",
    }),
    defineField({
      name: "email",
      title: "Contact email",
      type: "string",
      description: 'Where "Contact Me" (header, whoami card, footer) opens a new email to.',
      validation: (rule) => rule.email(),
    }),
    defineField({
      name: "avatar",
      title: "Author photo",
      type: "image",
      description: "Shown in the whoami card at the end of each post. Square works best.",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alternative text",
          type: "string",
          description: 'Leave empty to use your name, e.g. "Khaled Ibrahim".',
        }),
      ],
    }),
    defineField({
      name: "authorRole",
      title: "Role / location",
      type: "string",
      description: 'Subtitle under your name in the whoami card, e.g. "ML engineer · Cairo".',
    }),
    defineField({
      name: "authorBio",
      title: "Author bio",
      type: "text",
      rows: 3,
      description: "Short bio for the whoami card. Falls back to the hero intro when empty.",
    }),
    defineField({
      name: "socialLinks",
      title: "Social links",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "socialLink",
          fields: [
            defineField({
              name: "platform",
              type: "string",
              options: {
                list: [
                  { title: "GitHub", value: "github" },
                  { title: "LinkedIn", value: "linkedin" },
                  { title: "Codeforces", value: "codeforces" },
                ],
              },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "url",
              type: "url",
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: { title: "platform", subtitle: "url" },
          },
        }),
      ],
    }),
    defineField({
      name: "footerText",
      type: "string",
      description: 'Footer copyright line, e.g. "© 2022".',
    }),
  ],
  preview: {
    prepare: () => ({ title: "Site Settings" }),
  },
});

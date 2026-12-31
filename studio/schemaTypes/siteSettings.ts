import { defineField, defineType } from "sanity";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "headline",
      title: "Headline",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "line",
      title: "Line",
      description: "The short sentence under the headline.",
      type: "string",
    }),
    defineField({
      name: "keywords",
      title: "Keywords",
      description: "Phrases that take turns under the name, each with its own logos.",
      type: "array",
      of: [
        {
          type: "object",
          name: "keyword",
          fields: [
            defineField({
              name: "text",
              title: "Phrase",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "logos",
              title: "Logos",
              description: "The tool logos shown under this phrase.",
              type: "array",
              of: [{ type: "string" }],
            }),
          ],
          preview: {
            select: { title: "text", logos: "logos" },
            prepare({ title, logos }) {
              return { title, subtitle: (logos || []).join(", ") };
            },
          },
        },
      ],
    }),
    defineField({
      name: "availability",
      title: "Availability",
      type: "text",
      rows: 2,
    }),
    defineField({
      name: "email",
      title: "Email",
      type: "string",
      validation: (Rule) => Rule.email(),
    }),
    defineField({
      name: "github",
      title: "GitHub",
      type: "url",
    }),
    defineField({
      name: "linkedin",
      title: "LinkedIn",
      type: "url",
    }),
    defineField({
      name: "cvFile",
      title: "CV file",
      type: "file",
      options: { accept: "application/pdf" },
    }),
    defineField({
      name: "photo",
      title: "Photo",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "contactText",
      title: "Contact text",
      type: "text",
      rows: 2,
    }),
  ],
  preview: {
    prepare() {
      return { title: "Site settings" };
    },
  },
});

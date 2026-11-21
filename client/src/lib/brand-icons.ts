import { addCollection, addIcon, type IconifyJSON } from "@iconify/react";
import collections from "./brand-icons.json";

/**
 * Official brand marks, bundled locally so they render offline, instantly,
 * and in their original colours (no Iconify API round-trip).
 */
for (const collection of collections as unknown as IconifyJSON[]) {
  addCollection(collection);
}

// Google Sheets product mark — not shipped by the `logos` set.
addIcon("brand:google-sheets", {
  width: 48,
  height: 66,
  body:
    '<path fill="#0F9D58" d="M29 0H4.5A4.5 4.5 0 0 0 0 4.5v57A4.5 4.5 0 0 0 4.5 66h39a4.5 4.5 0 0 0 4.5-4.5V19z"/>' +
    '<path fill="#87CEAC" d="M29 0v14.5a4.5 4.5 0 0 0 4.5 4.5H48z"/>' +
    '<path fill="#F1F1F1" fill-rule="evenodd" d="M11 31h26v20H11zm3 3v3.7h8.5V34zm11.5 0v3.7H34V34zM14 39.2v3.7h8.5v-3.7zm11.5 0v3.7H34v-3.7zM14 44.4V48h8.5v-3.6zm11.5 0V48H34v-3.6z"/>',
});

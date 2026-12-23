import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const read = p => readFileSync(resolve(root,p),"utf8");

test("timeline wrapper makes the brand area open Presentation and replaces all legacy logo images",()=>{
  const wrapper=read("support.js");
  assert.match(wrapper,/data-cdm-brand-link/);
  assert.match(wrapper,/brandLink\.href = 'apresentacao\/'/);
  assert.match(wrapper,/img\[src="assets\/logo\.png"\]/);
  assert.match(wrapper,/cdm-symbol\.svg/);
  assert.match(wrapper,/data-cdm-presentation-link/);
});

test("presentation contains three executive scenes and avoids technical details", () => {
  const html = read("apresentacao/index.html");
  assert.equal((html.match(/class="scene"/g) || []).length, 3);
  assert.match(html, /Conceito e Finalidade/);
  assert.match(html, /Escopo e <span>evolução/);
  for (const term of ["Supabase", "Lovable", "OData", "Edge Function", "MTART", "MEINS", "EKGRP"]) {
    assert.equal(html.includes(term), false);
  }
});

test("presentation uses a clean widescreen stage with local assets", () => {
  const html = read("apresentacao/index.html");
  const css = read("apresentacao/show.css");
  assert.doesNotMatch(html, /(?:src|href)="https?:\/\/(?!cdm\.juparana\.com\.br\/)/);
  assert.match(css, /width:1920px;height:1080px/);
  assert.match(css, /body\{margin:0;overflow:hidden\}/);
  assert.match(html, /<main id="presenter" hidden>/);
  assert.match(html, /<script src="assets\/show\.js"><\/script>/);
});

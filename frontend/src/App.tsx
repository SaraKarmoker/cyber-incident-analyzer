import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { Activity, Download, History, Info, LayoutGrid, List, Upload, X } from "lucide-react";

type Incident = {
  type: string; confidence: number; severity: string; needs_review: boolean;
  reasons: string[]; action: string; also_possible?: string;
};
type Report = { id: number; time: string; file: string; total: number; attacks: number };

const API = import.meta.env.DEV ? "http://127.0.0.1:8000" : "";
const LEVELS = ["Critical", "High", "Medium", "Low", "None"];
const NAV = [["Get help", Info], ["Overview", LayoutGrid], ["Incidents", List], ["History", History], ["About the model", Info]] as const;
const ABOUT: Record<string, string> = {
  Fuzzers: "Random data is thrown at a program to make it crash or reveal a flaw.",
  Analysis: "Probing such as port scans and web page attacks.",
  Backdoor: "A hidden way into a system that skips normal login.",
  DoS: "A service is flooded so real users cannot reach it.",
  Exploits: "A known weakness in software is used to break in.",
  Generic: "An attack on encryption that works whatever the cipher's design.",
  Reconnaissance: "The attacker gathers information before striking.",
  Shellcode: "A small piece of code is sent to take control.",
  Worms: "Malware that copies itself to other machines.",
};

const ART = "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20600%20500%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22g%22%20cx%3D%22.5%22%20cy%3D%22.55%22%20r%3D%22.55%22%3E%3Cstop%20stop-color%3D%22%231fd998%22%20stop-opacity%3D%22.35%22/%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%230c1216%22%20stop-opacity%3D%220%22/%3E%3C/radialGradient%3E%3ClinearGradient%20id%3D%22h%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%232b313c%22/%3E%3Cstop%20offset%3D%22.5%22%20stop-color%3D%22%2314171e%22/%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%2307090d%22/%3E%3C/linearGradient%3E%3ClinearGradient%20id%3D%22l%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%234a5362%22/%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%231b2028%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect%20width%3D%22600%22%20height%3D%22500%22%20fill%3D%22url%28%23g%29%22/%3E%3Ctext%20x%3D%2220%22%20y%3D%2240%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.04%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E1%3C/text%3E%3Ctext%20x%3D%2220%22%20y%3D%2258%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.07%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E9%3C/text%3E%3Ctext%20x%3D%2220%22%20y%3D%2276%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.1%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%7B%3C/text%3E%3Ctext%20x%3D%2220%22%20y%3D%2294%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.13%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EA%3C/text%3E%3Ctext%20x%3D%2220%22%20y%3D%22112%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.16%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E1%3C/text%3E%3Ctext%20x%3D%2220%22%20y%3D%22130%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.19%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E1%3C/text%3E%3Ctext%20x%3D%2220%22%20y%3D%22148%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.22%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E0%3C/text%3E%3Ctext%20x%3D%2254%22%20y%3D%2261%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.04%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E7%3C/text%3E%3Ctext%20x%3D%2254%22%20y%3D%2279%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.07%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E0%3C/text%3E%3Ctext%20x%3D%2254%22%20y%3D%2297%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.1%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EF%3C/text%3E%3Ctext%20x%3D%2254%22%20y%3D%22115%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.13%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%7D%3C/text%3E%3Ctext%20x%3D%2254%22%20y%3D%22133%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.16%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%7D%3C/text%3E%3Ctext%20x%3D%2254%22%20y%3D%22151%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.19%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EE%3C/text%3E%3Ctext%20x%3D%2254%22%20y%3D%22169%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.22%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E7%3C/text%3E%3Ctext%20x%3D%2254%22%20y%3D%22187%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.25%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EA%3C/text%3E%3Ctext%20x%3D%2254%22%20y%3D%22205%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.28%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E1%3C/text%3E%3Ctext%20x%3D%2288%22%20y%3D%2243%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.04%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E0%3C/text%3E%3Ctext%20x%3D%2288%22%20y%3D%2261%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.07%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%24%3C/text%3E%3Ctext%20x%3D%2288%22%20y%3D%2279%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.1%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E7%3C/text%3E%3Ctext%20x%3D%2288%22%20y%3D%2297%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.13%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E7%3C/text%3E%3Ctext%20x%3D%2288%22%20y%3D%22115%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.16%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EF%3C/text%3E%3Ctext%20x%3D%2288%22%20y%3D%22133%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.19%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EA%3C/text%3E%3Ctext%20x%3D%22122%22%20y%3D%2249%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.04%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%24%3C/text%3E%3Ctext%20x%3D%22122%22%20y%3D%2267%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.07%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EE%3C/text%3E%3Ctext%20x%3D%22122%22%20y%3D%2285%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.1%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E1%3C/text%3E%3Ctext%20x%3D%22122%22%20y%3D%22103%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.13%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%23%3C/text%3E%3Ctext%20x%3D%22122%22%20y%3D%22121%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.16%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EE%3C/text%3E%3Ctext%20x%3D%22122%22%20y%3D%22139%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.19%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%24%3C/text%3E%3Ctext%20x%3D%22122%22%20y%3D%22157%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.22%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E9%3C/text%3E%3Ctext%20x%3D%22156%22%20y%3D%2274%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.04%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EA%3C/text%3E%3Ctext%20x%3D%22156%22%20y%3D%2292%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.07%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EF%3C/text%3E%3Ctext%20x%3D%22156%22%20y%3D%22110%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.1%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%7B%3C/text%3E%3Ctext%20x%3D%22156%22%20y%3D%22128%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.13%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E7%3C/text%3E%3Ctext%20x%3D%22156%22%20y%3D%22146%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.16%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E1%3C/text%3E%3Ctext%20x%3D%22156%22%20y%3D%22164%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.19%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%7D%3C/text%3E%3Ctext%20x%3D%22190%22%20y%3D%22117%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.04%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E0%3C/text%3E%3Ctext%20x%3D%22190%22%20y%3D%22135%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.07%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E7%3C/text%3E%3Ctext%20x%3D%22190%22%20y%3D%22153%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.1%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%23%3C/text%3E%3Ctext%20x%3D%22190%22%20y%3D%22171%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.13%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E7%3C/text%3E%3Ctext%20x%3D%22190%22%20y%3D%22189%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.16%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%7D%3C/text%3E%3Ctext%20x%3D%22190%22%20y%3D%22207%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.19%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EF%3C/text%3E%3Ctext%20x%3D%22190%22%20y%3D%22225%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.22%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E9%3C/text%3E%3Ctext%20x%3D%22224%22%20y%3D%2264%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.04%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E7%3C/text%3E%3Ctext%20x%3D%22224%22%20y%3D%2282%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.07%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E9%3C/text%3E%3Ctext%20x%3D%22224%22%20y%3D%22100%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.1%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%7B%3C/text%3E%3Ctext%20x%3D%22224%22%20y%3D%22118%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.13%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EA%3C/text%3E%3Ctext%20x%3D%22224%22%20y%3D%22136%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.16%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EF%3C/text%3E%3Ctext%20x%3D%22224%22%20y%3D%22154%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.19%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E7%3C/text%3E%3Ctext%20x%3D%22224%22%20y%3D%22172%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.22%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E7%3C/text%3E%3Ctext%20x%3D%22224%22%20y%3D%22190%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.25%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E0%3C/text%3E%3Ctext%20x%3D%22224%22%20y%3D%22208%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.28%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E1%3C/text%3E%3Ctext%20x%3D%22258%22%20y%3D%2215%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.04%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%24%3C/text%3E%3Ctext%20x%3D%22258%22%20y%3D%2233%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.07%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E7%3C/text%3E%3Ctext%20x%3D%22258%22%20y%3D%2251%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.1%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%7D%3C/text%3E%3Ctext%20x%3D%22258%22%20y%3D%2269%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.13%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%7D%3C/text%3E%3Ctext%20x%3D%22258%22%20y%3D%2287%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.16%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%24%3C/text%3E%3Ctext%20x%3D%22258%22%20y%3D%22105%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.19%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%7B%3C/text%3E%3Ctext%20x%3D%22258%22%20y%3D%22123%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.22%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EE%3C/text%3E%3Ctext%20x%3D%22258%22%20y%3D%22141%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.25%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EA%3C/text%3E%3Ctext%20x%3D%22292%22%20y%3D%2296%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.04%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E1%3C/text%3E%3Ctext%20x%3D%22292%22%20y%3D%22114%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.07%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E9%3C/text%3E%3Ctext%20x%3D%22292%22%20y%3D%22132%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.1%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EF%3C/text%3E%3Ctext%20x%3D%22292%22%20y%3D%22150%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.13%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%24%3C/text%3E%3Ctext%20x%3D%22292%22%20y%3D%22168%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.16%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%24%3C/text%3E%3Ctext%20x%3D%22292%22%20y%3D%22186%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.19%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%7B%3C/text%3E%3Ctext%20x%3D%22326%22%20y%3D%2245%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.04%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EE%3C/text%3E%3Ctext%20x%3D%22326%22%20y%3D%2263%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.07%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E9%3C/text%3E%3Ctext%20x%3D%22326%22%20y%3D%2281%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.1%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%23%3C/text%3E%3Ctext%20x%3D%22326%22%20y%3D%2299%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.13%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EE%3C/text%3E%3Ctext%20x%3D%22326%22%20y%3D%22117%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.16%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%24%3C/text%3E%3Ctext%20x%3D%22326%22%20y%3D%22135%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.19%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%7D%3C/text%3E%3Ctext%20x%3D%22360%22%20y%3D%2235%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.04%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E1%3C/text%3E%3Ctext%20x%3D%22360%22%20y%3D%2253%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.07%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E0%3C/text%3E%3Ctext%20x%3D%22360%22%20y%3D%2271%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.1%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EF%3C/text%3E%3Ctext%20x%3D%22360%22%20y%3D%2289%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.13%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E7%3C/text%3E%3Ctext%20x%3D%22360%22%20y%3D%22107%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.16%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%23%3C/text%3E%3Ctext%20x%3D%22360%22%20y%3D%22125%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.19%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%23%3C/text%3E%3Ctext%20x%3D%22360%22%20y%3D%22143%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.22%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EF%3C/text%3E%3Ctext%20x%3D%22394%22%20y%3D%2225%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.04%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EA%3C/text%3E%3Ctext%20x%3D%22394%22%20y%3D%2243%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.07%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E7%3C/text%3E%3Ctext%20x%3D%22394%22%20y%3D%2261%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.1%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%7B%3C/text%3E%3Ctext%20x%3D%22394%22%20y%3D%2279%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.13%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E0%3C/text%3E%3Ctext%20x%3D%22394%22%20y%3D%2297%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.16%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E0%3C/text%3E%3Ctext%20x%3D%22394%22%20y%3D%22115%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.19%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EE%3C/text%3E%3Ctext%20x%3D%22394%22%20y%3D%22133%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.22%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E1%3C/text%3E%3Ctext%20x%3D%22428%22%20y%3D%2246%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.04%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%24%3C/text%3E%3Ctext%20x%3D%22428%22%20y%3D%2264%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.07%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EE%3C/text%3E%3Ctext%20x%3D%22428%22%20y%3D%2282%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.1%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E0%3C/text%3E%3Ctext%20x%3D%22428%22%20y%3D%22100%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.13%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EE%3C/text%3E%3Ctext%20x%3D%22428%22%20y%3D%22118%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.16%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E7%3C/text%3E%3Ctext%20x%3D%22428%22%20y%3D%22136%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.19%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EE%3C/text%3E%3Ctext%20x%3D%22428%22%20y%3D%22154%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.22%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EA%3C/text%3E%3Ctext%20x%3D%22428%22%20y%3D%22172%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.25%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%24%3C/text%3E%3Ctext%20x%3D%22428%22%20y%3D%22190%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.28%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E9%3C/text%3E%3Ctext%20x%3D%22428%22%20y%3D%22208%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.31%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%23%3C/text%3E%3Ctext%20x%3D%22462%22%20y%3D%2297%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.04%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E1%3C/text%3E%3Ctext%20x%3D%22462%22%20y%3D%22115%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.07%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E7%3C/text%3E%3Ctext%20x%3D%22462%22%20y%3D%22133%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.1%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%23%3C/text%3E%3Ctext%20x%3D%22462%22%20y%3D%22151%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.13%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EF%3C/text%3E%3Ctext%20x%3D%22462%22%20y%3D%22169%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.16%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%7B%3C/text%3E%3Ctext%20x%3D%22462%22%20y%3D%22187%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.19%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E7%3C/text%3E%3Ctext%20x%3D%22462%22%20y%3D%22205%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.22%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EA%3C/text%3E%3Ctext%20x%3D%22462%22%20y%3D%22223%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.25%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E7%3C/text%3E%3Ctext%20x%3D%22462%22%20y%3D%22241%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.28%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E9%3C/text%3E%3Ctext%20x%3D%22462%22%20y%3D%22259%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.31%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%23%3C/text%3E%3Ctext%20x%3D%22462%22%20y%3D%22277%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.34%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EA%3C/text%3E%3Ctext%20x%3D%22496%22%20y%3D%2252%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.04%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E0%3C/text%3E%3Ctext%20x%3D%22496%22%20y%3D%2270%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.07%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EE%3C/text%3E%3Ctext%20x%3D%22496%22%20y%3D%2288%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.1%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E0%3C/text%3E%3Ctext%20x%3D%22496%22%20y%3D%22106%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.13%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%7B%3C/text%3E%3Ctext%20x%3D%22496%22%20y%3D%22124%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.16%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EA%3C/text%3E%3Ctext%20x%3D%22496%22%20y%3D%22142%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.19%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EE%3C/text%3E%3Ctext%20x%3D%22496%22%20y%3D%22160%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.22%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EE%3C/text%3E%3Ctext%20x%3D%22496%22%20y%3D%22178%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.25%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E7%3C/text%3E%3Ctext%20x%3D%22496%22%20y%3D%22196%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.28%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%23%3C/text%3E%3Ctext%20x%3D%22530%22%20y%3D%2222%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.04%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EF%3C/text%3E%3Ctext%20x%3D%22530%22%20y%3D%2240%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.07%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E9%3C/text%3E%3Ctext%20x%3D%22530%22%20y%3D%2258%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.1%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EF%3C/text%3E%3Ctext%20x%3D%22530%22%20y%3D%2276%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.13%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E1%3C/text%3E%3Ctext%20x%3D%22530%22%20y%3D%2294%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.16%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E0%3C/text%3E%3Ctext%20x%3D%22530%22%20y%3D%22112%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.19%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E0%3C/text%3E%3Ctext%20x%3D%22530%22%20y%3D%22130%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.22%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E0%3C/text%3E%3Ctext%20x%3D%22530%22%20y%3D%22148%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.25%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EA%3C/text%3E%3Ctext%20x%3D%22564%22%20y%3D%2286%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.04%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EA%3C/text%3E%3Ctext%20x%3D%22564%22%20y%3D%22104%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.07%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%23%3C/text%3E%3Ctext%20x%3D%22564%22%20y%3D%22122%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.1%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E0%3C/text%3E%3Ctext%20x%3D%22564%22%20y%3D%22140%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.13%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%7D%3C/text%3E%3Ctext%20x%3D%22564%22%20y%3D%22158%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.16%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%7B%3C/text%3E%3Ctext%20x%3D%22564%22%20y%3D%22176%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.19%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%23%3C/text%3E%3Ctext%20x%3D%22564%22%20y%3D%22194%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.22%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EF%3C/text%3E%3Ctext%20x%3D%22564%22%20y%3D%22212%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.25%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EE%3C/text%3E%3Ctext%20x%3D%22564%22%20y%3D%22230%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.28%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E0%3C/text%3E%3Ctext%20x%3D%22564%22%20y%3D%22248%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.31%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E1%3C/text%3E%3Ctext%20x%3D%22598%22%20y%3D%22116%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.04%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E7%3C/text%3E%3Ctext%20x%3D%22598%22%20y%3D%22134%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.07%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E9%3C/text%3E%3Ctext%20x%3D%22598%22%20y%3D%22152%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.1%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%24%3C/text%3E%3Ctext%20x%3D%22598%22%20y%3D%22170%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.13%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EF%3C/text%3E%3Ctext%20x%3D%22598%22%20y%3D%22188%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.16%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%7B%3C/text%3E%3Ctext%20x%3D%22598%22%20y%3D%22206%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.19%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EF%3C/text%3E%3Ctext%20x%3D%22598%22%20y%3D%22224%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.22%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3EF%3C/text%3E%3Ctext%20x%3D%22598%22%20y%3D%22242%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.25%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E%7B%3C/text%3E%3Ctext%20x%3D%22598%22%20y%3D%22260%22%20fill%3D%22%233ff0ac%22%20opacity%3D%220.28%22%20font-family%3D%22monospace%22%20font-size%3D%2213%22%3E9%3C/text%3E%3Cg%3E%3Crect%20x%3D%2220%22%20y%3D%22110%22%20width%3D%22140%22%20height%3D%22120%22%20rx%3D%226%22%20fill%3D%22%230f1d21%22%20stroke%3D%22%233ff0ac%22%20stroke-opacity%3D%22.7%22/%3E%3Cpath%20d%3D%22M20%20132h140%22%20stroke%3D%22%233ff0ac%22%20stroke-opacity%3D%22.4%22/%3E%3Ctext%20x%3D%2230%22%20y%3D%22125%22%20fill%3D%22%233ff0ac%22%20font-family%3D%22monospace%22%20font-size%3D%2211%22%3Eport_scan%3C/text%3E%3Crect%20x%3D%2230%22%20y%3D%22142%22%20width%3D%2292%22%20height%3D%224%22%20rx%3D%222%22%20fill%3D%22%233ff0ac%22%20opacity%3D%22.45%22/%3E%3Crect%20x%3D%2230%22%20y%3D%22154%22%20width%3D%2234%22%20height%3D%224%22%20rx%3D%222%22%20fill%3D%22%233ff0ac%22%20opacity%3D%22.45%22/%3E%3Crect%20x%3D%2230%22%20y%3D%22166%22%20width%3D%2258%22%20height%3D%224%22%20rx%3D%222%22%20fill%3D%22%233ff0ac%22%20opacity%3D%22.45%22/%3E%3Crect%20x%3D%2230%22%20y%3D%22178%22%20width%3D%2283%22%20height%3D%224%22%20rx%3D%222%22%20fill%3D%22%233ff0ac%22%20opacity%3D%22.45%22/%3E%3Crect%20x%3D%2230%22%20y%3D%22190%22%20width%3D%2286%22%20height%3D%224%22%20rx%3D%222%22%20fill%3D%22%233ff0ac%22%20opacity%3D%22.45%22/%3E%3Crect%20x%3D%2230%22%20y%3D%22202%22%20width%3D%2261%22%20height%3D%224%22%20rx%3D%222%22%20fill%3D%22%233ff0ac%22%20opacity%3D%22.45%22/%3E%3Crect%20x%3D%2230%22%20y%3D%22214%22%20width%3D%22112%22%20height%3D%224%22%20rx%3D%222%22%20fill%3D%22%233ff0ac%22%20opacity%3D%22.45%22/%3E%3CanimateTransform%20attributeName%3D%22transform%22%20type%3D%22translate%22%20values%3D%220%200%3B0%20-8%3B0%200%22%20dur%3D%227s%22%20repeatCount%3D%22indefinite%22/%3E%3C/g%3E%3Cg%3E%3Crect%20x%3D%22440%22%20y%3D%2270%22%20width%3D%22140%22%20height%3D%22110%22%20rx%3D%226%22%20fill%3D%22%230f1d21%22%20stroke%3D%22%23ff6b5e%22%20stroke-opacity%3D%22.7%22/%3E%3Cpath%20d%3D%22M440%2092h140%22%20stroke%3D%22%23ff6b5e%22%20stroke-opacity%3D%22.4%22/%3E%3Ctext%20x%3D%22450%22%20y%3D%2285%22%20fill%3D%22%23ff6b5e%22%20font-family%3D%22monospace%22%20font-size%3D%2211%22%3EACCESS%20DENIED%3C/text%3E%3Crect%20x%3D%22450%22%20y%3D%22102%22%20width%3D%2257%22%20height%3D%224%22%20rx%3D%222%22%20fill%3D%22%23ff6b5e%22%20opacity%3D%22.45%22/%3E%3Crect%20x%3D%22450%22%20y%3D%22114%22%20width%3D%2293%22%20height%3D%224%22%20rx%3D%222%22%20fill%3D%22%23ff6b5e%22%20opacity%3D%22.45%22/%3E%3Crect%20x%3D%22450%22%20y%3D%22126%22%20width%3D%2254%22%20height%3D%224%22%20rx%3D%222%22%20fill%3D%22%23ff6b5e%22%20opacity%3D%22.45%22/%3E%3Crect%20x%3D%22450%22%20y%3D%22138%22%20width%3D%2234%22%20height%3D%224%22%20rx%3D%222%22%20fill%3D%22%23ff6b5e%22%20opacity%3D%22.45%22/%3E%3Crect%20x%3D%22450%22%20y%3D%22150%22%20width%3D%2234%22%20height%3D%224%22%20rx%3D%222%22%20fill%3D%22%23ff6b5e%22%20opacity%3D%22.45%22/%3E%3Crect%20x%3D%22450%22%20y%3D%22162%22%20width%3D%2262%22%20height%3D%224%22%20rx%3D%222%22%20fill%3D%22%23ff6b5e%22%20opacity%3D%22.45%22/%3E%3CanimateTransform%20attributeName%3D%22transform%22%20type%3D%22translate%22%20values%3D%220%200%3B0%20-8%3B0%200%22%20dur%3D%226s%22%20repeatCount%3D%22indefinite%22/%3E%3C/g%3E%3Cg%3E%3Crect%20x%3D%22450%22%20y%3D%22230%22%20width%3D%22130%22%20height%3D%22100%22%20rx%3D%226%22%20fill%3D%22%230f1d21%22%20stroke%3D%22%2358c7ff%22%20stroke-opacity%3D%22.7%22/%3E%3Cpath%20d%3D%22M450%20252h130%22%20stroke%3D%22%2358c7ff%22%20stroke-opacity%3D%22.4%22/%3E%3Ctext%20x%3D%22460%22%20y%3D%22245%22%20fill%3D%22%2358c7ff%22%20font-family%3D%22monospace%22%20font-size%3D%2211%22%3Epackets%3C/text%3E%3Crect%20x%3D%22460%22%20y%3D%22262%22%20width%3D%2261%22%20height%3D%224%22%20rx%3D%222%22%20fill%3D%22%2358c7ff%22%20opacity%3D%22.45%22/%3E%3Crect%20x%3D%22460%22%20y%3D%22274%22%20width%3D%2297%22%20height%3D%224%22%20rx%3D%222%22%20fill%3D%22%2358c7ff%22%20opacity%3D%22.45%22/%3E%3Crect%20x%3D%22460%22%20y%3D%22286%22%20width%3D%2256%22%20height%3D%224%22%20rx%3D%222%22%20fill%3D%22%2358c7ff%22%20opacity%3D%22.45%22/%3E%3Crect%20x%3D%22460%22%20y%3D%22298%22%20width%3D%2259%22%20height%3D%224%22%20rx%3D%222%22%20fill%3D%22%2358c7ff%22%20opacity%3D%22.45%22/%3E%3Crect%20x%3D%22460%22%20y%3D%22310%22%20width%3D%2283%22%20height%3D%224%22%20rx%3D%222%22%20fill%3D%22%2358c7ff%22%20opacity%3D%22.45%22/%3E%3CanimateTransform%20attributeName%3D%22transform%22%20type%3D%22translate%22%20values%3D%220%200%3B0%20-8%3B0%200%22%20dur%3D%226s%22%20repeatCount%3D%22indefinite%22/%3E%3C/g%3E%3Cpath%20d%3D%22M180%20250%20Q180%20210%20225%20210%20H375%20Q420%20210%20420%20250%20V430%20H180Z%22%20fill%3D%22%2310161b%22%20stroke%3D%22%2325343b%22/%3E%3Cpath%20d%3D%22M148%20440%20C150%20340%20180%20285%20245%20262%20L355%20262%20C420%20285%20450%20340%20452%20440Z%22%20fill%3D%22url%28%23h%29%22/%3E%3Cpath%20d%3D%22M190%20320%20C160%20370%20160%20420%20215%20432%20L245%20410%20C205%20400%20205%20370%20222%20335Z%20M410%20320%20C440%20370%20440%20420%20385%20432%20L355%20410%20C395%20400%20395%20370%20378%20335Z%22%20fill%3D%22%230d1015%22/%3E%3Cpath%20d%3D%22M208%20262%20C190%20170%20222%2072%20300%2058%20C378%2072%20410%20170%20392%20262%20C365%20292%20335%20302%20300%20304%20C265%20302%20235%20292%20208%20262Z%22%20fill%3D%22url%28%23h%29%22/%3E%3Cpath%20d%3D%22M300%2058%20C292%2075%20292%2095%20300%20108%22%20stroke%3D%22%233a4250%22%20fill%3D%22none%22%20stroke-width%3D%222%22/%3E%3Cpath%20d%3D%22M242%20232%20C232%20162%20258%20112%20300%20106%20C342%20112%20368%20162%20358%20232%20C345%20262%20322%20278%20300%20280%20C278%20278%20255%20262%20242%20232Z%22%20fill%3D%22%23010203%22/%3E%3Cdefs%3E%3Cfilter%20id%3D%22b%22%20x%3D%22-60%25%22%20y%3D%22-150%25%22%20width%3D%22220%25%22%20height%3D%22400%25%22%3E%3CfeGaussianBlur%20stdDeviation%3D%226%22/%3E%3C/filter%3E%3CradialGradient%20id%3D%22r%22%3E%3Cstop%20stop-color%3D%22%232ad4e8%22%20stop-opacity%3D%22.12%22/%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%232ad4e8%22%20stop-opacity%3D%220%22/%3E%3C/radialGradient%3E%3C/defs%3E%0A%3Cellipse%20cx%3D%22300%22%20cy%3D%22192%22%20rx%3D%2262%22%20ry%3D%2258%22%20fill%3D%22url%28%23r%29%22/%3E%0A%3Cg%3E%0A%3Cpath%20d%3D%22M262%20180%20L292%20187%20Q279%20193%20265%20188Z%20M338%20180%20L308%20187%20Q321%20193%20335%20188Z%22%20fill%3D%22%237ff5ff%22%20filter%3D%22url%28%23b%29%22/%3E%0A%3Cpath%20d%3D%22M262%20180%20L292%20187%20Q279%20192%20266%20187Z%20M338%20180%20L308%20187%20Q321%20192%20334%20187Z%22%20fill%3D%22%23d6fbff%22/%3E%0A%3Canimate%20attributeName%3D%22opacity%22%20values%3D%221%3B1%3B.25%3B1%3B1%22%20keyTimes%3D%220%3B.85%3B.88%3B.91%3B1%22%20dur%3D%226s%22%20repeatCount%3D%22indefinite%22/%3E%0A%3C/g%3E%3Cpath%20d%3D%22M242%20232%20C232%20162%20258%20112%20300%20106%20C342%20112%20368%20162%20358%20232%22%20fill%3D%22none%22%20stroke%3D%22%233ff0ac%22%20stroke-opacity%3D%22.25%22%20stroke-width%3D%223%22/%3E%3Cpath%20d%3D%22M215%20255%20Q250%20290%20300%20312%20Q350%20290%20385%20255%20M172%20400%20Q190%20340%20230%20300%20M428%20400%20Q410%20340%20370%20300%22%20stroke%3D%22%23353d4a%22%20fill%3D%22none%22%20stroke-width%3D%222%22/%3E%3Cpath%20d%3D%22M278%20298%20q-6%2030%20-2%2056%20M322%20298%20q6%2030%202%2056%22%20stroke%3D%22%238b95a5%22%20stroke-width%3D%223%22%20fill%3D%22none%22/%3E%3Cpath%20d%3D%22M208%20340%20H392%20L378%20446%20H222Z%22%20fill%3D%22url%28%23l%29%22%20stroke%3D%22%236b7586%22/%3E%3Cpath%20d%3D%22M300%20374%20l20%208%20v14%20q-3%2016%20-20%2024%20q-17%20-8%20-20%20-24%20v-14Z%22%20fill%3D%22none%22%20stroke%3D%22%233ff0ac%22%20stroke-width%3D%223%22%3E%3Canimate%20attributeName%3D%22stroke-opacity%22%20values%3D%221%3B.3%3B1%22%20dur%3D%223s%22%20repeatCount%3D%22indefinite%22/%3E%3C/path%3E%3Crect%20x%3D%22196%22%20y%3D%22445%22%20width%3D%22208%22%20height%3D%2212%22%20rx%3D%224%22%20fill%3D%22%23596375%22/%3E%3Cpath%20d%3D%22M176%20447%20q8%20-24%2034%20-18%20l12%2016Z%20M424%20447%20q-8%20-24%20-34%20-18%20l-12%2016Z%22%20fill%3D%22%23232933%22/%3E%3Crect%20x%3D%2250%22%20y%3D%22456%22%20width%3D%22500%22%20height%3D%2210%22%20rx%3D%224%22%20fill%3D%22%2326333b%22/%3E%3Cpath%20d%3D%22M80%20466v30M520%20466v30%22%20stroke%3D%22%2326333b%22%20stroke-width%3D%228%22/%3E%3Crect%20x%3D%2296%22%20y%3D%22420%22%20width%3D%2230%22%20height%3D%2236%22%20rx%3D%224%22%20fill%3D%22%2339444f%22/%3E%3Cpath%20d%3D%22M126%20428q18%208%200%2020%22%20stroke%3D%22%2339444f%22%20stroke-width%3D%225%22%20fill%3D%22none%22/%3E%3Cg%20fill%3D%22%232ad4e8%22%20opacity%3D%22.05%22%3E%3Cellipse%20cx%3D%22120%22%20cy%3D%22470%22%20rx%3D%22120%22%20ry%3D%2226%22%3E%3Canimate%20attributeName%3D%22cx%22%20values%3D%22120%3B160%3B120%22%20dur%3D%229s%22%20repeatCount%3D%22indefinite%22/%3E%3C/ellipse%3E%3Cellipse%20cx%3D%22300%22%20cy%3D%22482%22%20rx%3D%22120%22%20ry%3D%2226%22%3E%3Canimate%20attributeName%3D%22cx%22%20values%3D%22300%3B340%3B300%22%20dur%3D%2212s%22%20repeatCount%3D%22indefinite%22/%3E%3C/ellipse%3E%3Cellipse%20cx%3D%22470%22%20cy%3D%22468%22%20rx%3D%22120%22%20ry%3D%2226%22%3E%3Canimate%20attributeName%3D%22cx%22%20values%3D%22470%3B510%3B470%22%20dur%3D%2210s%22%20repeatCount%3D%22indefinite%22/%3E%3C/ellipse%3E%3C/g%3E%3C/svg%3E";
const DEMO = "id,dur,proto,service,state,spkts,dpkts,sbytes,dbytes,rate,sttl,dttl,sload,dload,sloss,dloss,sinpkt,dinpkt,sjit,djit,swin,stcpb,dtcpb,dwin,tcprtt,synack,ackdat,smean,dmean,trans_depth,response_body_len,ct_srv_src,ct_state_ttl,ct_dst_ltm,ct_src_dport_ltm,ct_dst_sport_ltm,ct_dst_src_ltm,is_ftp_login,ct_ftp_cmd,ct_flw_http_mthd,ct_src_ltm,ct_srv_dst,is_sm_ips_ports,attack_cat,label\n65072,1.1e-05,udp,dns,INT,2,0,114,0,90909.0902,254,0,41454544.0,0.0,0,0,0.011,0.0,0.0,0.0,0,0,0,0,0.0,0.0,0.0,57,0,0,0,14,2,7,7,3,7,0,0,0,7,14,0,Generic,1\n23549,0.039869,tcp,-,FIN,84,86,4862,80646,4238.882417,31,29,964157.625,15994181.0,7,36,0.476434,0.462788,24.498054,24.173412,255,3814294612,3828432313,255,0.000682,0.000525,0.000157,58,938,0,0,9,0,7,1,1,3,0,0,0,5,17,0,Normal,0\n49805,7e-06,ax.25,-,INT,2,0,200,0,142857.1409,254,0,114285712.0,0.0,0,0,0.007,0.0,0.0,0.0,0,0,0,0,0.0,0.0,0.0,100,0,0,0,8,2,4,4,4,4,0,0,0,4,9,0,Analysis,1\n7355,9e-06,encap,-,INT,2,0,200,0,111111.1072,254,0,88888888.0,0.0,0,0,0.009,0.0,0.0,0.0,0,0,0,0,0.0,0.0,0.0,100,0,0,0,5,2,2,2,2,5,0,0,0,11,5,0,Exploits,1\n37888,0.016031,tcp,-,FIN,46,48,2854,30622,5801.259782,31,29,1393300.375,14963507.0,7,17,0.348111,0.331213,0.0,19.273024,255,3334791400,3349485620,255,0.000585,0.00046,0.000125,62,638,0,0,4,0,2,1,1,1,0,0,0,2,10,0,Normal,0\n81914,0.449843,tcp,-,CON,6,2,998,86,15.560985,62,252,14796.27344,764.711243,2,1,89.9686,0.007,4992.253139,0.0,255,2499806500,3989046598,255,0.333265,0.112769,0.220496,166,43,0,0,4,3,3,2,1,3,0,0,0,2,3,0,Normal,0\n58617,1.1e-05,udp,dns,INT,2,0,114,0,90909.0902,254,0,41454544.0,0.0,0,0,0.011,0.0,0.0,0.0,0,0,0,0,0.0,0.0,0.0,57,0,0,0,13,2,3,3,3,3,0,0,0,3,13,0,Generic,1\n47778,0.482387,tcp,-,FIN,14,14,790,816,55.971657,254,252,12172.79883,12570.81934,4,5,37.106692,34.828308,1875.499751,1933.264108,255,3356426671,3139323807,255,0.06346,0.029025,0.034435,56,58,0,0,8,1,2,2,1,2,0,0,0,2,8,0,Fuzzers,1\n1690,0.628322,tcp,-,FIN,10,6,2612,268,23.873109,254,252,29933.69531,2852.040771,2,1,62.767667,105.570203,3338.945377,154.949219,255,1928601956,2455839812,255,0.214252,0.10047,0.113782,261,45,0,0,4,1,2,2,2,4,0,0,0,2,4,0,Fuzzers,1\n6966,9e-06,sdrp,-,INT,2,0,200,0,111111.1072,254,0,88888888.0,0.0,0,0,0.009,0.0,0.0,0.0,0,0,0,0,0.0,0.0,0.0,100,0,0,0,7,2,1,1,1,7,0,0,0,1,7,0,DoS,1\n12076,3e-06,udp,dns,INT,2,0,114,0,333333.3215,254,0,152000000.0,0.0,0,0,0.003,0.0,0.0,0.0,0,0,0,0,0.0,0.0,0.0,57,0,0,0,12,2,9,9,9,12,0,0,0,10,12,0,Generic,1\n58385,1.1e-05,udp,dns,INT,2,0,114,0,90909.0902,254,0,41454544.0,0.0,0,0,0.011,0.0,0.0,0.0,0,0,0,0,0.0,0.0,0.0,57,0,0,0,12,2,4,4,4,4,0,0,0,4,12,0,Generic,1\n28618,0.004072,tcp,http,FIN,8,10,1040,824,4174.85285,31,29,1787819.375,1457760.375,2,2,0.531571,0.390444,34.414591,0.701,255,3529539592,3530591524,255,0.000662,0.000554,0.000108,130,82,1,83,1,0,6,1,1,2,0,0,1,9,4,0,Normal,0\n14740,9e-06,udp,dns,INT,2,0,114,0,111111.1072,254,0,50666664.0,0.0,0,0,0.009,0.0,0.0,0.0,0,0,0,0,0.0,0.0,0.0,57,0,0,0,38,2,21,20,20,41,0,0,0,21,38,0,Generic,1\n74875,9e-06,tcp,-,REQ,2,0,90,0,111111.1072,254,0,40000000.0,0.0,1,0,0.009,0.0,0.0,0.0,255,0,0,0,0.0,0.0,0.0,45,0,0,0,10,6,3,1,1,37,0,0,0,3,8,0,Normal,0\n6220,0.380077,tcp,ftp-data,FIN,8,8,364,850,39.465687,62,252,6714.428711,15659.98438,1,2,54.296714,46.183145,3270.894495,102.441836,255,1233553065,1624589351,255,0.119753,0.055831,0.063922,46,106,0,0,1,1,2,1,1,2,0,0,0,2,1,0,Exploits,1\n64684,0.22762,tcp,-,FIN,10,8,766,994,74.685878,62,252,24250.94336,30577.27734,2,2,25.291111,30.765,1373.460035,55.137527,255,3656528512,2612421553,255,0.052665,0.007447,0.045218,77,124,0,0,3,1,1,1,1,1,0,0,0,1,1,0,Exploits,1\n6072,0.235113,tcp,http,FIN,10,8,822,1292,72.305659,62,252,25179.38281,38483.625,2,2,26.123667,30.305428,1354.343023,54.517613,255,591021188,3956334424,255,0.053437,0.006739,0.046698,82,162,1,231,2,1,1,1,1,1,0,0,1,1,1,0,Exploits,1\n73751,0.684829,tcp,-,FIN,10,6,574,268,21.903278,254,252,6039.463867,2616.71167,2,1,75.966556,123.185,3739.517206,192.301984,255,4215781138,4207058501,255,0.158019,0.0689,0.089119,57,45,0,0,2,1,1,1,1,2,0,0,0,1,2,0,Normal,0\n39090,0.025375,tcp,-,FIN,36,38,1872,44222,2876.847373,31,29,573793.125,13575252.0,0,17,0.715257,0.652838,1.009829,0.981137,255,42837855,2215465077,255,0.0,0.0,0.0,52,1164,0,0,2,0,4,1,1,1,0,0,0,2,6,0,Normal,0\n55675,7e-06,unas,-,INT,2,0,200,0,142857.1409,254,0,114285712.0,0.0,0,0,0.007,0.0,0.0,0.0,0,0,0,0,0.0,0.0,0.0,100,0,0,0,10,2,3,2,2,3,0,0,0,7,9,0,Exploits,1\n79291,0.702012,tcp,-,FIN,12,6,4658,268,24.21611,254,252,48660.13672,2552.662842,3,1,48.67218,116.075602,2921.659656,143.610297,255,3839689394,174467130,255,0.195433,0.121629,0.073804,388,45,0,0,4,1,1,1,1,4,0,0,0,1,4,0,Normal,0\n44920,0.187733,tcp,http,FIN,10,6,958,268,79.900712,254,252,36775.63281,9545.47168,2,1,19.299111,36.204199,1031.183679,61.591641,255,1305046280,886028512,255,0.052365,0.006708,0.045657,96,45,1,0,1,1,1,1,1,1,0,0,1,1,1,0,Reconnaissance,1\n39526,0.004997,tcp,http,FIN,8,10,1044,824,3402.041158,31,29,1463278.0,1187912.75,2,2,0.663143,0.492111,43.802207,0.784664,255,3607175997,1462858118,255,0.000745,0.000564,0.000181,131,82,1,83,2,0,1,2,1,1,0,0,1,11,1,0,Normal,0\n54557,0.283815,tcp,-,FIN,10,10,1144,4696,66.945018,62,252,29032.99805,119148.0391,2,3,31.535,24.364222,1552.217283,1648.983109,255,3933152334,2453860612,255,0.060272,0.03021,0.030062,114,470,0,0,2,1,1,1,1,1,0,0,0,1,1,0,Exploits,1\n66411,0.521871,tcp,http,FIN,10,8,798,1224,32.575102,62,252,11021.88184,16417.85156,2,2,57.985667,56.504,3122.036805,80.016109,255,1294802281,1310708839,255,0.1496,0.082356,0.067244,80,153,1,210,4,1,1,1,1,4,0,0,1,1,4,0,Normal,0\n71295,0.0,arp,-,INT,1,0,46,0,0.0,0,0,0.0,0.0,0,0,60000.776,0.0,0.0,0.0,0,0,0,0,0.0,0.0,0.0,46,0,0,0,1,2,1,1,1,1,0,0,0,1,1,1,Normal,0\n23259,5e-06,udp,dns,INT,2,0,114,0,200000.0051,254,0,91200000.0,0.0,0,0,0.005,0.0,0.0,0.0,0,0,0,0,0.0,0.0,0.0,57,0,0,0,28,2,10,10,10,28,0,0,0,10,28,0,Generic,1\n20789,3e-06,udp,dns,INT,2,0,114,0,333333.3215,254,0,152000000.0,0.0,0,0,0.003,0.0,0.0,0.0,0,0,0,0,0.0,0.0,0.0,57,0,0,0,43,2,18,18,18,43,0,0,0,18,43,0,Generic,1\n33999,0.019275,tcp,-,FIN,16,18,1540,1644,1712.062228,31,29,599325.5625,644565.5,4,4,1.264267,1.105823,78.032992,2.118843,255,2638653036,2643832534,255,0.000595,0.000473,0.000122,96,91,0,0,8,0,10,6,1,6,0,0,0,10,11,0,Normal,0\n58535,4e-06,udp,dns,INT,2,0,114,0,250000.0006,254,0,114000000.0,0.0,0,0,0.004,0.0,0.0,0.0,0,0,0,0,0.0,0.0,0.0,57,0,0,0,6,2,3,3,3,3,0,0,0,3,6,0,Generic,1\n45716,0.196269,tcp,http,FIN,10,18,846,15820,137.566295,62,252,31059.41211,609041.625,2,7,21.807667,10.765353,1137.065415,1235.545533,255,1109504135,3210928747,255,0.053619,0.00818,0.045439,85,879,1,7296,1,1,1,1,1,1,0,0,1,1,1,0,DoS,1\n76463,4e-06,tcp,-,REQ,2,0,90,0,250000.0006,254,0,90000000.0,0.0,1,0,0.004,0.0,0.0,0.0,255,4050035390,0,0,0.0,0.0,0.0,45,0,0,0,1,6,1,1,1,1,0,0,0,1,2,0,Normal,0\n51334,2e-06,udp,dns,INT,2,0,114,0,500000.0013,254,0,228000000.0,0.0,0,0,0.002,0.0,0.0,0.0,0,0,0,0,0.0,0.0,0.0,57,0,0,0,7,2,7,7,4,7,0,0,0,8,7,0,Generic,1\n26465,0.308319,tcp,-,FIN,92,164,5696,192828,827.065468,31,29,146212.2031,4972849.5,10,71,3.38489,1.888497,226.110758,123.953561,255,2389934278,245078624,255,0.000636,0.00049,0.000146,62,1176,0,0,15,0,11,12,1,7,0,0,0,16,15,0,Normal,0\n33884,0.093131,tcp,-,FIN,18,20,4256,2560,397.289846,31,29,345320.0313,208910.0313,7,7,5.456647,4.873526,682.97484,19.585246,255,1061268504,1064476260,255,0.000661,0.00053,0.000131,236,128,0,0,10,0,1,1,1,1,0,0,0,5,7,0,Normal,0\n5393,0.203415,tcp,http,FIN,10,6,816,268,73.740872,254,252,28906.42188,8809.576172,2,1,21.773556,38.034,1091.197555,60.995645,255,2694529100,109735624,255,0.064757,0.013242,0.051515,82,45,1,0,1,1,1,1,1,1,0,0,1,1,1,0,Reconnaissance,1\n71038,1.958918,tcp,ftp,FIN,12,12,632,682,11.741176,254,252,2368.654541,2556.513428,3,4,178.073724,171.443813,12522.78391,351.537031,255,2968845570,70203460,255,0.150331,0.073033,0.077298,53,57,0,0,3,1,1,1,1,2,0,0,0,1,2,0,Normal,0\n79694,0.433224,tcp,-,FIN,10,6,546,268,34.624121,254,252,9085.369141,4136.428223,2,1,48.136,52.631,2515.128813,93.551555,255,128321629,91708759,255,0.188966,0.143962,0.045004,55,45,0,0,6,1,2,2,1,6,0,0,0,2,6,0,Normal,0\n78304,0.474213,tcp,-,FIN,10,6,610,268,31.631355,254,252,9261.661133,3778.892578,2,1,52.626333,84.138602,2560.959508,135.081063,255,2036750203,2931023915,255,0.138807,0.053517,0.08529,61,45,0,0,5,1,1,1,1,4,0,0,0,1,4,0,Normal,0\n69315,0.698283,tcp,http,FIN,10,8,864,1100,24.34543,62,252,8913.291016,11032.77539,2,2,77.476778,87.16443,3904.126385,112.598047,255,2040216916,185413823,255,0.154975,0.088124,0.066851,86,138,1,128,5,1,1,1,1,4,0,0,1,1,4,0,Normal,0\n70364,3e-06,udp,-,INT,2,0,104,0,333333.3215,254,0,138666656.0,0.0,0,0,0.003,0.0,0.0,0.0,0,0,0,0,0.0,0.0,0.0,52,0,0,0,2,2,1,1,1,2,0,0,0,1,2,0,Normal,0\n33311,0.005257,tcp,-,FIN,24,20,2158,1918,8179.569762,31,29,3148563.75,2774205.75,6,5,0.228565,0.236526,13.606895,14.110875,255,1228747989,1229072457,255,0.000757,0.00062,0.000137,90,96,0,0,7,0,6,1,1,2,0,0,0,5,5,0,Normal,0\n31218,0.022315,tcp,-,FIN,60,62,3598,46036,5422.361822,31,29,1268743.0,16238047.0,7,24,0.371695,0.355197,20.00681,19.503518,255,4148001782,4144136369,255,0.000796,0.000638,0.000158,60,743,0,0,3,0,4,1,1,1,0,0,0,3,6,0,Normal,0\n35634,1.515397,tcp,http,FIN,14,18,1684,10168,20.456686,31,29,8256.583008,50700.90625,3,5,116.541382,89.110647,9249.504613,8089.145785,255,3368360909,1265363517,255,0.000646,0.00051,0.000136,120,565,1,3924,1,0,4,1,1,1,0,0,1,3,2,0,Normal,0\n185,19.106997,tcp,-,REQ,10,0,450,0,0.471032,254,0,169.571396,0.0,9,0,2122.9995,0.0,4611.1625,0.0,255,0,0,0,0.0,0.0,0.0,45,0,0,0,27,6,20,2,2,25,0,0,0,22,25,0,Normal,0\n22075,6e-06,udp,dns,INT,2,0,114,0,166666.6608,254,0,76000000.0,0.0,0,0,0.006,0.0,0.0,0.0,0,0,0,0,0.0,0.0,0.0,57,0,0,0,29,2,3,3,3,29,0,0,0,3,29,0,Generic,1\n3470,0.063164,udp,dhcp,CON,4,4,2304,2304,110.822615,62,252,218858.8281,218858.8281,0,0,15.266,13.153333,21.575949,18.590309,0,0,0,0,0.0,0.0,0.0,576,576,0,0,2,3,2,2,2,2,0,0,0,2,2,0,Exploits,1\n";

function Hacker() {
  return <img className="hacker" src={ART} alt="Hooded hacker with a hidden face at a laptop" />;
}

const pad = (n: number) => String(n).padStart(4, "0");
const share = (a: number, b: number) => (b ? Math.round((a / b) * 100) + "%" : "–");

type Case = { title: string; words: RegExp; means: string; steps: string[] };

const CASES: Case[] = [
  { title: "Money fraud (UPI, bank, card or OTP)", words: /\b(money|upi|bank|otp|card|debited|deducted|payment|transaction|paid|refund|kyc)\b/gi,
    means: "Someone may have taken money or tricked you into sharing payment details.",
    steps: ["Call 1930, the cyber fraud helpline, straight away.", "Call your bank using the number on your card and ask them to block it.", "Save screenshots, transaction IDs and numbers.", "File a complaint at cybercrime.gov.in."] },
  { title: "Suspicious link or message (phishing)", words: /\b(link|clicked|phishing|sms|email|mail|attachment|prize|lottery|job offer|apk)\b/gi,
    means: "A fake message may be trying to steal your login or install something harmful.",
    steps: ["Do not open the link again or reply.", "If you typed a password, change it from a trusted device.", "If you installed an app from it, disconnect the internet and remove the app.", "Watch your bank and accounts for unknown activity."] },
  { title: "Account hacked", words: /\b(hack\w*|password|login|logged|instagram|facebook|whatsapp|gmail|account)\b/gi,
    means: "Someone else may be able to get into your account.",
    steps: ["Use the app's official account recovery page.", "Change the password, and any other account using the same one.", "Turn on two-step verification.", "Log out of all other devices and warn your contacts."] },
  { title: "Virus or harmful software", words: /\b(virus|malware|popup\w*|pop-up\w*|slow|crash\w*|unknown app|strange|trojan)\b/gi,
    means: "Your device may have unwanted software on it.",
    steps: ["Disconnect from the internet.", "Run a full scan with a trusted antivirus.", "Remove apps you don't recognise and install updates.", "Change important passwords from a different device."] },
  { title: "Ransomware (files locked)", words: /\b(ransom\w*|encrypted|locked|bitcoin|decrypt\w*)\b/gi,
    means: "Harmful software may have locked your files to demand money.",
    steps: ["Disconnect the device from all networks and drives.", "Do not pay; payment does not guarantee your files.", "Keep the ransom note and get expert help.", "Report at cybercrime.gov.in."] },
  { title: "Blackmail, harassment or fake profile", words: /\b(blackmail\w*|threat\w*|harass\w*|photos?|video|morphed|fake profile|stalk\w*|abuse\w*)\b/gi,
    means: "Someone may be using messages or images to frighten or harm you.",
    steps: ["Do not pay or send anything more.", "Keep screenshots, then block and report the profile.", "Tell someone you trust.", "Report at cybercrime.gov.in or call 1930. If you are in danger, call 112."] },
  { title: "Network or website under attack", words: /\b(wifi|wi-fi|router|network|website|server|traffic|unknown device|down)\b/gi,
    means: "Someone may be on your network or flooding your service.",
    steps: ["Change the Wi-Fi and router admin passwords.", "Remove unknown devices and update the router.", "For a website, contact your hosting provider.", "Save the logs. If you have UNSW-NB15 format data, upload it here."] },
];

const EXTRA: Record<string, [string, string]> = {
  "Money": ["Don't share any more codes or pay a 'refund fee'.", "Transaction ID, bank statement, caller's number, time of call"],
  "Suspicious": ["Don't open the link again to check it.", "The message, sender, link address (copy, don't open)"],
  "Account": ["Don't trust anyone offering paid recovery.", "Alert emails, unknown logins, changed settings"],
  "Virus": ["Don't enter passwords on this device.", "App names, pop-up screenshots, when it started"],
  "Ransomware": ["Don't delete files or pay.", "Ransom note, locked file names, when it happened"],
  "Blackmail,": ["Don't pay, send more or delete the chat.", "Chats, profile link, numbers, payment demands"],
  "Network": ["Don't wipe logs or the router before saving them.", "Router device list, logs, times of the outage"],
};

function Help() {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);
  const [answer, setAnswer] = useState("");
  const [wait, setWait] = useState(false);

  async function askAI(problem: string) {
    if (problem.trim().length < 5 || wait) return;
    setAsked(problem); setAnswer(""); setDone({}); setCopied(false); setWait(true);
    try {
      const res = await fetch(API + "/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ problem }) });
      if (!res.ok) throw new Error();
      setAnswer((await res.json()).answer);
    } catch {
      setAnswer("The AI is not available right now. Please try again in a few minutes. For cyber fraud call 1930, and 112 if you are in danger.");
    }
    setWait(false);
  }
  const [text, setText] = useState("");
  const [asked, setAsked] = useState("");
  const found = CASES.map((c) => ({ c, score: new Set(asked.toLowerCase().match(c.words) ?? []).size }))
    .filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 2);
  const urgent = /\b(money|debited|deducted|otp|blackmail\w*|threat\w*|leak\w*|ransom\w*|locked|suicide|kill|die|hurt)\b/i.test(asked);

  const extra = found.map((x) => EXTRA[x.c.title.split(" ")[0]]);
  const danger = urgent ? ["Critical", "#ff5c5c", 100] as const : found.length > 1 || /hack|virus/i.test(asked) ? ["High", "#ff9345", 70] as const : ["Moderate", "#f2c94c", 40] as const;
  const amount = asked.match(/(?:rs\.?|₹|inr)\s?[\d,]+/i)?.[0];
  const channel = [...new Set(asked.match(/\b(otp|upi|sms|call\w*|email|link|whatsapp|instagram|facebook|wifi|bank)\b/gi) ?? [])];
  const steps = [...new Set(found.flatMap((x) => x.c.steps))];
  const ticked = steps.filter((x) => done[x]).length;
  const draft = `To: Cyber Crime Cell\nSubject: Complaint about ${found.map((x) => x.c.title).join(" and ")}\n\nDate and time of incident: ________\nMy name and contact: ________\n${amount ? `Amount lost: ${amount}\n` : ""}\nWhat happened:\n${asked}\n\nEvidence I am attaching: ${extra.map((x) => x[1]).join("; ")}.\n\nPlease register my complaint and advise the next steps.`;

  return (
    <article className="help">
      <style>{`.help{max-width:720px}.help textarea{width:100%;min-height:120px;margin:8px 0;padding:14px;background:#0d1116;color:inherit;border:1px solid #2b3a44;border-radius:6px;font:inherit}.help .ex{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}.help .res{border:1px solid #2b3a44;border-left:6px solid #62f0b0;border-radius:6px;padding:4px 20px 16px;margin-top:20px}.help li{margin-bottom:6px}`}</style>
      <h2>Tell us what happened, in your own words</h2>
      <p className="muted">These helplines are for India. Write in English. Your text goes to Google's AI, so leave out names, numbers, passwords and OTPs.</p>
      <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Example: I clicked a link in an SMS and money was debited from my account." />
      <div className="ex">
        {["My Instagram account was hacked", "Money was deducted after I shared an OTP", "Someone is threatening to leak my photos", "My files are locked and ask for bitcoin"].map((x) => (
          <button key={x} onClick={() => { setText(x); askAI(x); }}>{x}</button>
        ))}
      </div>
      <button className="primary" disabled={wait} onClick={() => askAI(text)}>{wait ? "Thinking…" : "Get guidance"}</button>
      {urgent && (
        <section className="res" role="alert" style={{ borderColor: "#ff5c5c", background: "#2a1214" }}>
          <h2>Urgent: get help now</h2>
          <p><b>In danger:</b> call 112. <b>Money lost or online fraud:</b> call 1930 now.</p>
          <p>Feeling overwhelmed or thinking of hurting yourself? Call Tele-MANAS on 14416 and stay with someone you trust. You are not to blame for being targeted.</p>
        </section>
      )}
      {answer && (
        <section className="res">
          <h2>AI first steps</h2>
          {answer.split("\n").filter((l) => l.trim()).map((line, i) => (
            <p key={i} style={{ marginBottom: 8 }}>{line.replace(/^\s*\* /, "• ").split("**").map((part, j) => (j % 2 ? <b key={j}>{part}</b> : part))}</p>
          ))}
          <p className="muted">Written by an AI and may contain mistakes.</p>
        </section>
      )}
      {found.length > 0 && (
        <>
          <section className="res" style={{ borderLeftColor: danger[1] }}>
            <h2 style={{ color: danger[1] }}>Danger level: {danger[0]}</h2>
            <meter max={100} value={danger[2]} style={{ width: "100%" }} />
            <p><b>This sounds like:</b> {found[0].c.title}. {found[0].c.means}</p>
            {found[1] && <p><b>It may also involve:</b> {found[1].c.title}.</p>}
            {(amount || channel.length > 0) && <p className="muted">Picked up from your words: {[amount, ...channel].filter(Boolean).join(" · ")}</p>}
          </section>
          <section className="res">
            <h2>Your action plan ({ticked} of {steps.length} done)</h2>
            <progress max={steps.length} value={ticked} />
            {steps.map((x) => (
              <label key={x} style={{ display: "flex", gap: 10, padding: "6px 0", opacity: done[x] ? 0.5 : 1 }}>
                <input type="checkbox" checked={!!done[x]} onChange={(e) => setDone({ ...done, [x]: e.target.checked })} />{x}
              </label>
            ))}
          </section>
          <div className="cards">
            <div><h3>Do not</h3>{extra.map((x) => <p key={x[0]}>{x[0]}</p>)}</div>
            <div><h3>Collect as proof</h3>{extra.map((x) => <p key={x[1]}>{x[1]}</p>)}</div>
          </div>
          <section className="res">
            <h2>Complaint draft</h2>
            <p className="muted">Check it and fill the blanks before sending.</p>
            <textarea key={draft} defaultValue={draft} rows={14} id="draft" />
            <button onClick={() => { navigator.clipboard.writeText((document.getElementById("draft") as HTMLTextAreaElement).value); setCopied(true); }}>{copied ? "Copied" : "Copy draft"}</button>
          </section>
        </>
      )}
      {asked && !wait && !answer && found.length === 0 && (
        <section className="res"><h2>We couldn't match that yet</h2><p>Add what you saw, on which app or device. If money or your safety is involved, call 1930 (cyber fraud) or 112 (emergency), or report at cybercrime.gov.in.</p></section>
      )}
      <p className="muted">Your text is sent to Google Gemini, which may use it to improve its products. Do not include names, phone numbers, passwords, OTPs or bank details. This is first guidance, not a diagnosis.</p>
    </article>
  );
}

export default function App() {
  const [view, setView] = useState("Overview");
  const [rows, setRows] = useState<Incident[]>([]);
  const [truth, setTruth] = useState<string[]>([]);
  const [past, setPast] = useState<Report[]>([]);
  const [file, setFile] = useState("");
  const [note, setNote] = useState("");
  const [level, setLevel] = useState("All");
  const [open, setOpen] = useState<number | null>(null);

  const [started, setStarted] = useState(false);
  const [verdicts, setVerdicts] = useState<Record<number, string>>({});

  function upload(e: ChangeEvent<HTMLInputElement>) {
    analyzeFile(e.target.files?.[0]);
    e.target.value = "";
  }

  function judge(id: number, verdict: string) {
    setVerdicts((v) => ({ ...v, [id]: verdict }));
  }

  async function analyzeFile(picked?: File) {
    if (!picked) return;
    setNote("Analyzing…"); setOpen(null);
    try {
      const body = new FormData();
      body.append("file", picked);
      const res = await fetch(API + "/analyze", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail);
      // If the file has the real answers, keep them to check the model
      const lines = (await picked.text()).trim().split(/\r?\n/);
      const col = lines[0].split(",").indexOf("attack_cat");
      setTruth(col < 0 ? [] : lines.slice(1, data.results.length + 1).map((l) => l.split(",")[col]));
      setRows(data.results); setFile(picked.name); setNote(""); setView("Overview"); setLevel("All"); setVerdicts({});
    } catch (err) {
      setNote(err instanceof TypeError ? "Cannot reach the backend. Is it running?" : (err as Error).message);
    }
  }

  async function go(name: string) {
    setView(name); setOpen(null);
    if (name !== "History") return;
    try { setPast(await (await fetch(API + "/history")).json()); }
    catch { setNote("Cannot reach the backend. Is it running?"); }
  }

  function exportReport() {
    const lines = rows.map((r, i) => [i + 1, r.severity, r.type, r.confidence, r.needs_review ? "yes" : "no", verdicts[i + 1] ?? "open", `"${r.action}"`].join(","));
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["row,severity,type,confidence,needs_review,analyst_decision,action\n" + lines.join("\n")]));
    link.download = "report_" + file;
    link.click();
  }

  const all = rows.map((r, i) => ({ ...r, id: i + 1 }));
  const attacks = all.filter((r) => r.type !== "Normal");
  const queue = attacks
    .filter((r) => level === "All" || r.severity === level)
    .sort((a, b) => LEVELS.indexOf(a.severity) - LEVELS.indexOf(b.severity) || b.confidence - a.confidence);
  const types = [...new Set(attacks.map((r) => r.type))]
    .map((t) => [t, attacks.filter((r) => r.type === t).length] as const)
    .sort((a, b) => b[1] - a[1]);
  const real = truth.filter((t) => t !== "Normal").length;
  const caught = rows.filter((r, i) => truth[i] && truth[i] !== "Normal" && r.type !== "Normal").length;
  const alarms = rows.filter((r, i) => truth[i] === "Normal" && r.type !== "Normal").length;
  const named = rows.filter((r, i) => truth[i] && truth[i] !== "Normal" && r.type === truth[i]).length;
  const picked = open ? rows[open - 1] : null;
  const done = attacks.filter((r) => verdicts[r.id]).length;

  // Keyboard triage: J/K to move, C to confirm, F for false alarm, Esc to close
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") return setOpen(null);
      const i = queue.findIndex((r) => r.id === open);
      if (e.key === "j" && queue.length) setOpen(queue[Math.min(i + 1, queue.length - 1)].id);
      if (e.key === "k" && queue.length) setOpen(queue[Math.max(i - 1, 0)].id);
      if (open && e.key === "c") judge(open, "Confirmed");
      if (open && e.key === "f") judge(open, "False alarm");
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  if (!started) {
    const enter = (name: string) => { setStarted(true); go(name); };
    const demo = () => { setStarted(true); analyzeFile(new File([DEMO], "demo.csv")); };
    return (
      <div className="landing">
        <div className="top">
          <b>◈ CYBER INCIDENT ANALYZER</b>
          <a href="#features">Features</a><a href="#how">How it works</a><a href="#attacks">Attack library</a><a href="#limits">Accuracy</a>
          <button onClick={() => enter("Overview")}>Dashboard</button>
        </div>
        <div className="intro">
          <div>
            <p className="tag">MACHINE LEARNING · NETWORK SECURITY</p>
            <h1>Find the <em>intruder</em> hiding in your traffic.</h1>
            <p>This application reads network connection records, spots likely attacks, names their type, ranks the danger, shows what influenced each decision and suggests a response.</p>
            <div className="actions">
              <button className="primary" onClick={() => enter("Get help")}>I have a problem</button>
              <label className="primary">Upload a file<input type="file" accept=".csv" hidden onChange={(e) => { setStarted(true); upload(e); }} /></label>
              <button onClick={demo}>▶ Try the demo</button>
              <button onClick={() => enter("History")}>Past reports</button>
              <button onClick={() => enter("About the model")}>About the model</button>
            </div>
          </div>
          <Hacker />
        </div>
        <div className="figures">
          {[["9", "attack types"], ["42", "details per connection"], ["107,740", "training examples"], ["1,000", "rows per upload"]].map(([n, t]) => (
            <div key={t}><strong>{n}</strong>{t}</div>
          ))}
        </div>
        <h2 id="features">What you can do</h2>
        <div className="cards">
          {[["Detect", "Separate suspicious connections from normal ones."], ["Classify", "See which of 9 attack types it looks like."], ["Explain", "View the three details that most influenced the model."], ["Prioritise", "Critical alerts come first."], ["Review", "Mark alerts as confirmed or false alarm."], ["Export", "Download a report as a CSV file."]].map(([t, x]) => <div key={t}><h3>{t}</h3><p>{x}</p></div>)}
        </div>
        <h2 id="how">How it works</h2>
        <div className="steps">
          {[["01 Upload", "A CSV in UNSW-NB15 format."], ["02 Analyze", "An XGBoost model checks each row."], ["03 Understand", "Read the type, severity and reasons."], ["04 Respond", "Review, then export."]].map(([t, x]) => <div key={t}><h3>{t}</h3><p>{x}</p></div>)}
        </div>
        <h2 id="attacks">Attack library</h2>
        <div className="cards">{Object.entries(ABOUT).map(([t, x]) => <div key={t}><h3>{t}</h3><p>{x}</p></div>)}</div>
        <h2 id="limits">Honest accuracy</h2>
        <p>On 82,332 test connections: 92.1% of attacks caught and 7.7% of normal traffic wrongly flagged. The threshold was chosen on this test data, so real results may be worse. It does not monitor live traffic.</p>
      </div>
    );
  }

  const alert = attacks.some((r) => r.severity === "Critical") || attacks.length > rows.length / 2
    ? "High" : attacks.length > rows.length / 10 ? "Elevated" : "Low";

  const table = (list: typeof all) => (
    <table>
      <thead><tr><th>Row</th><th>Severity</th><th>Type</th><th>Confidence</th><th>Status</th></tr></thead>
      <tbody>
        {list.map((r) => (
          <tr key={r.id} onClick={() => setOpen(r.id)}>
            <td className="mono">{pad(r.id)}</td>
            <td><i className={r.severity} />{r.severity}</td>
            <td>{r.type}</td>
            <td><meter max={100} value={r.confidence} /> <span className="mono">{r.confidence}%</span></td>
            <td className="muted">{verdicts[r.id] ?? (r.needs_review ? "Needs review" : "Open")}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <div className="shell">
      <nav>
        <div className="brand" onClick={() => setStarted(false)} title="Back to home"><Activity size={20} /> Incident Analyzer</div>
        {NAV.map(([name, Icon]) => (
          <button key={name} className={view === name ? "on" : ""} onClick={() => go(name)}>
            <Icon size={16} /> {name}
          </button>
        ))}
      </nav>
      <main onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); analyzeFile(e.dataTransfer.files[0]); }}>
        <header>
          <div><h1>{view}</h1><p className="muted">{file || "No file analyzed yet"}</p></div>
          <div className="actions">
            {rows.length > 0 && <button onClick={exportReport}><Download size={15} /> Export</button>}
            <label className="primary"><Upload size={15} /> Upload CSV<input type="file" accept=".csv" hidden onChange={upload} /></label>
          </div>
        </header>
        {note && <p className="note">{note}</p>}

        {view === "Get help" ? <Help /> : view === "History" ? (
          <table>
            <thead><tr><th>When</th><th>File</th><th>Connections</th><th>Flagged</th></tr></thead>
            <tbody>{past.map((p) => (
              <tr key={p.id}><td>{new Date(p.time.replace(" ", "T") + "Z").toLocaleString()}</td><td>{p.file}</td><td>{p.total}</td><td>{p.attacks} ({share(p.attacks, p.total)})</td></tr>
            ))}</tbody>
          </table>
        ) : view === "About the model" ? (
          <article>
            <p>An XGBoost model trained on the UNSW-NB15 dataset sorts each connection into Normal or one of 9 attack types. Severity and actions come from written rules.</p>
            <p>On 82,332 test connections it caught 92.1% of attacks and wrongly flagged 7.7% of normal traffic. The alert threshold was chosen on this test data, so real results may be worse.</p>
            <p>It often confuses Backdoor, Analysis and DoS. It reads uploaded files, not live traffic.</p>
          </article>
        ) : rows.length === 0 ? (
          <article><h2 className="hero">Drop a traffic file here.<br />See what needs your attention.</h2><p>Upload a CSV in UNSW-NB15 format. The first 1,000 rows are analyzed.</p></article>
        ) : view === "Incidents" ? (
          <>
            <div className="chips">{["All", ...LEVELS.slice(0, 4)].map((l) => (
              <button key={l} className={level === l ? "on" : ""} onClick={() => setLevel(l)}>{l}</button>
            ))}</div>
            <p className="muted">{done} of {attacks.length} reviewed. Keys: J / K move, C confirm, F false alarm, Esc close.</p>
            <progress max={attacks.length || 1} value={done} />
            {table(queue)}
          </>
        ) : (
          <>
            <div className={"banner " + alert}>
              <b>{alert} alert level</b>
              <span>{types.length ? `Most common: ${types[0][0]} (${types[0][1]})` : "No attacks flagged"}</span>
              <span>{attacks.filter((r) => r.needs_review).length} alerts need a human check</span>
            </div>
            <p className="headline"><b>{attacks.length}</b> of {rows.length} connections need attention.</p>
            <div className="strip">{all.map((r) => (
              <button key={r.id} className={r.severity} title={`Row ${r.id}: ${r.type}`} onClick={() => setOpen(r.id)} />
            ))}</div>
            <p className="muted">One block per connection, in file order. Click a block to inspect it.</p>
            {truth.length > 0 && (
              <section className="check">
                <h2>Model check against the real answers in this file</h2>
                <div><strong>{share(caught, real)}</strong>attacks caught ({caught} of {real})</div>
                <div><strong>{share(alarms, truth.length - real)}</strong>false alarms ({alarms} of {truth.length - real})</div>
                <div><strong>{share(named, real)}</strong>attacks given the right name</div>
              </section>
            )}
            <h2>Where the risk sits</h2>
            <div className="matrix">
              <span />{LEVELS.slice(0, 4).map((l) => <b key={l}>{l}</b>)}
              {types.map(([t, n]) => [
                <b key={t}>{t}</b>,
                ...LEVELS.slice(0, 4).map((l) => {
                  const hit = attacks.some((r) => r.type === t && r.severity === l);
                  return <button key={t + l} disabled={!hit} className={hit ? l : ""} onClick={() => { setLevel(l); setView("Incidents"); }}>{hit ? n : "·"}</button>;
                }),
              ])}
            </div>
            <h2>What you may be facing</h2>
            <div className="cards">{types.map(([t, n]) => (
              <div key={t}>
                <h3>{t} <small>{n}</small></h3>
                <p>{ABOUT[t]}</p>
                <p className="muted"><b>Do this:</b> {attacks.find((r) => r.type === t)!.action}</p>
              </div>
            ))}</div>
            <div className="split">
              <section><h2>Attack types</h2>{types.map(([t, n]) => (
                <div className="bar" key={t}><span>{t}</span><em style={{ width: (n / types[0][1]) * 100 + "%" }} />{n}</div>
              ))}</section>
              <section><h2>Look at these first</h2>{table([...attacks].sort((a, b) => LEVELS.indexOf(a.severity) - LEVELS.indexOf(b.severity)).slice(0, 5))}</section>
            </div>
          </>
        )}
      </main>
      {picked && (
        <aside>
          <button onClick={() => setOpen(null)} aria-label="Close"><X size={18} /></button>
          <p><i className={picked.severity} />Severity: {picked.severity}</p>
          <h3>{picked.type}{picked.also_possible && ` or ${picked.also_possible}`}</h3>
          <p className="muted">Row {open} · {picked.confidence}% confidence{truth.length > 0 && ` · real answer: ${truth[open! - 1]}`}</p>
          <div className="actions">
            {["Confirmed", "False alarm"].map((v) => (
              <button key={v} className={verdicts[open!] === v ? "primary" : ""} onClick={() => judge(open!, v)}>{v}</button>
            ))}
          </div>
          <h2>What influenced the model</h2>
          {picked.reasons.map((x) => <code key={x}>{x}</code>)}
          <h2>Suggested action</h2>
          <p>{picked.action}</p>
        </aside>
      )}
    </div>
  );
}


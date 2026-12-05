// sys_info can contain private identifiers. Only emit explicitly parsed hardware fields.
type MemoryModule = { size: number; type: string | null; rate: string | null };
type Section = "processor" | "memory" | "cache";
const sections = new Map<string, Section>([
  ["processor information", "processor"], ["memory device", "memory"], ["cache information", "cache"],
]);
const dmiFields = new Set(["size", "type", "configured memory speed", "socket designation", "configuration", "installed size"]);
const mbPerUnit: Record<string, number> = { KB: 1 / 1024, MB: 1, GB: 1024 };

function sizeMb(value: string): number | null {
  const match = value.match(/^(\d+(?:\.\d+)?)\s*(kB|MB|GB)\b/i);
  if (!match) return null;
  const size = Number(match[1]) * mbPerUnit[match[2].toUpperCase()];
  return size > 0 && size <= 1024 * 1024 ? size : null;
}

function formatSize(mb: number): string {
  if (mb % 1024 === 0) return `${mb / 1024} GB`;
  if (mb < 1) return `${mb * 1024} KB`;
  return `${mb.toString().replace(".", ",")} MB`;
}

export function formatTestingSystem(sysInfo: string | null | undefined): string[] {
  if (!sysInfo) return [];
  let cpu: string | null = null;
  let frequency: string | null = null;
  let shortMemory: string | null = null;
  const l3Sizes = new Set<number>();
  const modules: MemoryModule[] = [];
  let incompleteModules = false;
  let section: Section | undefined;
  const fields = new Map<string, string | null>();
  const addL3Size = (value: string) => {
    const size = sizeMb(value);
    if (size !== null) l3Sizes.add(size);
  };
  const finishSection = () => {
    if (section === "memory") {
      const sizeText = fields.get("size") ?? "";
      const size = sizeMb(sizeText);
      if (size) {
        const type = fields.get("type")?.match(/^DDR[2-5]$/i)?.[0].toUpperCase() ?? null;
        const rate = fields.get("configured memory speed")?.match(/^(\d+)\s*MT\/s$/i)?.[1] ?? null;
        modules.push({ size, type, rate });
      } else if (!/^no module installed$/i.test(sizeText)) {
        incompleteModules = true;
      }
    } else if (section === "cache") {
      const designation = fields.get("socket designation")?.match(/\bL([123])\b/i)?.[1];
      const config = fields.get("configuration")?.match(/\bLevel\s+([123])\b/i)?.[1];
      if ((designation ?? config) === "3" && (!config || config === "3")) {
        addL3Size(fields.get("installed size") ?? "");
      }
    }
    fields.clear();
  };
  const setCpu = (value: string) => {
    if (cpu) return;
    const freq = value.match(/(?:@|,)\s*(\d+(?:\.\d+)?)\s*GHz\b/i)?.[1];
    const model = value.split(",")[0].replace(/\((?:R|TM)\)/gi, "")
      .replace(/\s+(?:CPU\s*)?@.*$/i, "").trim().replace(/\s+/g, " ");
    if (model.length <= 100 && /^[\w .+()-]+$/.test(model)
        && !/\b(?:serial|asset|identifier|unknown|not specified)\b/i.test(model)) {
      cpu = model;
      if (freq && Number(freq) > 0 && Number(freq) < 100) frequency = Number(freq).toString().replace(".", ",");
    }
  };

  for (const line of sysInfo.split(/\r?\n/)) {
    if (line && !/^\s/.test(line)) {
      finishSection();
      section = sections.get(line.trimEnd().toLowerCase());
    }
    const colon = line.indexOf(":");
    if (colon < 0) continue;
    const key = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();
    if (section && dmiFields.has(key)) {
      const previous = fields.get(key);
      fields.set(key, previous === undefined || previous === value ? value : null);
    }
    if (key === "cpu" || key === "processor" || (section === "processor" && key === "version")) setCpu(value);
    if ((key === "ram" || key === "memory") && !shortMemory) shortMemory = value;
    if (key === "cache") {
      for (const match of value.matchAll(/\bL3\s+(\d+(?:\.\d+)?\s*(?:kB|MB|GB))\b/gi)) {
        addL3Size(match[1]);
      }
    }
  }
  finishSection();

  let total: number | null = null;
  let memoryType: string | null = null;
  let rate: string | null = null;
  if (shortMemory) {
    total = sizeMb(shortMemory);
    const spec = shortMemory.match(/\b(DDR[2-5])(?:-(\d+))?\b/i);
    memoryType = spec?.[1].toUpperCase() ?? null;
    rate = spec?.[2] ?? null;
  } else if (modules.length && !incompleteModules) {
    total = modules.reduce((sum, module) => sum + module.size, 0);
    if (modules.every(module => module.type && module.type === modules[0].type)) memoryType = modules[0].type;
    if (modules.every(module => module.rate && module.rate === modules[0].rate)) rate = modules[0].rate;
  }

  const specs: string[] = [];
  if (cpu) specs.push(frequency ? `${cpu} (${frequency} GHz)` : cpu);
  if (l3Sizes.size === 1) {
    const [size] = l3Sizes;
    specs.push(`L3 ${formatSize(size)}`);
  }
  if (total) {
    const memorySpec = memoryType && rate ? `${memoryType}-${rate}` : memoryType;
    specs.push(`${formatSize(total)} ${memorySpec ?? "RAM"}`);
  }
  return specs;
}

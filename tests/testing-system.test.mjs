import assert from "node:assert/strict";
import test from "node:test";
import { formatTestingSystem } from "../lib/exec/testing-system.ts";

test("keeps the hardware summary independent of module details, settings and benchmark times", () => {
  const info = "CPU: AMD Ryzen 5 5600G, 3.9 GHz\nCache: L1 384 KB, L2 3 MB, L3 16 MB\nRAM: 8 GB DDR4-3200 (1x8 GB) CL22";
  const expected = ["AMD Ryzen 5 5600G (3,9 GHz)", "L3 16 MB", "8 GB DDR4-3200"];
  assert.deepEqual(formatTestingSystem(info), expected);
  assert.deepEqual(formatTestingSystem(`${info}\nSMT: on\nModel solution time: 12 ms`), expected);
  assert.deepEqual(formatTestingSystem("Processor: AMD EPYC 7502, 2.50 GHz\nMemory: 32 GB DDR4"), [
    "AMD EPYC 7502 (2,5 GHz)", "32 GB DDR4",
  ]);
});

test("scopes dmidecode sections and excludes private identifiers and max speed", () => {
  const dump = `Handle 0x0001
Processor Information
\tVersion: Intel(R) Core(TM) i3-4170 CPU @ 3.70GHz
\tMax Speed: 7000 MHz
\tSerial Number: CPU-SECRET
Cache Information
\tSocket Designation: CPU Internal L1
\tConfiguration: Enabled, Not Socketed, Level 1
\tInstalled Size: 128 kB
Cache Information
\tSocket Designation: CPU Internal L2
\tConfiguration: Enabled, Not Socketed, Level 2
\tInstalled Size: 512 kB
Cache Information
\tSocket Designation: CPU Internal L3
\tConfiguration: Enabled, Not Socketed, Level 3
\tInstalled Size: 3072 kB
Physical Memory Array
\tMaximum Capacity: 64 GB
Memory Device
\tSize: 4096 MB
\tType: DDR3
\tSpeed: 1600 MT/s
\tConfigured Memory Speed: 1600 MT/s
\tSerial Number: MODULE-SECRET
Memory Device
\tSize: No Module Installed
\tType: Unknown
\tSpeed: Unknown
Memory Device
\tSize: 8192 MB
\tType: DDR3
\tSpeed: 1600 MT/s
\tConfigured Memory Speed: 1600 MT/s
\tAsset Tag: ASSET-SECRET`;
  assert.deepEqual(formatTestingSystem(dump), ["Intel Core i3-4170 (3,7 GHz)", "L3 3 MB", "12 GB DDR3-1600"]);
});

test("handles missing, duplicate, conflicting and partial information conservatively", () => {
  for (const value of [null, undefined, "", "Serial Number: SECRET\nSize: 8 GB", "CPU: Serial Number SECRET\nMemory: unknown", "Cache: L1 384 KB, L2 3 MB\nBoost: on"]) {
    assert.deepEqual(formatTestingSystem(value), []);
  }
  assert.deepEqual(formatTestingSystem("CPU: AMD Ryzen 5 5600G"), ["AMD Ryzen 5 5600G"]);
  assert.deepEqual(formatTestingSystem("Memory: 8192 MB"), ["8 GB RAM"]);
  const partial = `Cache: L3 3 MB, L3 3 MB
Memory Device
  Size: 4096 MB
  Size: 4096 MB
  Type: DDR3
  Configured Memory Speed: 1600 MT/s
Memory Device
  Size: 8192 MB
  Type: DDR3
  Speed: 1600 MT/s
  Configured Memory Speed: Unknown`;
  assert.deepEqual(formatTestingSystem(partial), ["L3 3 MB", "12 GB DDR3"]);
  assert.deepEqual(formatTestingSystem("Cache: L3 3 MB, L3 6 MB\nRAM: 8 GB\nRAM: 8 GB"), ["8 GB RAM"]);
});

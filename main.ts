// Count the Commas Outside the Quotes — CSV column count by the brief's
// scanner, taken to the letter: a double-quote anywhere toggles the quoted
// flag, except a doubled double-quote inside quotes is one literal quote
// and leaves the flag on; a comma counts only while the flag is off.
// Only LF ends a line and the flag resets every line. Scanning raw bytes
// means no CSV library's different rules and no decoding surprises: the
// only bytes that mean anything are 0x22 ("), 0x2C (,) and 0x0A (LF), and
// none of them can occur inside a multibyte UTF-8 sequence.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const inputDirectory = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

try {
  const inputFile = readdirSync(inputDirectory).find((name) =>
    name.endsWith(".in"),
  );
  if (!inputFile) throw new Error(`no .in file in ${inputDirectory}`);
  const data = readFileSync(`${inputDirectory}/${inputFile}`);

  const counts: number[] = [];
  let fields = 1;
  let quoted = false;
  for (let index = 0; index < data.length; index++) {
    const byte = data[index];
    if (byte === 34) {
      // A doubled quote inside quotes is a literal quote: consume both.
      if (quoted && data[index + 1] === 34) index++;
      else quoted = !quoted;
    } else if (byte === 44) {
      if (!quoted) fields++;
    } else if (byte === 10) {
      counts.push(fields);
      fields = 1;
      quoted = false;
    }
  }

  mkdirSync(outputDirectory, { recursive: true });
  const outputFile = `${inputFile.slice(0, -3)}.out`;
  const answer = counts.length === 0 ? "" : `${counts.join("\n")}\n`;
  writeFileSync(`${outputDirectory}/${outputFile}`, answer, "utf8");
  console.log(
    `counted ${counts.length} lines: ${inputFile} -> ${outputFile}`,
  );
} catch (error) {
  console.error("Failed to count columns:", error);
  process.exitCode = 1;
}

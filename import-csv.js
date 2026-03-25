const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse');

async function main() {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error('Uso: node import-csv.js <arquivo.csv>');
    process.exit(1);
  }

  const absolutePath = path.resolve(filePath);
  if (!fs.existsSync(absolutePath)) {
    console.error(`Arquivo não encontrado: ${absolutePath}`);
    process.exit(1);
  }

  const baseUrl = process.env.API_URL || 'http://localhost:3000';

  const parser = fs
    .createReadStream(absolutePath)
    .pipe(
      parse({
        from_line: 2, // pula o header
        relax_quotes: true,
        trim: true,
      })
    );

  let imported = 0;
  let skipped = 0;
  let failed = 0;

  for await (const record of parser) {
    const title = record?.[0];
    const description = record?.[1];

    if (typeof title !== 'string' || typeof description !== 'string' || !title.trim() || !description.trim()) {
      skipped += 1;
      continue;
    }

    const res = await fetch(`${baseUrl}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: title.trim(), description: description.trim() }),
    });

    if (!res.ok) {
      failed += 1;
      const details = await res.text().catch(() => '');
      console.error(`Falha ao importar "${title}": ${res.status} ${details}`.trim());
      continue;
    }

    imported += 1;
  }

  console.log(`Importação finalizada: ${imported} importadas, ${skipped} ignoradas, ${failed} falhas.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


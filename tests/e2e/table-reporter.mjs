export default class TableReporter {
  results = [];

  onTestEnd(test, result) {
    this.results.push({
      name: test.titlePath().filter(Boolean).join(' › '),
      status: result.status,
      duration: result.duration,
    });
  }

  onEnd() {
    const rows = this.results.map(({ name, status, duration }) => [
      status === 'passed' ? 'RÉUSSI' : status === 'skipped' ? 'IGNORÉ' : 'ÉCHEC',
      name,
      `${(duration / 1000).toFixed(1)} s`,
      name.includes('ANO-') ? 'Cas lié à une anomalie connue' : '',
    ]);
    const headers = ['RÉSULTAT', 'TEST', 'DURÉE', 'INTERPRÉTATION'];
    const widths = headers.map((header, index) =>
      Math.max(header.length, ...rows.map((row) => row[index].length)),
    );
    const border = `+${widths.map((width) => '-'.repeat(width + 2)).join('+')}+`;
    const line = (row) => `| ${row.map((cell, index) => cell.padEnd(widths[index])).join(' | ')} |`;

    console.log('\nRÉSULTATS DES TESTS CHROMIUM');
    console.log(border);
    console.log(line(headers));
    console.log(border);
    for (const row of rows) console.log(line(row));
    console.log(border);

    const passed = this.results.filter((item) => item.status === 'passed').length;
    const failed = this.results.filter((item) => item.status === 'failed' || item.status === 'timedOut').length;
    const skipped = this.results.length - passed - failed;
    console.log(`Total : ${this.results.length} | Réussis : ${passed} | Échecs : ${failed} | Ignorés : ${skipped}`);
    if (failed > 0) console.log('Interprétation : examiner les échecs Playwright et leurs traces; un échec ANO correspond à une anomalie connue.');
    else if (skipped > 0) console.log('Interprétation : les tests exécutés ont réussi; certains cas ont été ignorés.');
    else console.log('Interprétation : tous les tests E2E exécutés ont réussi.');
  }
}

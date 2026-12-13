function collect(task, path, rows) {
  const nextPath = task.type === 'test' || task.type === 'suite' ? [...path, task.name] : path;
  if (task.type === 'test') {
    const result = task.result ?? {};
    const state = result.state ?? 'skip';
    rows.push({
      status: state === 'pass' ? 'RÉUSSI' : state === 'skip' || state === 'skipped' || state === 'todo' ? 'IGNORÉ' : 'ÉCHEC',
      name: nextPath.join(' › '),
      duration: typeof result.duration === 'number' ? `${(result.duration / 1000).toFixed(2)} s` : '—',
      anomaly: /ANO-/.test(nextPath.join(' ')),
    });
    return;
  }
  for (const child of task.tasks ?? []) collect(child, nextPath, rows);
}

function cell(value, width) {
  const text = String(value);
  return text.length > width ? `${text.slice(0, width - 1)}…` : text.padEnd(width);
}

export default class VitestTableReporter {
  onFinished(files = [], errors = []) {
    const rows = [];
    const errorText = errors.map((error) => error?.message ?? String(error)).join('\n');
    for (const file of files) {
      const fileName = file.filepath?.split('/').slice(-1)[0] ?? file.name ?? 'fichier inconnu';
      for (const task of file.tasks ?? []) collect(task, [fileName], rows);
    }

    const headers = ['#', 'RÉSULTAT', 'TEST', 'DURÉE'];
    const widths = [4, 9, 88, 9];
    const border = `+${widths.map((width) => '-'.repeat(width + 2)).join('+')}+`;
    const line = (values) => `| ${values.map((value, index) => cell(value, widths[index])).join(' | ')} |`;

    console.log('\nRÉSULTATS DÉTAILLÉS');
    console.log(border);
    console.log(line(headers));
    console.log(border);
    rows.forEach((row, index) => console.log(line([index + 1, row.status, row.name, row.duration])));
    console.log(border);

    const passed = rows.filter((row) => row.status === 'RÉUSSI').length;
    const failed = rows.filter((row) => row.status === 'ÉCHEC').length;
    const skipped = rows.filter((row) => row.status === 'IGNORÉ').length;
    const knownFailures = rows.filter((row) => row.status === 'ÉCHEC' && row.anomaly).length;
    const unexpectedFailures = failed - knownFailures;
    console.log(`Total : ${rows.length} | Réussis : ${passed} | Échecs : ${failed} | Ignorés : ${skipped}`);

    if (/operation not permitted|eacces|eperm/i.test(errorText)) {
      console.log('Interprétation : le système a bloqué une opération locale requise par un outil de test. Vérifie les permissions ou relance dans un environnement autorisant cette opération.');
    } else if (errors.length > 0 && rows.length === 0) {
      console.log('Interprétation : Vitest a rencontré une erreur avant de pouvoir exécuter les cas de test. Consulte les messages ci-dessus.');
    } else if (unexpectedFailures > 0) {
      console.log(`Interprétation : ${unexpectedFailures} échec(s) ne sont pas marqués ANO. Examiner les assertions et la configuration.`);
    } else if (knownFailures > 0) {
      console.log(`Interprétation : ${knownFailures} échec(s) concernent des cas marqués ANO (anomalies connues); les autres résultats sont listés ci-dessus.`);
    } else if (failed > 0) {
      console.log('Interprétation : un ou plusieurs tests ont échoué; examiner les assertions et les journaux affichés ci-dessus.');
    } else if (skipped > 0 && rows.some((row) => row.status === 'IGNORÉ' && row.anomaly)) {
      console.log('Interprétation : les cas marqués ANO ont été ignorés par le filtre de cette suite; les autres tests ont réussi.');
    } else if (skipped > 0) {
      console.log('Interprétation : les tests exécutés ont réussi; certains cas ont été ignorés (souvent à cause d’un prérequis absent).');
    } else {
      console.log('Interprétation : tous les tests exécutés par cette commande ont réussi.');
    }
  }
}

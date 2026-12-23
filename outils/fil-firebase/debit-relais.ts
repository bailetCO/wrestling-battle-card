// WBC-RELAIS (23/12/2026) : à partir de combien de messages par seconde un relais public en perd-il ? Deux clients, des messages neutres
// (un numéro et des « x »), 15 secondes par débit. Mesuré le 23/12/2026 : broker.emqx.io, le premier relais du jeu, laisse passer 10
// messages par seconde et par téléphone et jette le reste ; broker.hivemq.com n'en perd aucun jusqu'à 15.
//   npx tsx outils/fil-firebase/debit-relais.ts wss://broker.emqx.io:8084/mqtt wss://broker.hivemq.com:8884/mqtt
import mqtt from 'mqtt';

for (const url of process.argv.slice(2)) {
  const sujet = `essai-debit/${Math.random().toString(36).slice(2, 12)}`;
  const co = async () => { const c = mqtt.connect(url, { connectTimeout: 8000, reconnectPeriod: 0 }); await new Promise<unknown>((ok, ko) => { c.once('connect', ok); c.once('error', ko); setTimeout(() => ko(new Error('pas de connexion')), 9000); }); return c; };
  try {
    const a = await co(), b = await co(); let recus: number[] = [];
    b.on('message', (_, m) => recus.push(Number(String(m).split('|')[0]))); await new Promise<unknown>((ok) => b.subscribe(sujet, { qos: 0 }, ok));
    for (const debit of [8, 10, 12, 15]) {
      recus = []; const n = debit * 15;
      for (let k = 0; k < n; k++) { a.publish(sujet, `${k}|${'x'.repeat(200)}`, { qos: 0 }); await new Promise((r) => setTimeout(r, 1000 / debit)); }
      await new Promise((r) => setTimeout(r, 1500));
      const manque = Array.from({ length: n }, (_, k) => k).filter((k) => !recus.includes(k));
      console.log(`${new URL(url).host} · ${debit}/s : ${recus.length}/${n} reçus ; perdus : ${manque.slice(0, 24).join(' ')}${manque.length > 24 ? ' …' : ''}`);
    }
    a.end(true); b.end(true);
  } catch (e) { console.log(url, String(e)); }
}
process.exit(0);

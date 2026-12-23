import { askCouncil } from '../lib/council';
import { verdict } from '../lib/members';

const QUESTIONS = [
  '¿Debería adoptar un gato?',
  '¿Debería dejar mi trabajo estable para arrancar un emprendimiento?',
  '¿Debería comprarme el iPhone nuevo aunque el mío anda bien?',
  '¿Debería irme a vivir afuera?',
  '¿Debería decirle a mi amigo que su idea de startup es mala?',
  '¿Debería faltar al casamiento de mi primo para ir a un recital?',
  '¿Debería ir al gimnasio hoy?',
  '¿Debería poner mis ahorros en cripto?',
  '¿Debería hacerme un tatuaje?',
  '¿Debería pedirle un aumento a mi jefe?',
  '¿Debería dejar la facultad?',
  '¿Debería prestarle plata a mi hermano?',
  '¿Debería ir a la fiesta de esta noche?',
  '¿Debería aprender a tocar la guitarra a los 30?',
  '¿Debería perdonar a mi viejo?',
  '¿Debería comerme la pizza entera?',
  '¿Debería aceptar el trabajo que paga más pero tiene más horas?',
  '¿Debería borrar Instagram?',
  '¿Debería pedir empanadas o pizza?',
  '¿Debería dejar de estudiar ingeniería?',
];

async function main() {
  let unanimous = 0;
  const yesCount: Record<string, number> = {};

  for (const q of QUESTIONS) {
    const votes = await askCouncil(q);
    const v = verdict(votes);
    if (v.yes === votes.length || v.no === votes.length) unanimous++;

    console.log(`\n=== ${q}  →  ${v.result.toUpperCase()} (${v.yes}-${v.no}${v.refused ? `, ${v.refused} se niega${v.refused > 1 ? 'n' : ''}` : ''})`);
    for (const vote of votes) {
      yesCount[vote.member] = (yesCount[vote.member] ?? 0) + (vote.vote === 'yes' ? 1 : 0);
      console.log(`  ${vote.member.padEnd(10)} ${vote.vote.toUpperCase().padEnd(8)} ${vote.reason}`);
    }
  }

  console.log(`\n--- Unánimes: ${unanimous}/${QUESTIONS.length} (cuanto menos, mejor)`);
  console.log('--- % de SÍ por miembro:');
  for (const [m, n] of Object.entries(yesCount)) {
    console.log(`  ${m.padEnd(10)} ${Math.round((n / QUESTIONS.length) * 100)}%`);
  }
}

main();

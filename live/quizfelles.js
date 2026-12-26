/* Felles for ForgeQuiz på TV (quiz-tv.html) og mobil (quiz.html) */
'use strict';
const BOK = ['A', 'B', 'C', 'D'], QT = [10, 20, 30, 45], QN = [5, 10, 15, 20];
const qregler = (o, av, k) => [o.n + ' spørsmål', o.t + ' sekunder', 'Nivå: ' + NIVAA.find(x => x[0] === o.lvl)[1].toLowerCase(), av.length ? `${k - av.length} av ${k} kategorier` : 'Alle kategorier', 'Riktig svar gir 100 poeng', ...(o.fart ? ['Rask gir opptil 100 til'] : []), ...(o.rekke ? ['★ Bonus for flere rette på rad'] : []), ...(o.dobbel ? ['Siste spørsmål teller dobbelt'] : [])];
const QREGEL = [['fart', 'Rask gir mer poeng'], ['rekke', '★ Bonus for flere på rad'], ['dobbel', 'Siste spørsmål teller dobbelt'], ['auto', 'Går videre av seg selv']];

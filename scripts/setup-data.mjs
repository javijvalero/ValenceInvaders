import fs from 'node:fs';
const groups=[
[['Li','Litio',[1]],['Na','Sodio',[1]],['K','Potasio',[1]],['Rb','Rubidio',[1]],['Cs','Cesio',[1]],['Ag','Plata',[1]],['Mg','Magnesio',[2]],['Ca','Calcio',[2]]],
[['Be','Berilio',[2]],['Cd','Cadmio',[2]],['Ba','Bario',[2]],['Sr','Estroncio',[2]],['Zn','Zinc',[2]],['Al','Aluminio',[3]],['B','Boro',[3]]],
[['Fe','Hierro',[2,3]],['Cu','Cobre',[1,2]],['Co','Cobalto',[2,3]],['Ni','Níquel',[2,3]]],
[['Pt','Platino',[2,4]],['Sn','Estaño',[2,4]],['Pb','Plomo',[2,4]],['Au','Oro',[1,3]],['Hg','Mercurio',[1,2]]],
[['H','Hidrógeno',[-1,0,1]],['O','Oxígeno',[-2,0]],['F','Flúor',[-1]]],
[['C','Carbono',[-4,2,4]],['Si','Silicio',[-4,2,4]]],
[['N','Nitrógeno',[-3,3,5]],['P','Fósforo',[-3,3,5]]],
[['Po','Polonio',[-2,2,4,6]],['S','Azufre',[-2,2,4,6]],['Se','Selenio',[-2,2,4,6]],['Te','Telurio',[-2,2,4,6]]],
[['Cl','Cloro',[-1,1,3,5,7]],['Br','Bromo',[-1,1,3,5,7]],['I','Yodo',[-1,1,3,5,7]]],
[['Cr','Cromo',[2,3]],['Mn','Manganeso',[2,3]]],[],
[['Cr-ex','Cromo PRO',[2,3,6]],['Mn-ex','Manganeso PRO',[2,3,4,6,7]],['Ti','Titanio',[2,3,4]],['V','Vanadio',[2,3,4,5]],['Mo','Molibdeno',[2,3,4,5,6]],['W','Wolframio',[4,5,6]]],
[['Pd','Paladio',[2,4]],['Bi','Bismuto',[3,5]],['As','Arsénico',[-3,3,5]],['Sb','Antimonio',[-3,3,5]]],
[['Zr','Circonio',[4]],['Nb','Niobio',[3,5]],['Ta','Tántalo',[5]],['Re','Renio',[4,6,7]]],
[['La','Lantano',[3]],['Ce','Cerio',[3,4]],['Th','Torio',[4]],['U','Uranio',[3,4,5,6]]],
[['N-ex','Nitrógeno PRO',[-3,1,2,3,4,5]],['O-ex','Oxígeno PRO',[-2,-1,1,2]],['Xe','Xenón',[2,4,6,8]]]];
const titles=['Metales esenciales','Ampliar el laboratorio','Doble identidad','Metales variables','Los signos importan','Carbono y silicio','La familia del nitrógeno','Calcógenos','Halógenos','Metales de transición','Dominio ESO','PRO I · Transición','PRO II · Nuevas familias','PRO III · Metales avanzados','Experto · Lantánidos y actínidos','Maestro · Excepciones'];
fs.mkdirSync('data',{recursive:true});fs.writeFileSync('data/chemistry.json',JSON.stringify({version:2,note:'Selección didáctica configurable, no catálogo exhaustivo ni currículo oficial. Se piden todos los números de la ficha, no los de un compuesto concreto. ESO según la tabla de clase. El cero de H y O corresponde a H₂ y O₂. Las fichas con asterisco son listas PRO independientes. O-ex incluye peróxidos (−1), O2F2 (+1), OF2 (+2).',elements:groups.flat().map(([id,name,states])=>({id,symbol:id.replace('-ex','*'),name,states})),levels:groups.map((g,i)=>({id:i+1,title:titles[i],elements:g.map(e=>e[0]),target:i===10?16:8,seconds:Math.max(7,18-i*.65)}))},null,2));

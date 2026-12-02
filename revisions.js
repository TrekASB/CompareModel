import {compare} from './compare.js';
import {compareBinary, extension, readModel} from './format-adapters.js';

const family = ext => ext === 'landxml' ? 'xml' : ext;

export async function compareRevisions(oldFile, newFile, {readIfc, matchIfc}) {
  const format = family(extension(oldFile.name));
  if (!['ifc', 'xml', 'dwg', 'trb'].includes(format) || format !== family(extension(newFile.name))) {
    throw Error('Velg to filer i samme støttede format: IFC, XML, LandXML, DWG eller TRB.');
  }
  if (format === 'dwg' || format === 'trb') {
    return {kind: 'binary', format, ...await compareBinary(oldFile, newFile)};
  }
  const a = await readModel(oldFile, readIfc);
  const b = await readModel(newFile, readIfc);
  if (a.kind !== b.kind) throw Error('Generell XML og LandXML kan ikke sammenlignes med hverandre.');
  const method = a.kind === 'xml' ? 'XML-elementsti' : 'LandXML-type og navn/ID';
  const rows = a.kind === 'ifc' ? await matchIfc(a.map, b.map) : compare(a.map, b.map).map(row => ({...row, method}));
  return {kind: a.kind, rows, oldCount: a.map.size, newCount: b.map.size, warnings: [...new Set([...a.warnings, ...b.warnings])]};
}

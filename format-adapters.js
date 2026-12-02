import {readLandXML} from './landxml.js';
import {mapXML, parseXML} from './xml.js';

export function extension(name) {
  return /\.([^.]+)$/.exec(name)?.[1].toLowerCase() || '';
}

export async function readModel(file, readIfc) {
  const ext = extension(file.name);
  if (ext === 'ifc') return {map: await readIfc(file), warnings: [], kind: 'ifc'};
  if (ext === 'xml' || ext === 'landxml') {
    const doc = parseXML(await file.text());
    if (doc.documentElement.localName === 'LandXML') {
      return {...readLandXML(doc), kind: 'landxml'};
    }
    if (ext === 'landxml') throw Error('En .landxml-fil må ha LandXML som rotelement.');
    return mapXML(doc);
  }
  throw Error('Objektadapter er ikke tilgjengelig for ' + ext.toUpperCase());
}
export async function compareBinary(a,b){const hash=async f=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');const [oldHash,newHash]=await Promise.all([hash(a),hash(b)]);return {equal:oldHash===newHash,oldHash,newHash,oldSize:a.size,newSize:b.size}}

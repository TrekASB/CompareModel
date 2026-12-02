// Schema-neutral comparison; only LandXML receives domain-specific geometry parsing.
const XML_NS = 'http://www.w3.org/XML/1998/namespace';
const XMLNS_NS = 'http://www.w3.org/2000/xmlns/';
const expandedName = node => node.namespaceURI ? `{${node.namespaceURI}}${node.localName}` : node.localName;

export function parseXML(text) {
  if (/<!\s*(?:DOCTYPE|ENTITY)\b/i.test(text)) throw Error('DTD og entitetsdeklarasjoner støttes ikke.');
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  const parserErrors = [...doc.getElementsByTagNameNS('*', 'parsererror')];
  if (!doc.documentElement || parserErrors.some(el => el.namespaceURI === 'http://www.mozilla.org/newlayout/xml/parsererror.xml' || (el.namespaceURI === 'http://www.w3.org/1999/xhtml' && el.hasAttribute('style') && el.firstElementChild?.localName === 'h3'))) {
    throw Error('Filen inneholder ugyldig XML.');
  }
  return doc;
}

function keyParts(elements) {
  const counts = new Map();
  const ids = elements.map(el => {
    const value = el.getAttributeNS(XML_NS, 'id') || el.getAttribute('id') || el.getAttribute('ID');
    const key = value ? JSON.stringify([expandedName(el), value]) : null;
    if (key) counts.set(key, (counts.get(key) || 0) + 1);
    return key;
  });
  const positions = new Map();
  return elements.map((el, i) => {
    const name = expandedName(el);
    if (ids[i] && counts.get(ids[i]) === 1) return JSON.stringify(['id', ...JSON.parse(ids[i])]);
    const n = (positions.get(name) || 0) + 1;
    positions.set(name, n);
    return JSON.stringify(['pos', name, n]);
  });
}

export function mapXML(doc) {
  const map = new Map();
  const root = doc.documentElement;
  const stack = [{el: root, id: encodeURIComponent(JSON.stringify(['root', expandedName(root)])), preserve: false}];
  while (stack.length) {
    const {el, id, preserve: inherited} = stack.pop();
    const space = el.getAttributeNS(XML_NS, 'space');
    const preserve = space === 'preserve' || (space !== 'default' && inherited);
    const children = [...el.children];
    const keys = keyParts(children);
    const properties = [...el.attributes].filter(a => a.namespaceURI !== XMLNS_NS)
      .map(a => [`@${expandedName(a)}`, a.value]).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
    const props = Object.fromEntries(properties);
    const content = [];
    let text = '', index = 0;
    const flush = () => {
      if (text && (preserve || !children.length || /[^\t\n\r ]/.test(text))) content.push(['tekst', text]);
      text = '';
    };
    for (const node of el.childNodes) {
      if (node.nodeType === 1) { flush(); content.push(['element', keys[index++]]); }
      else if (node.nodeType === 3 || node.nodeType === 4) text += node.nodeValue;
    }
    flush();
    if (content.length) props.Innhold = content;
    const entity = expandedName(el);
    const label = el.getAttributeNS(XML_NS, 'id') || el.getAttribute('id') || el.getAttribute('ID') || el.getAttribute('name');
    map.set(id, {id, entity, name: label ? `${el.localName}: ${label}` : el.localName, props, geometry: '', parts: []});
    for (let i = children.length - 1; i >= 0; i--) {
      stack.push({el: children[i], id: `${id}/${encodeURIComponent(keys[i])}`, preserve});
    }
  }
  return {map, warnings: [], kind: 'xml'};
}
